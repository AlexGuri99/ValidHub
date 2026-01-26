"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { usePaddle } from "@/utils/paddle/client";

const PADDLE_PRICES = {
  monthly: {
    Lite: "pri_01kfx532y8c53nqgpsz8cr811q", 
    Pro: "pri_01kfxckr1ss0pcs1gj484br2p7",
    Advanced: "pri_01kfxcpf8byccex25x8g99p8fc",
  },
  yearly: {
    Lite: "pri_01kfxcgj9sp1gjgmqyf8ach9xz",
    Pro: "pri_01kfxcvr0zty21g64ad448w0n7",
    Advanced: "pri_01kfxct08g0037qx40d1pt1qap",
  }
};

// Plan Data Configuration
const plans = [
  {
    name: "Free",
    description: "The Trust Standard for startups.",
    price: { monthly: 0, yearly: 0 },
    features: [
      "Claim your ValidHub profile",
      "1 Domain / Product",
      "3 User Seats",
      "100 email invites / mo",
      "1 Downloadable Verified Badge",
      "Standard SLA Support"
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Lite",
    description: "Essential tools for small teams.",
    price: { monthly: 50, yearly: 550 },
    durationLabel: "1 month free on annual",
    features: [
      "Up to 2 Domains / Products",
      "6 User Seats",
      "500 email invites / mo",
      "3 Downloadable Verified Badges",
      "Standard SLA Support"
    ],
    cta: "Start Lite",
    popular: false,
  },
  {
    name: "Pro",
    description: "The Growth Engine for scaling brands.",
    price: { monthly: 100, yearly: 1100 },
    durationLabel: "1 month free on annual",
    features: [
      "Up to 3 Domains / Products",
      "9 User Seats",
      "1,000 email invites / mo",
      "Custom CSS Widgets and Badges",
      "Competitor Analysis",
      "24h Support Response"
    ],
    cta: "Start Pro Now",
    popular: true, // Highlights this card
  },
  {
    name: "Advanced",
    description: "The Power House for enterprise.",
    price: { monthly: 200, yearly: 2200 },
    durationLabel: "1 month free on annual",
    features: [
      "Up to 5 Domains / Products",
      "Unlimited User Seats",
      "3,000 email invites / mo",
      "Custom CSS Widgets and Badges",
      "Buyer Intent",
      "Priority Exclusive Support",
    ],
    cta: "Start Advanced",
    popular: false,
  },
];

export default function Pricing({ businessId, userEmail }: { businessId?: string, userEmail?: string }) {
  const [isAnnual, setIsAnnual] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  
  // 👇 Initialize Paddle
  const paddle = usePaddle();

  // 👇 The Logic Function
  const handleSubscribe = (planName: string) => {
  // 1. If user is not logged in, redirect to MAIN SITE register
  if (!businessId || !paddle) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    window.location.href = `${siteUrl}/auth/register?isBusiness=true&redirect_to=business_onboarding`;
    return;
  }

    // 2. Free plan logic (Optional: handle downgrade here if needed)
    if (planName === "Free") return;

    setLoadingPlan(planName);

    // 3. Find the correct Price ID based on Toggle State
    // @ts-ignore (Safety check if plan name matches keys)
    const priceId = isAnnual 
      ? PADDLE_PRICES.yearly[planName as keyof typeof PADDLE_PRICES.yearly]
      : PADDLE_PRICES.monthly[planName as keyof typeof PADDLE_PRICES.monthly];

    if (!priceId) {
      console.error("Price ID not found for", planName);
      setLoadingPlan(null);
      return;
    }

    // 4. Open Paddle Checkout Overlay
    paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      customer: userEmail ? { email: userEmail } : undefined,
      customData: { businessId }, 
      settings: {
        displayMode: "overlay",
        theme: "light",
        successUrl: `${window.location.origin}/business?success=true`
      }
    });
    setTimeout(() => setLoadingPlan(null), 2000); 
  };

  return (
    <section className="py-24 bg-white" id="pricing">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-3">
            Pricing Plans
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight leading-tight animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            Simple, transparent
            <span className="text-indigo-600 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600"> pricing.</span>
          </h3>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Choose the plan that fits your business needs. 
            Upgrade, downgrade or cancel at any time.
          </p>

          {/* Toggle Switch */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <span className={cn("text-normal font-medium transition-colors", !isAnnual ? "text-slate-900" : "text-slate-500")}>
              Monthly
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative w-14 h-7 bg-slate-200 rounded-full p-1 transition-colors duration-200 focus:outline-none ring-1 ring-slate-900/5"
            >
              <motion.div
                animate={{ x: isAnnual ? 28 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="w-5 h-5 bg-white rounded-full shadow-sm border border-slate-100"
              />
            </button>
            <span className={cn("text-normal font-medium transition-colors", isAnnual ? "text-slate-900" : "text-slate-500")}>
              Annually <span className="text-emerald-600 text-sm font-bold ml-1">(Save 10%)</span>
            </span>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "relative rounded-2xl p-6 flex flex-col h-full transition-all duration-300",
                plan.popular 
                  ? "bg-white border-2 border-indigo-600 shadow-xl shadow-indigo-900/10 transform md:-translate-y-2 z-10" 
                  : "bg-white border border-slate-200 hover:border-indigo-200 hover:shadow-lg"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-md">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                <p className="text-slate-500 text-sm mt-2 min-h-[40px] leading-relaxed">
                  {plan.description}
                </p>
              </div>

              <div className="mb-6 pb-6 border-b border-slate-100">
                <div className="flex items-baseline">
                  <span className="text-4xl font-extrabold text-slate-900">
                    ${isAnnual ? plan.price.yearly : plan.price.monthly}
                  </span>
                  <span className="text-slate-400 font-medium ml-2">
                    /{isAnnual ? "yr" : "mo"}
                  </span>
                </div>
                {isAnnual && plan.price.yearly > 0 && (
                  <p className="text-xs text-emerald-600 mt-2 font-bold bg-emerald-50 inline-block px-2 py-1 rounded-md">
                    {plan.durationLabel}
                  </p>
                )}
              </div>

              {/* Features List */}
              <ul className="space-y-4 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm text-slate-600">
                    <Check className="w-5 h-5 text-indigo-500 shrink-0" />
                    <span className="leading-tight">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* 👇 CONNECTED BUTTON */}
              <button
                onClick={() => handleSubscribe(plan.name)}
                disabled={loadingPlan === plan.name}
                className={cn(
                  "w-full py-3 rounded-lg font-bold text-sm transition-all duration-200 mt-auto shadow-sm flex items-center justify-center gap-2",
                  plan.popular
                    ? "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/25"
                    : "bg-white text-slate-700 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200"
                )}
              >
                {loadingPlan === plan.name ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                  </>
                ) : (
                  plan.cta
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}