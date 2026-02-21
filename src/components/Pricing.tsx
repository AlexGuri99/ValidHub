"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Check, Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { upgradeSubscription } from "@/app/actions/billing";
import { toast } from "sonner";
import { PADDLE_PRICES } from "@/config/plans";

const plans = [
  {
    id: "free",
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
    id: "lite",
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
    popular: true,
  },
  {
    id: "pro",
    name: "Pro",
    description: "The Growth Engine for scaling brands.",
    price: { monthly: 100, yearly: 1100 },
    durationLabel: "1 month free on annual",
    features: [
      "Up to 3 Domains / Products",
      "9 User Seats",
      "1,000 email invites / mo",
      "Custom CSS Widgets and Badges",
      "Competitor Analysis (Coming Soon!)",
      "24h Support Response"
    ],
    cta: "Start Pro Now",
    popular: false,
  },
  /*
  {
    id: "advanced",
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
  */
];

const PADDLE_PRICE_IDS: Record<string, string> = {
  "lite_month": PADDLE_PRICES.monthly.Lite,
  "lite_year": PADDLE_PRICES.yearly.Lite,
  "pro_month": PADDLE_PRICES.monthly.Pro,
  "pro_year": PADDLE_PRICES.yearly.Pro,
};

// Props updated to accept 'user' object
export default function Pricing({ businessId, user }: { businessId?: string, user?: unknown }) {
  const [isAnnual, setIsAnnual] = useState(false);
  const [subId, setSubId] = useState<string | null>(null);
  const [isUpgrading, setIsUpgrading] = useState<string | null>(null);
  const [pendingUpgrade, setPendingUpgrade] = useState<{ key: string, name: string, price: number, interval: string } | null>(null);
  const supabase = createClient();
  const isLogged = !!user;

  useEffect(() => {
    async function fetchSubId() {
      if (isLogged && businessId) {
        const { data } = await supabase
          .from("businesses")
          .select("paddle_subscription_id")
          .eq("id", businessId)
          .single();

        if (data?.paddle_subscription_id) {
          setSubId(data.paddle_subscription_id);
        }
      }
    }
    fetchSubId();
  }, [isLogged, businessId, supabase]);

  const handleUpgradeClick = async (planKey: string) => {
    if (!subId) return;

    setIsUpgrading(planKey);
    const actualPriceId = PADDLE_PRICE_IDS[planKey];

    if (!actualPriceId) {
      toast.error("Price ID not configured.");
      setIsUpgrading(null);
      return;
    }

    const res = await upgradeSubscription(subId, actualPriceId);

    if (res.success) {
      toast.success("Subscription successfully updated!");
      window.location.href = "/business/billing";
    } else {
      toast.error(res.error || "Failed to update subscription.");
      setIsUpgrading(null);
    }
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {plans.map((plan) => {

            // ⚡️ CONSTRUCT THE BUTTON/LINK LOGIC
            const planSuffix = isAnnual ? "year" : "month";
            const planKey = `${plan.id}_${planSuffix}`; // e.g., 'pro_month'

            let buttonContent;

            if (plan.id === "free") {
              // Free Plan: Go to dashboard if logged in, Register if not
              const href = isLogged ? "/business" : "/auth/register?isBusiness=true&redirect_to=business_onboarding";
              buttonContent = (
                <Link href={href} className={cn("w-full py-3 rounded-lg font-bold text-sm transition-all duration-200 mt-auto shadow-sm flex items-center justify-center gap-2", plan.popular ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-white text-slate-700 hover:text-indigo-600 border border-slate-200")}>
                  {isLogged ? "Go to Dashboard" : plan.cta}
                </Link>
              );
            } else if (isLogged && subId) {
              // Paid Plans (Upgrade): User is logged in AND already has a subscription ID
              buttonContent = (
                <button
                  // 👇 2. REPLACE THE onClick HANDLER WITH THIS:
                  onClick={() => setPendingUpgrade({
                    key: planKey,
                    name: plan.name,
                    price: isAnnual ? plan.price.yearly : plan.price.monthly,
                    interval: isAnnual ? "Yearly" : "Monthly"
                  })}
                  disabled={isUpgrading !== null}
                  className={cn("w-full py-3 rounded-lg font-bold text-sm transition-all duration-200 mt-auto shadow-sm flex items-center justify-center gap-2 disabled:opacity-70", plan.popular ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-white text-slate-700 hover:text-indigo-600 border border-slate-200")}
                >
                  {isUpgrading === planKey ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {isUpgrading === planKey ? "Upgrading..." : "Upgrade Now"}
                </button>
              );
            } else {
              // Paid Plans (New): User is logged out, OR logged in but no active sub
              const href = isLogged
                ? `/checkout?plan=${planKey}`
                : `/auth/register?isBusiness=true&redirect_to=business_onboarding&plan=${planKey}`;

              buttonContent = (
                <Link href={href} className={cn("w-full py-3 rounded-lg font-bold text-sm transition-all duration-200 mt-auto shadow-sm flex items-center justify-center gap-2", plan.popular ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-white text-slate-700 hover:text-indigo-600 border border-slate-200")}>
                  {plan.cta}
                </Link>
              );
            }

            return (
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

                {/* 👇 RENDER THE SMART BUTTON/LINK */}
                {buttonContent}

              </div>
            );
          })}
        </div>
        {/* 👇 3. PASTE THIS ENTIRE MODAL BLOCK HERE */}
        {pendingUpgrade && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-lg font-bold text-slate-900">Confirm Plan Change</h3>
              </div>

              <div className="p-6">
                <p className="text-slate-600 text-normal leading-relaxed mb-6">
                  You are about to switch to the <span className="font-bold text-slate-900">{pendingUpgrade.name} ({pendingUpgrade.interval})</span> plan.
                </p>

                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-6">
                  <p className="text-sm text-indigo-800">
                    Your default payment method will be charged immediately. We will automatically calculate any unused time from your current plan and apply it as a prorated credit toward this purchase.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setPendingUpgrade(null)}
                    disabled={isUpgrading !== null}
                    className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      handleUpgradeClick(pendingUpgrade.key);
                      setPendingUpgrade(null);
                    }}
                    className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-md hover:bg-indigo-700 transition-colors text-sm flex items-center justify-center gap-2"
                  >
                    Confirm & Pay
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}