"use client";

import { useState } from "react";
import { Check, X, Shield, Zap, Building2, HelpCircle } from "lucide-react";
import Link from "next/link";

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(true);

  return (
    <div className="bg-white min-h-screen pb-24">
      {/* Header */}
      <div className="relative bg-slate-900 pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
        <div className="relative max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight mb-6">
            Transparent Pricing, <br/>
            <span className="text-indigo-400">Real ROI.</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10">
            Choose the plan that fits your growth. From local startups to enterprise powerhouses, we have you covered with verified reviews and buyer intent data.
          </p>

          {/* Toggle Switch */}
          <div className="flex items-center justify-center gap-4">
            <span className={`text-sm font-bold ${!isAnnual ? 'text-white' : 'text-slate-400'}`}>Monthly</span>
            <button 
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative w-16 h-8 bg-indigo-600 rounded-full p-1 transition-colors hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform ${isAnnual ? 'translate-x-8' : 'translate-x-0'}`} />
            </button>
            <span className={`text-sm font-bold ${isAnnual ? 'text-white' : 'text-slate-400'}`}>
              Annually <span className="text-indigo-400 text-xs ml-1">(1 Month Free)</span>
            </span>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="relative max-w-7xl mx-auto px-6 -mt-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* FREE PLAN */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 flex flex-col relative overflow-hidden">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-900">Free</h3>
              <p className="text-sm text-slate-500 mt-2">The "Trust Standard" for startups.</p>
            </div>
            <div className="mb-6">
              <span className="text-4xl font-bold text-slate-900">$0</span>
              <span className="text-slate-500"> / month</span>
            </div>
            <div className="mb-8 flex-1">
               <p className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Includes</p>
               <ul className="space-y-4">
                 <Feature text="1 Domain / Product" />
                 <Feature text="100 Review Invites / mo" highlight="2x Trustpilot" />
                 <Feature text="3 User Seats" highlight="3x Trustpilot" />
                 <Feature text="6 Standard TrustBoxes" />
                 <Feature text="Downloadable Verified Badge" />
                 <Feature text="Standard SLA Support" />
               </ul>
            </div>
            <Link href="/auth/register" className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold rounded-xl transition-all text-center">
              Start for Free
            </Link>
          </div>

          {/* PRO PLAN (Highlighted) */}
          <div className="bg-slate-900 rounded-2xl shadow-2xl border border-indigo-500 p-8 flex flex-col relative transform md:-translate-y-4">
            <div className="absolute top-0 inset-x-0 h-2 bg-indigo-500" />
            <div className="absolute top-4 right-4 px-3 py-1 bg-indigo-500 text-white text-xs font-bold rounded-full uppercase tracking-wider">
              Most Popular
            </div>
            <div className="mb-6">
              <h3 className="text-xl font-bold text-white">Pro</h3>
              <p className="text-sm text-indigo-200 mt-2">The "Growth Engine" for scaling brands.</p>
            </div>
            <div className="mb-6">
              <span className="text-5xl font-bold text-white">
                ${isAnnual ? '91' : '99'}
              </span>
              <span className="text-indigo-200"> / month</span>
              {isAnnual && <p className="text-xs text-indigo-300 mt-1">Billed $1,089 yearly</p>}
            </div>
            <div className="mb-8 flex-1">
               <p className="text-xs font-bold text-indigo-300 uppercase mb-4 tracking-wider">Everything in Free, plus:</p>
               <ul className="space-y-4">
                 <Feature text="Up to 3 Domains / Products" dark />
                 <Feature text="1,500 Review Invites / mo" highlight="3x Trustpilot" dark />
                 <Feature text="9 User Seats" dark />
                 <Feature text="Unlimited + Custom CSS Widgets" dark />
                 <Feature text="Social Media Generator" dark />
                 <Feature text="Competitor Analysis Lite (3 Rivals)" dark />
                 <Feature text="24h Support Response" dark />
               </ul>
            </div>
            <Link href="/auth/register?plan=pro" className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition-all text-center">
              Get Started
            </Link>
          </div>

          {/* ADVANCED PLAN */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 flex flex-col relative overflow-hidden">
             <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-900">Advanced</h3>
              <p className="text-sm text-slate-500 mt-2">The "Power House" for enterprise.</p>
            </div>
            <div className="mb-6">
              <span className="text-4xl font-bold text-slate-900">
                ${isAnnual ? '183' : '199'}
              </span>
              <span className="text-slate-500"> / month</span>
              {isAnnual && <p className="text-xs text-slate-400 mt-1">Billed $2,189 yearly</p>}
            </div>
            <div className="mb-8 flex-1">
               <p className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-wider">Everything in Pro, plus:</p>
               <ul className="space-y-4">
                 <Feature text="Up to 10 Domains / Products" />
                 <Feature text="Unlimited Review Invites" />
                 <Feature text="Unlimited User Seats" />
                 <Feature text="Full Buyer Intent Data" highlight="$15k Value on G2" />
                 <Feature text="API Automation Access" />
                 <Feature text="Priority Exclusive Support" />
               </ul>
            </div>
            <Link href="/contact-sales" className="w-full py-3 bg-white border-2 border-slate-900 hover:bg-slate-50 text-slate-900 font-bold rounded-xl transition-all text-center">
              Contact Sales
            </Link>
          </div>

        </div>

        {/* Comparison Table / FAQ Section could go here */}
        <div className="mt-20 text-center">
            <h3 className="text-2xl font-bold text-slate-900 mb-4">Why ValidHub?</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
                <div className="p-6 bg-slate-50 rounded-2xl">
                    <Shield className="w-10 h-10 text-indigo-600 mx-auto mb-4" />
                    <h4 className="font-bold text-slate-900 mb-2">Unfakeable Reviews</h4>
                    <p className="text-sm text-slate-600">We use Zero-Knowledge Proofs to verify actual receipts without seeing the data.</p>
                </div>
                <div className="p-6 bg-slate-50 rounded-2xl">
                    <Zap className="w-10 h-10 text-indigo-600 mx-auto mb-4" />
                    <h4 className="font-bold text-slate-900 mb-2">Buyer Intent Data</h4>
                    <p className="text-sm text-slate-600">See exactly which companies are researching you before they even reach out.</p>
                </div>
                <div className="p-6 bg-slate-50 rounded-2xl">
                    <Building2 className="w-10 h-10 text-indigo-600 mx-auto mb-4" />
                    <h4 className="font-bold text-slate-900 mb-2">No Paywall Traps</h4>
                    <p className="text-sm text-slate-600">We don't hold your reputation hostage. Our free plan is generous by design.</p>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}

// Helper Component for Feature List
function Feature({ text, highlight, dark = false }: { text: string; highlight?: string; dark?: boolean }) {
  return (
    <li className="flex items-start gap-3">
      <div className={`mt-1 p-0.5 rounded-full ${dark ? 'bg-indigo-500/20 text-indigo-400' : 'bg-green-100 text-green-600'}`}>
        <Check className="w-3 h-3" strokeWidth={3} />
      </div>
      <div className={`text-sm ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
        {text}
        {highlight && (
          <span className={`block text-xs font-bold mt-0.5 ${dark ? 'text-indigo-400' : 'text-indigo-600'}`}>
            {highlight}
          </span>
        )}
      </div>
    </li>
  );
}