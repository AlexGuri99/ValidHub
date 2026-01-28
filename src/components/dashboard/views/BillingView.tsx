"use client";

import { useState, useEffect } from "react";
import {
  CreditCard, Calendar, CalendarClock, RefreshCw,
  Download, ChevronRight, Layers, Clock, Loader2, AlertTriangle
} from "lucide-react";
import { BusinessData } from "../../BusinessDashboard";

import {
  getUpdatePaymentUrl, cancelSubscription,
  getSubscriptionTransactions, getSubscriptionDetails,
  getInvoicePdf, type TransactionItem
} from "@/app/actions/billing";

// Helper for dates
const formatDate = (dateString: string | null) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function BillingView({ business }: { business: BusinessData }) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState<string | null>(null);
  const [planInterval, setPlanInterval] = useState<string | null>(null);
  const [renewalDate, setRenewalDate] = useState<string | null>(null);
  const [subStartDate, setSubStartDate] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<{ brand: string | null; last4: string | null } | null>(null);

  useEffect(() => {
    async function loadHistory() {
      if (business.paddle_subscription_id) {
        setLoadingHistory(true);

        // 1. Fetch both History AND Details in parallel
        const [historyData, detailsData] = await Promise.all([
          getSubscriptionTransactions(business.paddle_subscription_id),
          getSubscriptionDetails(business.paddle_subscription_id)
        ]);

        // 2. Set Transactions (Use the data we just fetched)
        setTransactions(historyData);

        if (detailsData) {
            if (detailsData.interval) setPlanInterval(detailsData.interval);
            if (detailsData.nextPaymentDate) setRenewalDate(detailsData.nextPaymentDate);
            if (detailsData.startDate) setSubStartDate(detailsData.startDate);
            if (detailsData.paymentInfo) setPaymentMethod(detailsData.paymentInfo);
        }

        // 3. Set Interval (THIS WAS MISSING IN YOUR CODE) 👇
        if (detailsData?.interval) {
          setPlanInterval(detailsData.interval);
        }

        setLoadingHistory(false);
      }
    }
    loadHistory();
  }, [business.paddle_subscription_id]);

  // --- 1. HANDLE UPDATE PAYMENT ---
  const handleUpdatePayment = async () => {
    if (!business.paddle_subscription_id) return;
    setLoadingAction("payment");

    // Get a secure URL from Paddle to update card
    const url = await getUpdatePaymentUrl(business.paddle_subscription_id);

    if (url) {
      window.location.href = url; // Redirect user to Paddle
    } else {
      alert("Error generating update link. Please try again.");
      setLoadingAction(null);
    }
  };

  // --- 2. HANDLE CANCEL / RESUME ---
  const handleToggleRenewal = async () => {
    if (!business.paddle_subscription_id) return;

    // Note: To support "Resume", you'd need a separate action. 
    // For now, let's assume this button cancels.
    if (!confirm("Are you sure? Your subscription will end after the current period.")) return;

    setLoadingAction("cancel");
    const res = await cancelSubscription(business.paddle_subscription_id);

    if (res.success) {
      window.location.reload(); // Refresh to see new status
    } else {
      alert("Failed to update subscription.");
      setLoadingAction(null);
    }
  };

  const handleDownloadInvoice = async (transactionId: string) => {
    setDownloadingPdf(transactionId);
    const { url } = await getInvoicePdf(transactionId);
    if (url) {
      window.open(url, "_blank");
    } else {
      alert("Could not retrieve invoice PDF.");
    }
    setDownloadingPdf(null);
  };

  // Logic to determine status color
  const isPro = business.plan_tier !== 'free';
  const statusColor = business.plan_status === 'active' ? 'bg-green-100 text-green-700'
    : business.plan_status === 'past_due' ? 'bg-red-100 text-red-700'
      : 'bg-slate-100 text-slate-600';

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* DETAILS CARD */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Current Plan</h3>
            <div className="text-xs font-mono text-slate-400">
              {business.paddle_subscription_id ? `SubID: ${business.paddle_subscription_id}` : 'No Active Sub'}
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
            
            {/* LEFT COLUMN: Plan Tier */}
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Layers className="w-5 h-5" /></div>
                <div>
                  <div className="font-bold text-slate-900 text-lg capitalize flex items-center gap-2">
                    {business.plan_tier} Plan
                    {planInterval && (
                      <span className="text-xs font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200 capitalize">
                        {planInterval === 'year' ? 'Yearly' : 'Monthly'}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">
                    {isPro ? "Billed via Paddle" : "Forever Free"}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Dates + Payment Method (Stacked) */}
            <div className="space-y-6">
                
                {/* 1. Term Dates */}
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Term Dates</label>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> Started:</span>
                      <span className="font-medium text-slate-900">{formatDate(subStartDate || business.created_at)}</span>
                    </div>
                    {isPro && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500 flex items-center gap-2"><CalendarClock className="w-3.5 h-3.5" /> Renews:</span>
                        <span className="font-medium text-slate-900">
                          {renewalDate ? formatDate(renewalDate) : "Auto-renews"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. Payment Method (Now stacked directly under dates) */}
                {isPro && (
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Payment Method</label>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-14 bg-slate-50 border border-slate-200 rounded-md flex items-center justify-center text-slate-500 shadow-sm relative overflow-hidden bg-white">
                         {paymentMethod?.brand?.toLowerCase() === 'visa' ? (
                            <span className="font-black italic text-blue-800 text-[16px] tracking-tighter">VISA</span>
                         ) : paymentMethod?.brand?.toLowerCase() === 'mastercard' ? (
                            <div className="flex -space-x-1.5"><div className="w-4 h-4 rounded-full bg-red-500/80"></div><div className="w-4 h-4 rounded-full bg-yellow-500/80"></div></div>
                         ) : paymentMethod?.brand?.toLowerCase() === 'amex' ? (
                            <span className="font-bold text-blue-500 text-[16px] uppercase">AMEX</span>
                         ) : (
                            <CreditCard className="w-5 h-5 text-slate-400" />
                         )}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900 text-sm capitalize flex items-center gap-2">
                            {paymentMethod?.brand || "Card"} 
                            {paymentMethod?.last4 && (
                                <span className="text-slate-500">•••• {paymentMethod.last4}</span>
                            )}
                        </div>
                        <div className="text-xs text-slate-500">Default payment method</div>
                      </div>
                    </div>
                  </div>
                )}
            </div>

          </div>
        </div>

        {/* ACTIONS CARD */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col gap-3 h-full">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide mb-2">Manage Subscription</h3>

          {/* 1. Change Plan */}
          <button
            onClick={() => window.location.href = "/pricing"}
            className="w-full text-left px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 group-hover:text-indigo-600">Change Plan</span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500" />
            </div>
            <p className="text-xs text-slate-400 mt-1">Upgrade or Downgrade</p>
          </button>

          {isPro ? (
            <>
              {/* 2. Update Payment */}
              <button
                onClick={handleUpdatePayment}
                disabled={loadingAction === 'payment'}
                className="w-full text-left px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700 group-hover:text-indigo-600">
                    {loadingAction === 'payment' ? "Loading..." : "Update Payment Method"}
                  </span>
                  {loadingAction === 'payment' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4 text-slate-300 group-hover:text-indigo-500" />}
                </div>
                <p className="text-xs text-slate-400 mt-1">Update card details securely</p>
              </button>

              {/* 3. Cancel */}
              <button
                onClick={handleToggleRenewal}
                disabled={loadingAction === 'cancel' || business.plan_status === 'canceled'}
                className="w-full text-left px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-red-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className={`font-bold ${business.plan_status === 'canceled' ? 'text-slate-400' : 'text-red-600'}`}>
                    {loadingAction === 'cancel' ? "Processing..." : (business.plan_status === 'canceled' ? "Cancellation Scheduled" : "Cancel Subscription")}
                  </span>
                  {loadingAction === 'cancel' ? <Loader2 className="w-4 h-4 animate-spin" /> : <AlertTriangle className="w-4 h-4 text-slate-300 group-hover:text-red-500" />}
                </div>
                <p className="text-xs text-slate-400 mt-1">Stop billing at end of period</p>
              </button>
            </>
          ) : (
            <div className="p-4 bg-slate-50 rounded-xl text-center text-sm text-slate-500">
              You are on the Free plan. <br />
              <a href="/pricing" className="text-indigo-600 font-bold hover:underline">Upgrade to Pro</a> to unlock features.
            </div>
          )}
        </div>
      </div>
      {/* CHANGE 5: New Payment History Section */}
      {isPro && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Payment History</h3>
          </div>

          <div className="overflow-x-auto">
            {loadingHistory ? (
              <div className="p-8 flex justify-center text-slate-400 gap-2 items-center">
                <Loader2 className="w-5 h-5 animate-spin" /> Loading records...
              </div>
            ) : transactions.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">No payment history found.</div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {/* 👇 FIX 1: Filter out 'ready' or 'draft' items */}
                  {transactions
                    .filter(txn => txn.status === 'completed' || txn.status === 'billed')
                    .map((txn) => (
                      <tr key={txn.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-700">{formatDate(txn.date)}</td>

                        {/* 👇 FIX 2: Divide by 100 to fix the $10,000 issue */}
                        <td className="px-6 py-4 text-slate-600">
                          {new Intl.NumberFormat('en-US', { style: 'currency', currency: txn.currency }).format(parseFloat(txn.amount) / 100)}
                        </td>

                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold capitalize ${txn.status === 'completed' || txn.status === 'billed' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                            {/* (Optional) Keep your icon logic here if you want */}
                            {txn.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleDownloadInvoice(txn.id)}
                            disabled={downloadingPdf === txn.id}
                            className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-medium hover:underline disabled:opacity-50"
                          >
                            {downloadingPdf === txn.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                            {downloadingPdf === txn.id ? "Opening..." : "Download"}
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

    </div>
  );
}