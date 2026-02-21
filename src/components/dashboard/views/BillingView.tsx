"use client";

import { useState, useEffect } from "react";
import {
  CreditCard, Calendar, CalendarClock,
  Download, ChevronRight, Layers, Loader2,
  AlertTriangle, X, Mail, AlertCircle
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
  return date.toLocaleDateString("en-GB", {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).replace(/ /g, '-');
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
  const [showCancelModal, setShowCancelModal] = useState(false);

  const handleStandardCancel = async () => {
    if (!business.paddle_subscription_id) return;

    setLoadingAction("cancel");
    // Standard cancel: effective_from="next_billing_period"
    const res = await cancelSubscription(business.paddle_subscription_id);

    if (res.success) {
      window.location.reload();
    } else {
      alert("Failed to update subscription.");
      setLoadingAction(null);
      setShowCancelModal(false);
    }
  };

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

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">

      {/* 👇 CUSTOM CANCELLATION MODAL */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">

            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800">Cancel Subscription</h3>
              <button
                onClick={() => setShowCancelModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              <p className="text-normal text-slate-600">
                We&apos;re sorry to see you go. How would you like to proceed?
              </p>

              {/* OPTION 1: Standard Cancel (End of Term) */}
              <button
                onClick={handleStandardCancel}
                disabled={loadingAction === 'cancel'}
                className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all group relative overflow-hidden"
              >
                <div className="relative z-10">
                  <div className="font-bold text-slate-800 text-normal mb-1 group-hover:text-red-600 transition-colors">
                    1. Cancel Renewal (Recommended)
                  </div>
                  <div className="text-sm text-slate-500 leading-relaxed">
                    Keep your Pro features until <span className="font-bold">{renewalDate ? formatDate(renewalDate) : "the term ends"}</span>.
                    You won&apos;t be charged again.
                  </div>
                </div>
                {loadingAction === 'cancel' && (
                  <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-20">
                    <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  </div>
                )}
              </button>

              {/* OPTION 2: Refund Request (Email) */}
              <a
                href={`mailto:contact@validhub.net?subject=Cancellation Request & Refund (SubID: ${business.paddle_subscription_id})&body=Hello, I would like to cancel my subscription immediately and request a 50% refund for the remaining term.`}
                onClick={() => setShowCancelModal(false)}
                className="block w-full text-left p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 p-1.5 bg-indigo-100 text-indigo-600 rounded-md">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800 text-normal mb-1 group-hover:text-indigo-700 transition-colors">
                      2. Request Partial Refund
                    </div>
                    <div className="text-sm text-slate-500 leading-relaxed">
                      End access immediately and request a 50% refund for unused time. (Requires support approval).
                    </div>
                  </div>
                </div>
              </a>
            </div>

            {/* Footer */}
            <div className="p-4 bg-black-50 border-t border-black-100 text-center">
              <button
                onClick={() => setShowCancelModal(false)}
                className="text-normal font-bold text-black-500 hover:text-black-800 transition-colors"
              >
                Keep Subscription and stay with us!
              </button>
            </div>
          </div>
        </div>
      )}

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
                {(() => {
                  const tier = business.plan_tier.toLowerCase();
                  let colorClass = "bg-slate-100 text-slate-600";

                  if (tier === 'lite') {
                    colorClass = "bg-emerald-50 text-emerald-700";
                  } else if (tier === 'pro') {
                    colorClass = "bg-red-50 text-red-700";
                  } else if (tier === 'advanced') {
                    colorClass = "bg-yellow-50 text-yellow-700";
                  }

                  return (
                    <div className={`p-2 rounded-lg ${colorClass}`}>
                      <Layers className="w-8 h-8" />
                    </div>
                  );
                })()}
                <div>
                  <div className="font-bold text-slate-900 text-lg capitalize flex items-center gap-2">
                    {business.plan_tier} Plan
                    {planInterval && (
                      <span className="text-sm font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200 capitalize">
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
                        <div className="flex -space-x-1.5">
                          <div className="w-4 h-4 rounded-full bg-red-500/80"></div>
                          <div className="w-4 h-4 rounded-full bg-yellow-500/80"></div></div>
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
                onClick={() => setShowCancelModal(true)}
                disabled={loadingAction === 'cancel' || business.plan_status === 'canceled'}
                className="w-full text-left px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-red-300 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className={`font-bold ${business.plan_status === 'canceled' ? 'text-slate-400' : 'text-red-600'}`}>
                    {loadingAction === 'cancel' ? "Processing..." : (business.plan_status === 'canceled' ? "Cancellation Scheduled" : "Cancel Subscription")}
                  </span>
                  {loadingAction === 'cancel' ? <Loader2 className="w-4 h-4 animate-spin" /> : <AlertTriangle className="w-4 h-4 text-slate-300 group-hover:text-red-500" />}
                </div>
                <p className="text-xs text-slate-400 mt-1">Stop billing</p>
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
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm animate-in fade-in slide-in-from-bottom-6 duration-700 relative z-10">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Payment History</h3>
          </div>

          <div className="pb-2">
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
                  {transactions
                    .filter(txn => txn.status === 'completed' || txn.status === 'billed')
                    .map((txn) => (
                      <tr key={txn.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-700">{formatDate(txn.date)}</td>

                        {/* 👇 UPDATED: Amount Column with Custom Tailwind Tooltip */}
                        <td className="px-6 py-4 text-slate-600">
                          <div className="flex items-center gap-1.5">
                            {new Intl.NumberFormat('en-US', {
                              style: 'currency',
                              currency: txn.currency
                            }).format(parseFloat(txn.amount) / 100)}

                            {parseFloat(txn.amount) < 0 && (
                              <div className="group relative flex items-center justify-center cursor-help">
                                <AlertCircle className="w-4 h-4 text-indigo-400 hover:text-indigo-600 transition-colors" />

                                {/* Gorgeous hover tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-64 p-3 bg-slate-900 text-white text-xs leading-relaxed rounded-xl shadow-xl z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-200">
                                  The negative sign means this is a <strong>Credit Balance</strong>. We did not charge your card for the new plan, nor did we refund the money to your bank account. Instead, we banked the remaining balance into your ValidHub account.
                                  {/* Little triangle arrow pointing down */}
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900"></div>
                                </div>
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold capitalize ${txn.status === 'completed' || txn.status === 'billed' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                            }`}>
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