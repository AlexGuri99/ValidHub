"use client";

import { useState } from "react";
import { Send, Upload, FileText, History, AlertCircle, CheckCircle, Mail } from "lucide-react";

interface Props {
  business: any;
}

// 1. Define Limits per Tier
const TIER_LIMITS: Record<string, number> = {
  free: 100,
  lite: 500,
  pro: 1000,
  advanced: 3000,
};

export default function EmailInvitationsView({ business }: Props) {
  const [activeSubTab, setActiveSubTab] = useState<"quick" | "bulk" | "history" | "templates">("quick");
  
  // Fake State for Demo (Replace with real DB data later)
  const [invitesSentThisMonth, setInvitesSentThisMonth] = useState(45); 
  const currentTier = business?.plan_tier || "free";
  const limit = TIER_LIMITS[currentTier.toLowerCase()] || 100;
  const remaining = limit - invitesSentThisMonth;
  const progressPercent = (invitesSentThisMonth / limit) * 100;

  // Form States
  const [quickForm, setQuickForm] = useState({ name: "", email: "", orderId: "" });
  const [templateSubject, setTemplateSubject] = useState("How was your experience with {{company_name}}?");
  
  const handleQuickSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (remaining <= 0) {
      alert("Monthly limit reached. Please upgrade.");
      return;
    }
    // TODO: Call API to send email via Resend/AWS
    alert(`Invite sent to ${quickForm.email}!`);
    setInvitesSentThisMonth(prev => prev + 1);
    setQuickForm({ name: "", email: "", orderId: "" });
  };

  return (
    <div className="max-w-5xl animate-in fade-in zoom-in-95 duration-300">
      
      {/* 1. Header & Usage Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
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

        {/* Usage Card */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm min-w-[280px]">
          <div className="flex justify-between text-sm font-bold mb-2">
            <span className="text-slate-700">Monthly Invites</span>
            <span className={remaining < 20 ? "text-red-600" : "text-indigo-600"}>
              {invitesSentThisMonth} / {limit}
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${remaining < 20 ? 'bg-red-500' : 'bg-indigo-500'}`} 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>
          {currentTier === 'free' && (
            <div className="mt-2 text-xs text-slate-400 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              <span>Upgrade to Pro for 1,000 invites.</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Tabs Navigation */}
      <div className="flex items-center gap-1 bg-slate-100/50 p-1 rounded-xl mb-8 w-fit border border-slate-200">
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
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                isActive 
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
                  className="w-full mt-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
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
                  className="w-full mt-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Order ID (Optional)</label>
                <input 
                  type="text" 
                  value={quickForm.orderId}
                  onChange={(e) => setQuickForm({ ...quickForm, orderId: e.target.value })}
                  placeholder="e.g. #ORD-12345"
                  className="w-full mt-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
                <p className="text-xs text-slate-400 mt-1">Providing an Order ID automatically marks the review as "Verified Purchase".</p>
              </div>
              <button 
                type="submit" 
                disabled={remaining <= 0}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Send Invitation
              </button>
            </form>
          </div>
        )}

        {/* B. BULK UPLOAD */}
        {activeSubTab === "bulk" && (
          <div className="flex flex-col items-center justify-center text-center py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
              <Upload className="w-8 h-8 text-indigo-500" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Upload CSV File</h3>
            <p className="text-slate-500 max-w-sm mb-6 text-sm">
              Drag and drop a CSV file here with columns: <code>name</code>, <code>email</code>, <code>order_id</code>.
            </p>
            <button className="px-6 py-2.5 bg-white border border-slate-300 font-bold text-slate-700 rounded-lg hover:bg-slate-50 transition-all">
              Select File
            </button>
            <p className="text-xs text-slate-400 mt-4">Max 100 rows per upload.</p>
          </div>
        )}

        {/* C. HISTORY LOG */}
        {activeSubTab === "history" && (
          <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-900">Recent Invites</h3>
                <button className="text-sm text-indigo-600 font-bold hover:underline">Export CSV</button>
            </div>
            
            <div className="overflow-hidden border border-slate-200 rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Sent</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Order ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[1, 2, 3].map((i) => (
                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        John Doe <br/><span className="text-xs text-slate-400 font-normal">john@example.com</span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">2 mins ago</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                          <CheckCircle className="w-3 h-3" /> Sent
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500 font-mono text-xs">#ORD-8821</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* D. TEMPLATES (Advanced) */}
        {activeSubTab === "templates" && (
          <div className="max-w-2xl">
             <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-900">Email Template</h3>
                    <p className="text-slate-500 text-sm">Customize how your invitation looks.</p>
                </div>
                {currentTier === 'free' && <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded">Read Only (Free Plan)</span>}
             </div>

             <div className="space-y-4">
                <div>
                    <label className="text-xs font-bold text-slate-500 uppercase">Email Subject</label>
                    <input 
                        disabled={currentTier === 'free'}
                        type="text" 
                        value={templateSubject}
                        onChange={(e) => setTemplateSubject(e.target.value)}
                        className="w-full mt-1 p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-slate-50 disabled:text-slate-400"
                    />
                </div>
                
                {/* Preview Box */}
                <div className="border border-slate-200 rounded-xl overflow-hidden mt-6">
                    <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 text-xs font-bold text-slate-500">Preview</div>
                    <div className="p-6 bg-white">
                        <div className="font-bold text-lg mb-4 text-slate-900">{templateSubject.replace('{{company_name}}', business.name)}</div>
                        <p className="text-slate-600 mb-4 text-sm leading-relaxed">
                            Hi John,<br/><br/>
                            Thank you for your recent purchase. We would love to hear your feedback.<br/><br/>
                            Please take a moment to rate your experience with <strong>{business.name}</strong>.
                        </p>
                        <div className="w-fit px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg text-sm mx-auto cursor-pointer">
                            Write a Review
                        </div>
                    </div>
                </div>
             </div>
          </div>
        )}

      </div>
    </div>
  );
}