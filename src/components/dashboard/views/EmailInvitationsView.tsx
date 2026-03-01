"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { Send, Upload, FileText, History, AlertCircle, Mail, Loader2, AlertTriangle, Lock, Save } from "lucide-react";
import { toast } from "sonner";

interface BusinessProps {
  id: string;
  name: string;
  plan_tier: string;
}

interface Props {
  business: BusinessProps;
}

export default function EmailInvitationsView({ business }: Props) {
  type TabId = "quick" | "bulk" | "history" | "templates";
  const [activeSubTab, setActiveSubTab] = useState<"quick" | "bulk" | "history" | "templates">("quick");
  const supabase = createClient();

  // --- 1. REAL STATE ---
  const [loadingUsage, setLoadingUsage] = useState(true);
  const [usage, setUsage] = useState({ sent: 0, limit: 100 });
  const [dailyUsage, setDailyUsage] = useState({ sent: 0, limit: 10 });
  const [isSending, setIsSending] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  // Calculate stats
  const remaining = Math.max(0, usage.limit - usage.sent);

  // --- 2. FETCH USAGE DATA ---
  const fetchUsage = useCallback(async () => {
    setLoadingUsage(true);

    // 1. Determine limits dynamically based on the active plan tier!
    const tier = business.plan_tier?.toLowerCase() || 'free';
    let calculatedMonthlyLimit = 100;
    let calculatedDailyLimit = 10;

    if (tier === 'pro') {
      calculatedMonthlyLimit = 1000;
      calculatedDailyLimit = 200;
    } else if (tier === 'lite') {
      calculatedMonthlyLimit = 500;
      calculatedDailyLimit = 50;
    }

    // 2. Get Monthly Usage (We only need emails_sent now, we ignore DB limit)
    const { data: monthlyData } = await supabase
      .from('business_usage')
      .select('emails_sent')
      .eq('business_id', business.id)
      .single();

    // Set usage using the dynamically calculated limit
    setUsage({
      sent: monthlyData ? monthlyData.emails_sent : 0,
      limit: calculatedMonthlyLimit
    });

    // 3. Count Today's Emails (Client-side Date)
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const { count } = await supabase
      .from('invite_logs')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', business.id)
      .eq('status', 'sent')
      .gte('sent_at', startOfDay.toISOString());

    setDailyUsage({
      sent: count || 0,
      limit: calculatedDailyLimit
    });

    setLoadingUsage(false);
  }, [business.id, business.plan_tier, supabase]);

  useEffect(() => {
    fetchUsage();
  }, [fetchUsage]);

  // Form States
  const [quickForm, setQuickForm] = useState({ name: "", email: "", orderId: "" });
  const [templateSubject, setTemplateSubject] = useState("How was your experience with {{company_name}}?");
  const [templateBody, setTemplateBody] = useState("Thank you for your recent purchase. We would love to hear your feedback.\n\nPlease take a moment to rate your experience with {{company_name}}.");
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  // Fetch saved templates on mount
  useEffect(() => {
    const fetchTemplates = async () => {
      const { data } = await supabase
        .from('businesses')
        .select('invite_subject, invite_body')
        .eq('id', business.id)
        .single();

      if (data) {
        if (data.invite_subject) setTemplateSubject(data.invite_subject);
        if (data.invite_body) setTemplateBody(data.invite_body);
      }
    };
    fetchTemplates();
  }, [business.id, supabase]);

  // Save handler
  const handleSaveTemplate = async () => {
    setIsSavingTemplate(true);
    const { error } = await supabase
      .from('businesses')
      .update({
        invite_subject: templateSubject,
        invite_body: templateBody
      })
      .eq('id', business.id);

    setIsSavingTemplate(false);

    if (error) {
      toast.error("Failed to save template.");
      console.error(error);
    } else {
      toast.success("Template saved successfully!");
    }
  };

  const isFreePlan = business.plan_tier === 'free';

  // --- BULK UPLOAD STATE ---
  interface CsvRow {
    name: string;
    email: string;
    orderId: string;
  }
  const [csvData, setCsvData] = useState<CsvRow[]>([]);

  // --- 3. HANDLE SEND (Connects to /api/send-invite) ---
  const handleQuickSend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (remaining <= 0) {
      toast.error("Monthly limit reached. Please upgrade your plan.");
      return;
    }

    setIsSending(true);

    try {
      const res = await fetch("/api/send-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId: business.id,
          customerEmail: quickForm.email,
          customerName: quickForm.name,
          // orderId is optional, you might want to handle it in the backend later
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to send invite");

      // CHECK 1: Handle Skipped (Duplicate)
      if (data.skipped) {
        setWarningMessage(data.message);
        // Auto-hide after 5 seconds
        setTimeout(() => setWarningMessage(null), 5000);
        return;
      }

      // CHECK 2: Handle Success
      if (data.success) {
        toast.success(`Invitation sent to ${quickForm.email}!`);

        // Only update usage if actually sent
        setUsage(prev => ({ ...prev, sent: prev.sent + 1 }));
        setQuickForm({ name: "", email: "", orderId: "" });
      }

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unknown error occurred";
      toast.error(message);
    } finally {
      setIsSending(false);
    }
  };

  // HISTORY LOGIC START
  interface InviteLog {
    id: string;
    customer_email: string;
    customer_name: string;
    status: string;
    sent_at: string;
  }

  const [historyLogs, setHistoryLogs] = useState<InviteLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    const { data } = await supabase
      .from('invite_logs')
      .select('*')
      .eq('business_id', business.id)
      .order('sent_at', { ascending: false })
      .limit(20);

    if (data) {
      setHistoryLogs(data as InviteLog[]);
    }
    setLoadingHistory(false);
  }, [business.id, supabase]);

  // Fetch history when the tab is opened
  useEffect(() => {
    if (activeSubTab === 'history') {
      fetchHistory();
    }
  }, [activeSubTab, fetchHistory]);

  return (
    <div className="max-w-5xl animate-in fade-in zoom-in-95 duration-300">

      {/* 1. Header & Usage Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-2">
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-5 flex gap-4 max-w-2xl">
          <div className="bg-emerald-100 rounded-full p-2 h-fit shrink-0">
            <Mail className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-emerald-800 font-bold text-lg mb-1">Get Verified Reviews</h3>
            <p className="text-emerald-700/80 text-sm leading-relaxed">
              Use our bulk email service to invite your customers to review you! This makes the process way easier and the review is automatically marked as <strong>Invited Review</strong>.
            </p>
          </div>
        </div>

        {/* Usage Card (Connected to Real DB) */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm min-w-[280px]">

          {/* CALCULATE PERCENTAGES */}
          {(() => {
            const dailyPercent = Math.min(100, (dailyUsage.sent / dailyUsage.limit) * 100);
            const monthlyPercent = Math.min(100, (usage.sent / usage.limit) * 100);

            const isDailyDanger = dailyPercent >= 90;
            const isMonthlyDanger = monthlyPercent >= 90;

            return (
              <>
                {/* 1. DAILY LIMIT SECTION */}
                <div className="mb-4 border-b border-slate-100 pb-4">
                  <div className="flex justify-between items-center text-sm font-bold mb-2">
                    <span className="text-slate-700">Daily Limit</span>
                    {loadingUsage ? (
                      <span className="text-slate-400 text-xs">Loading...</span>
                    ) : (
                      <span className={isDailyDanger ? "text-red-600" : "text-indigo-600"}>
                        {dailyUsage.sent} / {dailyUsage.limit}
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isDailyDanger ? 'bg-red-500' : 'bg-indigo-500'}`}
                      style={{ width: `${dailyPercent}%` }}
                    />
                  </div>
                </div>

                {/* 2. MONTHLY LIMIT SECTION */}
                <div className="mb-1">
                  <div className="flex justify-between items-center text-sm font-bold mb-2">
                    <span className="text-slate-700">Monthly Invites</span>
                    {loadingUsage ? (
                      <span className="text-slate-400 text-xs">Loading...</span>
                    ) : (
                      <span className={isMonthlyDanger ? "text-red-600" : "text-indigo-600"}>
                        {usage.sent} / {usage.limit}
                      </span>
                    )}
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isMonthlyDanger ? 'bg-red-500' : 'bg-indigo-500'}`}
                      style={{ width: `${monthlyPercent}%` }}
                    />
                  </div>
                </div>
              </>
            );
          })()}

          {/* UPGRADE NUDGE */}
          {business.plan_tier === 'free' && (
            <div className="mt-3 text-xs text-slate-400 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              <span>Upgrade to Lite or Pro for higher limits!</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Tabs Navigation */}
      <div className="flex items-center gap-1 bg-slate-100/50 p-1 rounded-xl mb-2 w-fit border border-slate-200">
        {[
          { id: "quick", label: "Quick Invite", icon: Send },
          { id: "bulk", label: "Bulk Upload", icon: Upload },
          { id: "history", label: "History", icon: History },
          { id: "templates", label: "Templates", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as TabId)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-all ${isActive
                ? "bg-white text-indigo-600 shadow-sm border border-slate-200/60"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. Tab Content */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 min-h-[400px]">

        {/* A. QUICK INVITE */}
        {activeSubTab === "quick" && (
          <div className="max-w-lg">

            {/* 🔔 WARNING ALERT */}
            {warningMessage && (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-amber-800">Duplicate Invite</h4>
                </div>
                <div>
                  <p className="text-sm text-amber-700">{warningMessage}</p>
                </div>
              </div>
            )}

            <h3 className="text-lg font-bold text-slate-900 mb-4">Send a single invitation</h3>
            <form onSubmit={handleQuickSend} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Customer Name</label>
                <input
                  type="text"
                  required
                  value={quickForm.name}
                  onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                  placeholder="e.g. John Doe"
                  className="w-full mt-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  value={quickForm.email}
                  onChange={(e) => setQuickForm({ ...quickForm, email: e.target.value })}
                  placeholder="john@example.com"
                  className="w-full mt-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Order ID (Optional)</label>
                <input
                  type="text"
                  value={quickForm.orderId}
                  onChange={(e) => setQuickForm({ ...quickForm, orderId: e.target.value })}
                  placeholder="e.g. #ORD-12345"
                  className="w-full mt-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={loadingUsage || isSending || usage.sent >= usage.limit || dailyUsage.sent >= dailyUsage.limit}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Sending...
                  </>
                ) : usage.sent >= usage.limit ? (
                  "You've reached your monthly limit for now"
                ) : dailyUsage.sent >= dailyUsage.limit ? (
                  "You've reached your daily limit for now"
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Send Invitation
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* B. BULK UPLOAD */}
        {activeSubTab === "bulk" && (
          <div>
            {/* 🔔 WARNING ALERT (For Bulk Results) */}
            {warningMessage && (
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 shadow-sm">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-amber-900">Duplicate Invite</h4>
                  <p className="text-sm text-amber-800 mt-1">{warningMessage}</p>
                </div>
              </div>
            )}
            {/* STATE 1: UPLOAD ZONE (Show only if no data) */}
            {csvData.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                  <Upload className="w-8 h-8 text-indigo-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Upload CSV File</h3>
                <p className="text-slate-500 max-w-sm mb-6 text-sm">
                  Drag and drop a CSV file here with columns: <code>name</code>, <code>email</code>, <code>order_id</code>.
                </p>

                {/* Hidden Input Triggered by Label */}
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  id="csv-upload"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    const text = await file.text();
                    const rows = text.split("\n").slice(1); // Skip header
                    const parsed = rows
                      .map(row => {
                        const [name, email, order_id] = row.split(",");
                        // Basic cleanup
                        return {
                          name: name?.trim() || "",
                          email: email?.trim() || "",
                          orderId: order_id?.trim() || ""
                        };
                      })
                      .filter(r => r.email.includes("@")); // Basic validation

                    if (parsed.length === 0) {
                      toast.error("No valid emails found in CSV.");
                      return;
                    }
                    if (parsed.length > 100) {
                      toast.error("Max 100 rows allowed.");
                      return;
                    }

                    setCsvData(parsed);
                    toast.success(`Loaded ${parsed.length} contacts.`);
                    // Reset the input value so you can re-upload the same file if needed
                    e.target.value = '';
                  }}
                />

                <label
                  htmlFor="csv-upload"
                  className="px-6 py-2.5 bg-white border border-slate-300 font-bold text-slate-700 rounded-lg hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
                >
                  Select File
                </label>
                <p className="text-xs text-slate-400 mt-4">Max 100 rows per upload.</p>
              </div>
            ) : (
              /* STATE 2: PREVIEW TABLE (Show if data exists) */
              <div className="animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Review & Send</h3>
                    <p className="text-sm text-slate-500">You can edit details directly in the table below.</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCsvData([])}
                      className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={async () => {
                        const trueRemaining = Math.min(usage.limit - usage.sent, dailyUsage.limit - dailyUsage.sent);

                        if (trueRemaining < csvData.length) {
                          toast.error(`Not enough credits. You need ${csvData.length}, but have ${trueRemaining}.`);
                          return;
                        }

                        setIsSending(true);
                        let successCount = 0;
                        let skippedCount = 0;

                        // Loop through all rows
                        for (const row of csvData) {
                          try {
                            const res = await fetch("/api/send-invite", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                businessId: business.id,
                                customerEmail: row.email,
                                customerName: row.name,
                              }),
                            });

                            const data = await res.json();

                            if (data.success) {
                              successCount++;
                            } else if (data.skipped) {
                              skippedCount++;
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }

                        setIsSending(false);

                        // 🔔 LOGIC: Show different messages based on results
                        if (skippedCount > 0) {
                          setWarningMessage(`${successCount} emails sent. ${skippedCount} were skipped (already invited recently).`);
                          setTimeout(() => setWarningMessage(null), 8000);
                        } else if (successCount > 0) {
                          toast.success(`Success! Sent ${successCount} emails.`);
                        } else {
                          toast.error("Failed to send emails. Please try again.");
                        }

                        setCsvData([]); // Clear table
                        fetchUsage(); // Refresh stats
                        fetchHistory(); // Refresh history
                      }}
                      disabled={
                        isSending ||
                        usage.sent >= usage.limit ||
                        dailyUsage.sent >= dailyUsage.limit ||
                        csvData.length > Math.min(usage.limit - usage.sent, dailyUsage.limit - dailyUsage.sent)
                      }
                      className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {isSending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Sending...
                        </>
                      ) : usage.sent >= usage.limit ? (
                        "Monthly limit reached"
                      ) : dailyUsage.sent >= dailyUsage.limit ? (
                        "Daily limit reached"
                      ) : csvData.length > Math.min(usage.limit - usage.sent, dailyUsage.limit - dailyUsage.sent) ? (
                        `You have ${Math.min(usage.limit - usage.sent, dailyUsage.limit - dailyUsage.sent)} invites left`
                      ) : (
                        <>
                          <Send className="w-4 h-4" /> Send {csvData.length} Emails
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[400px] overflow-y-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs sticky top-0">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-4 py-3 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {csvData.map((row, index) => (
                        <tr key={index} className="group hover:bg-slate-50">
                          <td className="p-2">
                            <input
                              value={row.name}
                              onChange={(e) => {
                                const newData = [...csvData];
                                newData[index].name = e.target.value;
                                setCsvData(newData);
                              }}
                              className="w-full bg-transparent border-none focus:ring-0 p-1 font-medium text-slate-900"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              value={row.email}
                              onChange={(e) => {
                                const newData = [...csvData];
                                newData[index].email = e.target.value;
                                setCsvData(newData);
                              }}
                              className="w-full bg-transparent border-none focus:ring-0 p-1 text-slate-600"
                            />
                          </td>
                          <td className="p-2">
                            <input
                              value={row.orderId}
                              onChange={(e) => {
                                const newData = [...csvData];
                                newData[index].orderId = e.target.value;
                                setCsvData(newData);
                              }}
                              className="w-full bg-transparent border-none focus:ring-0 p-1 text-slate-400"
                              placeholder="-"
                            />
                          </td>
                          <td className="p-2 text-center">
                            <button
                              onClick={() => {
                                const newData = csvData.filter((_, i) => i !== index);
                                setCsvData(newData);
                              }}
                              className="text-slate-300 hover:text-red-500 transition-colors p-1"
                            >
                              &times;
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* C. HISTORY LOG (Dynamic) */}
        {activeSubTab === "history" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">Recent Invites</h3>
              <button
                onClick={fetchHistory}
                className="text-sm text-indigo-600 font-bold hover:underline flex items-center gap-1"
              >
                Refresh
              </button>
            </div>

            <div className="overflow-hidden border border-slate-200 rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Sent Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingHistory ? (
                    <tr><td colSpan={3} className="p-8 text-center text-slate-500">Loading history...</td></tr>
                  ) : historyLogs.length === 0 ? (
                    <tr><td colSpan={3} className="p-8 text-center text-slate-500">No invites sent yet.</td></tr>
                  ) : (
                    historyLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {log.customer_name} <br />
                          <span className="text-xs text-slate-400 font-normal">{log.customer_email}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {new Date(log.sent_at).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          }).replace(/ /g, '-')}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold capitalize ${log.status === 'sent' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* D. TEMPLATES */}
        {activeSubTab === "templates" && (
          <div className="max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 relative">

            {/* FREE PLAN LOCK OVERLAY */}
            {isFreePlan && (
              <div className="absolute inset-0 z-10 bg-slate-50/60 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center border border-slate-200/50">
                <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-200 max-w-sm text-center">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Custom Templates Locked</h3>
                  <p className="text-sm text-slate-500 mb-6">
                    Upgrade to Lite or Pro to customize your email subject, message body, and increase conversion rates with your brand&apos;s unique voice.
                  </p>
                  <button
                    onClick={() => window.location.href = "/pricing"}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md transition-all"
                  >
                    Upgrade to Unlock
                  </button>
                </div>
              </div>
            )}

            {/* LEFT: EDITOR */}
            <div className={`space-y-5 ${isFreePlan ? 'opacity-40 select-none' : ''}`}>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Email Template</h3>
                <p className="text-slate-500 text-sm mb-4">Customize how your invitation looks.</p>
              </div>

              {/* Dynamic Variables Guide */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                <p className="font-bold text-slate-700 text-sm mb-1">Available Variables:</p>
                <div className="flex flex-wrap gap-2">
                  <code className="bg-white px-1.5 py-0.5 border border-slate-200 rounded text-indigo-600">{`{{customer_name}}`}</code>
                  <code className="bg-white px-1.5 py-0.5 border border-slate-200 rounded text-indigo-600">{`{{company_name}}`}</code>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Email Subject</label>
                <input
                  disabled={isFreePlan}
                  type="text"
                  value={templateSubject}
                  onChange={(e) => setTemplateSubject(e.target.value)}
                  className="w-full mt-1 p-3 border border-slate-200 rounded-xl text-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Email Body</label>
                <textarea
                  disabled={isFreePlan}
                  rows={6}
                  value={templateBody}
                  onChange={(e) => setTemplateBody(e.target.value)}
                  className="w-full mt-1 p-3 border border-slate-200 rounded-xl text-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                />
              </div>

              <button
                disabled={isFreePlan || isSavingTemplate}
                onClick={handleSaveTemplate}
                className="py-3 px-6 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-md transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSavingTemplate ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isSavingTemplate ? "Saved!" : "Save Template"}
              </button>
            </div>

            {/* RIGHT: LIVE PREVIEW */}
            <div className={`border border-slate-200 rounded-2xl overflow-hidden h-fit sticky top-6 shadow-sm ${isFreePlan ? 'opacity-40' : ''}`}>
              <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Preview</span>
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                </div>
              </div>
              <div className="p-6 md:p-8 bg-white">
                <div className="mb-6 pb-6 border-b border-slate-100">
                  <div className="text-xs text-slate-400 mb-1">Subject</div>
                  <div className="font-bold text-slate-900">
                    {templateSubject.replace(/{{company_name}}/g, business.name).replace(/{{customer_name}}/g, "John")}
                  </div>
                </div>

                <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                  Hi John,
                  <br /><br />
                  {templateBody.replace(/{{company_name}}/g, business.name).replace(/{{customer_name}}/g, "John")}
                </p>

                <div className="mt-8 w-full py-3 bg-indigo-600 text-white font-bold rounded-xl text-sm text-center cursor-not-allowed opacity-90">
                  Write a Review
                </div>

                <p className="mt-6 text-center text-xs text-slate-400">
                  Powered by <span className="font-bold">ValidHub</span>
                </p>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}