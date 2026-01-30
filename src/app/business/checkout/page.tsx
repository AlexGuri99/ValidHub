"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import PaddleCheckout from "@/components/checkout/PaddleCheckout";
import { ShieldCheck, Check, ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// CONFIG: expanded to handle _month and _year variations
const PLANS = {
  // --- LITE ---
  lite_month: {
    id: "pri_01kfx532y8c53nqgpsz8cr811q",
    name: "Lite Plan (Monthly)",
    price: "$50",
    period: "/ month",
    features: ["1 Business Product", "500 Email Invites/mo", "Basic Analytics"]
  },
  lite_year: {
    id: "pri_01kfxcgj9sp1gjgmqyf8ach9xz",
    name: "Lite Plan (Yearly)",
    price: "$550",
    period: "/ year",
    features: ["1 Business Product", "500 Email Invites/mo", "Basic Analytics", "2 Months Free"]
  },

  // --- PRO ---
  pro_month: {
    id: "pri_01kfxckr1ss0pcs1gj484br2p7",
    name: "Pro Plan (Monthly)",
    price: "$100",
    period: "/ month",
    features: ["3 Business Products", "1,000 Email Invites/mo", "Advanced Widgets", "Priority Support"]
  },
  pro_year: {
    id: "pri_01kfxcvr0zty21g64ad448w0n7",
    name: "Pro Plan (Yearly)",
    price: "$1,100",
    period: "/ year",
    features: ["3 Business Products", "1,000 Email Invites/mo", "Advanced Widgets", "Priority Support", "2 Months Free"]
  },

  // --- ADVANCED ---
  advanced_month: {
    id: "pri_01kfxcpf8byccex25x8g99p8fc",
    name: "Advanced Plan (Monthly)",
    price: "$200",
    period: "/ month",
    features: ["Unlimited Products", "3,000 Email Invites/mo", "Dedicated Manager", "API Access"]
  },
  advanced_year: {
    id: "pri_01kfxct08g0037qx40d1pt1qap",
    name: "Advanced Plan (Yearly)",
    price: "$2,200",
    period: "/ year",
    features: ["Unlimited Products", "3,000 Email Invites/mo", "Dedicated Manager", "API Access", "2 Months Free"]
  }
};

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  
  // 1. Read 'plan' from URL (e.g. ?plan=pro_year)
  const planKey = searchParams.get("plan") as keyof typeof PLANS;
  
  // 2. Default to 'pro_month' if the key is invalid or missing
  const selectedPlan = PLANS[planKey] || PLANS.pro_month; 

  const [user, setUser] = useState<any>(null);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  if (!user) return <div className="p-20 text-center">Please log in to checkout.</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      
      {/* 1. Minimal Header */}
      <header className="bg-white border-b border-slate-200 py-4 px-6 md:px-12 flex items-center justify-between sticky top-0 z-10">
        <Link href="/business" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors text-sm font-bold">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <div className="flex items-center gap-2">
           <div className="relative h-8 w-8 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg shadow-sm overflow-hidden">
                <Image src="/validhub2.svg" alt="Logo" fill className="object-cover" />
           </div>
           <span className="font-bold text-slate-900 tracking-tight">ValidHub Secure Checkout</span>
        </div>
        <div className="flex items-center gap-1.5 text-green-600 text-xs font-bold bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
          <Lock className="w-3 h-3" />
          AES-256 Encrypted
        </div>
      </header>

      {/* 2. Main Content Grid */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-6 md:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          
          {/* LEFT: Order Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6 order-2 lg:order-1">
            <div className="bg-slate-900 text-white rounded-2xl p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
              
              <div className="relative z-10">
                <h2 className="text-slate-400 font-bold text-sm uppercase tracking-wider mb-2">You are upgrading to</h2>
                <h1 className="text-3xl font-black mb-1">{selectedPlan.name}</h1>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-4xl font-bold">{selectedPlan.price}</span>
                  <span className="text-slate-400 font-medium">{selectedPlan.period}</span>
                </div>

                <div className="space-y-4">
                  {selectedPlan.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-indigo-400" />
                      </div>
                      <span className="text-slate-200 text-sm font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                <div className="flex items-start gap-4">
                    <ShieldCheck className="w-8 h-8 text-emerald-500 shrink-0" />
                    <div>
                        <h4 className="font-bold text-slate-900 text-sm">30-Day Money-Back Guarantee</h4>
                        <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                            If you're not satisfied with ValidHub for any reason, contact us within 30 days for a full refund. No questions asked.
                        </p>
                    </div>
                </div>
            </div>
          </div>

          {/* RIGHT: Payment Form */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8">
                <div className="mb-6 border-b border-slate-100 pb-6">
                    <h3 className="text-xl font-bold text-slate-900">Payment Details</h3>
                    <p className="text-slate-500 text-sm mt-1">Complete your purchase securely via Paddle.</p>
                </div>
                
                {/* ⚡️ PADDLE RENDERS HERE */}
                <PaddleCheckout 
                    priceId={selectedPlan.id} 
                    email={user.email}
                    userId={user.id} 
                />

                <div className="mt-6 flex items-center justify-center gap-4 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                    <img src="https://paddle.com/images/logos/visa.svg" alt="Visa" className="h-6" />
                    <img src="https://paddle.com/images/logos/mastercard.svg" alt="Mastercard" className="h-6" />
                    <img src="https://paddle.com/images/logos/paypal.svg" alt="PayPal" className="h-6" />
                    <img src="https://paddle.com/images/logos/apple-pay.svg" alt="Apple Pay" className="h-6" />
                </div>
            </div>
            
            <p className="text-center text-xs text-slate-400 mt-8">
                Payments are processed securely by Paddle.com, our Merchant of Record.
            </p>
          </div>

        </div>
      </main>
    </div>
  );
}