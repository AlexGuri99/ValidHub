"use client";

import { 
  CreditCard, Calendar, CalendarClock, RefreshCw, Download, ChevronRight, Layers, Clock 
} from "lucide-react";

// --- Mock Data (Replace with real DB data later) ---
const subscription = {
  plan: "Pro",
  status: "active",
  mode: "Monthly",
  amount: "$100",
  startedAt: "2026-01-15",
  renewsAt: "2026-02-15",
  autoRenew: true,
  paymentMethod: {
    brand: "Visa",
    last4: "4242",
    expiry: "12/28"
  }
};

const history = [
  { id: "inv_001", date: "2026-01-15", plan: "Pro Plan (Monthly)", amount: "$100.00", status: "Paid" },
  { id: "inv_002", date: "2025-12-15", plan: "Pro Plan (Monthly)", amount: "$100.00", status: "Paid" },
  { id: "inv_003", date: "2025-11-15", plan: "Lite Plan (Monthly)", amount: "$50.00", status: "Paid" },
];

// 👇 HELPER: Formats "2026-01-15" -> "15-Jan-2026"
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getUTCDate();
  const month = date.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
  const year = date.getUTCFullYear();
  return `${day}-${month}-${year}`;
};

export default function BillingView() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Billing & Subscription</h2>
        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wider rounded-full border border-green-200">
          Active
        </span>
      </div>

      {/* --- ROW 1 --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* COLUMN 1: Subscription Details (Takes up 2 cols on large screens) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Current Subscription</h3>
            <div className="text-xs font-mono text-slate-400">ID: sub_123456789</div>
          </div>
          
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
            
            {/* Plan Tier */}
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Plan Tier</label>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-lg">{subscription.plan}</div>
                  <div className="text-xs text-slate-500">{subscription.amount} / {subscription.mode.toLowerCase()}</div>
                </div>
              </div>
            </div>

            {/* Subscription Mode */}
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Billing Cycle</label>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-50 text-slate-500 rounded-lg">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-lg">{subscription.mode}</div>
                  <div className="text-xs text-slate-500">Next invoice: {formatDate(subscription.renewsAt)}</div>
                </div>
              </div>
            </div>

            {/* Dates */}
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Term Dates</label>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" /> Started:
                  </span>
                  <span className="font-medium text-slate-900">{formatDate(subscription.startedAt)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <CalendarClock className="w-3.5 h-3.5" /> Renews:
                  </span>
                  <span className="font-medium text-slate-900">{formatDate(subscription.renewsAt)}</span>
                </div>
              </div>
            </div>

            {/* Renewal & Payment */}
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Settings</label>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5" /> Auto-Renewal
                  </span>
                  <span className={`font-bold ${subscription.autoRenew ? "text-green-600" : "text-slate-400"}`}>
                    {subscription.autoRenew ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5" /> Payment
                  </span>
                  <span className="font-mono text-slate-900">•••• {subscription.paymentMethod.last4}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* COLUMN 2: Actions (Takes up 1 col) */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col gap-3 h-full">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide mb-2">Manage Plan</h3>
          
          <button className="w-full text-left px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all group">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 group-hover:text-indigo-600">Change Plan Tier</span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500" />
            </div>
            <p className="text-xs text-slate-400 mt-1">Upgrade or downgrade your features</p>
          </button>

          <button className="w-full text-left px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all group">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 group-hover:text-indigo-600">Switch Billing Cycle</span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500" />
            </div>
            <p className="text-xs text-slate-400 mt-1">Switch to Annual (Save 20%)</p>
          </button>

          <button className="w-full text-left px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all group">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 group-hover:text-indigo-600">Update Payment</span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500" />
            </div>
            <p className="text-xs text-slate-400 mt-1">Update card •••• {subscription.paymentMethod.last4}</p>
          </button>

          <button className="w-full text-left px-4 py-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all group">
            <div className="flex items-center justify-between">
              <span className={`font-bold group-hover:text-indigo-600 ${subscription.autoRenew ? "text-slate-700" : "text-emerald-700"}`}>
                {subscription.autoRenew ? "Disable Auto-Renewal" : "Enable Auto-Renewal"}
              </span>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500" />
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {subscription.autoRenew 
                ? "Stop billing at the end of the current period" 
                : "Resume automatic monthly payments"}
            </p>
          </button>
        </div>
      </div>

      {/* --- ROW 2: Payment History --- */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide">Payment History</h3>
          <button className="text-xs font-bold text-indigo-600 hover:underline">View All</button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="px-6 py-3 font-bold uppercase text-xs w-32">Date</th>
                <th className="px-6 py-3 font-bold uppercase text-xs">Plan Description</th>
                <th className="px-6 py-3 font-bold uppercase text-xs">Amount</th>
                <th className="px-6 py-3 font-bold uppercase text-xs">Status</th>
                <th className="px-6 py-3 font-bold uppercase text-xs text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-500 text-xs">{formatDate(invoice.date)}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{invoice.plan}</td>
                  <td className="px-6 py-4 text-slate-600">{invoice.amount}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-700">
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors">
                      <Download className="w-3 h-3" /> PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}