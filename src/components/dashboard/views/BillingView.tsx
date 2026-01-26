"use client";

import { useState } from "react";
import { 
  CreditCard, Calendar, CalendarClock, RefreshCw, 
  Download, ChevronRight, Layers, Clock, Loader2, AlertTriangle 
} from "lucide-react";
import { BusinessData } from "../../BusinessDashboard";
import { getUpdatePaymentUrl, cancelSubscription } from "@/app/actions/billing";

// Helper for dates
const formatDate = (dateString: string | null) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function BillingView({ business }: { business: BusinessData }) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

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
                {business.paddle_subscription_id ? `Ref: ${business.paddle_subscription_id.slice(0,10)}...` : 'No Active Sub'}
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
            
            {/* Plan Tier */}
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Layers className="w-5 h-5" /></div>
                <div>
                  <div className="font-bold text-slate-900 text-lg capitalize">{business.plan_tier} Plan</div>
                  <div className="text-xs text-slate-500">
                    {isPro ? "Billed via Paddle" : "Forever Free"}
                  </div>
                </div>
              </div>
            </div>

            {/* Dates */}
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Term Dates</label>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> Started:</span>
                  <span className="font-medium text-slate-900">{formatDate(business.created_at)}</span>
                </div>
                {isPro && (
                    <div className="flex justify-between text-sm">
                    <span className="text-slate-500 flex items-center gap-2"><CalendarClock className="w-3.5 h-3.5" /> Renews:</span>
                    <span className="font-medium text-slate-900">
                        {/* We don't have this in business data yet, need to add to query if needed */}
                        {formatDate(business.created_at)} 
                    </span>
                    </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ACTIONS CARD */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col gap-3 h-full">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide mb-2">Manage Subscription</h3>
          
          {/* 1. Change Plan */}
          <button 
            onClick={() => window.location.href = "/business/pricing"}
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
                        {loadingAction === 'payment' ? <Loader2 className="w-4 h-4 animate-spin"/> : <CreditCard className="w-4 h-4 text-slate-300 group-hover:text-indigo-500" />}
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
                        {loadingAction === 'cancel' ? <Loader2 className="w-4 h-4 animate-spin"/> : <AlertTriangle className="w-4 h-4 text-slate-300 group-hover:text-red-500" />}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Stop billing at end of period</p>
                </button>
            </>
          ) : (
            <div className="p-4 bg-slate-50 rounded-xl text-center text-sm text-slate-500">
                You are on the Free plan. <br/>
                <a href="/business/pricing" className="text-indigo-600 font-bold hover:underline">Upgrade to Pro</a> to unlock features.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}