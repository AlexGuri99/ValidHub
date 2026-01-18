"use client";

import Image from "next/image";
import { Shield, Lock, Zap, PartyPopper, ArrowRight, DollarSign, BarChart3, Fingerprint, Scale } from "lucide-react";
import Navbar from "@/components/Header";
import Footer from "@/components/Footer";
import { Afacad_Flux } from "next/font/google";

const afacad = Afacad_Flux({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
});

export default function AboutPage() {
    return (
        <div className={`min-h-screen bg-slate-50 flex flex-col ${afacad.className}`}>
            <Navbar />

            <main className="flex-1 pt-32 pb-24 overflow-hidden">

                {/* ================= MAIN HERO ================= */}
                <section className="relative max-w-5xl mx-auto px-6 mb-32 text-center">
                    {/* Subtle Background Glow */}
                    <div className="absolute inset-0 -z-10 bg-[radial-gradient(45%_45%_at_50%_50%,rgba(99,102,241,0.10),rgba(255,255,255,0))]"></div>

                    {/* Badge */}
                    <div className="inline-block mb-6 px-4 py-1.5 rounded-full border border-indigo-100 bg-indigo-50/50 text-indigo-600 text-[10px] font-bold uppercase tracking-widest animate-in fade-in slide-in-from-bottom-4 duration-700">
                        The ValidHub Mission
                    </div>

                    {/* Headline */}
                    <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6 tracking-tight leading-tight animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
                        Our Story -
                        <span className="text-indigo-600 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600"> Your Reputation.</span>
                    </h1>

                    {/* Subtext */}
                    <p className="text-xl text-slate-500 max-w-3xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
                        We started with a simple belief: Truth shouldn't be paywalled. We replaced expensive gatekeepers with transparent technology, ensuring your reputation is defined by your quality, not your budget.  </p>
                </section>

                {/* ================= CHAPTER 1: THE REALITY CHECK (Redone) ================= */}
                <section className="max-w-6xl mx-auto px-6 mb-40">
                    <div className="text-center mb-16">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3"><u>Chapter 1: The Industry Trap</u></h2>
                        <h3 className="text-3xl font-bold text-slate-900">The Review Economy is Rigged.</h3>
                        <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
                            For years, three major problems have plagued online reputation.
                            Honest businesses suffer, while the platforms get rich.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Problem 1: Extortion */}
                        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mb-6">
                                <DollarSign className="w-6 h-6" />
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 mb-3">The "Ransom" Model</h4>
                            <p className="text-slate-600 text-sm leading-relaxed">
                                Legacy platforms let you collect reviews for free, but charge exorbitant fees (up to $500/mo) just to display them or access your own analytics. They hold your reputation hostage.
                            </p>
                        </div>

                        {/* Problem 2: Trust Decay */}
                        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center mb-6">
                                <BarChart3 className="w-6 h-6" />
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 mb-3">Inflationary Ratings</h4>
                            <p className="text-slate-600 text-sm leading-relaxed">
                                "4.8 stars" is the new average. When verified purchases aren't enforced, ratings creep up artificially. Consumers have learned to ignore high scores, hurting truly excellent businesses.
                            </p>
                        </div>

                        {/* Problem 3: The Black Box */}
                        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center mb-6">
                                <Lock className="w-6 h-6" />
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 mb-3">Algorithmic Bias</h4>
                            <p className="text-slate-600 text-sm leading-relaxed">
                                Why did that 1-star review disappear? Why is that fake 5-star review still there? Legacy platforms use opaque algorithms that often favor paying customers.
                            </p>
                        </div>
                    </div>
                </section>


                {/* ================= CHAPTER 2: THE MANIFESTO (Redone) ================= */}
                <section className="bg-white py-24 border-y border-slate-200 mb-40">
                    <div className="max-w-4xl mx-auto px-6">
                        <div className="text-center mb-12">
                            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-3"><u>Chapter 2: Our Philosophy</u></h2>
                            <h3 className="text-3xl md:text-4xl font-bold text-slate-900">We believe in a "Glass Box" future.</h3>
                        </div>

                        <div className="space-y-8">
                            <div className="flex gap-6 items-start">
                                <div className="w-10 h-10 shrink-0 bg-indigo-50 rounded-full flex items-center justify-center mt-1">
                                    <Scale className="w-5 h-5 text-indigo-600" />
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-slate-900">Reputation is a Right, Not a Product</h4>
                                    <p className="text-slate-600 mt-2 leading-relaxed">
                                        You earned your reviews through hard work. You shouldn't have to pay rent to a platform just to show them to the world. That's why our core display features will always be free.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-6 items-start">
                                <div className="w-10 h-10 shrink-0 bg-indigo-50 rounded-full flex items-center justify-center mt-1">
                                    <Fingerprint className="w-5 h-5 text-indigo-600" />
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-slate-900">Verification Must Be Absolute</h4>
                                    <p className="text-slate-600 mt-2 leading-relaxed">
                                        "Trust me, I checked it" isn't good enough anymore. We use cryptography (DKIM & ZK) so that trust is mathematical, verifiable, and unfakeable—even by us.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-6 items-start">
                                <div className="w-10 h-10 shrink-0 bg-indigo-50 rounded-full flex items-center justify-center mt-1">
                                    <Shield className="w-5 h-5 text-indigo-600" />
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-slate-900">Privacy Preserves Dignity</h4>
                                    <p className="text-slate-600 mt-2 leading-relaxed">
                                        A user shouldn't have to doxx themselves to leave a review. We protect the reviewer's identity just as fiercely as we protect the business's reputation.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>


                {/* ================= CHAPTER 3: THE SOLUTION (Kept as requested) ================= */}
                <section className="max-w-6xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-emerald-600 mb-3"><u>Chapter 3: The ValidHub Engine</u></h2>
                        <h3 className="text-3xl font-bold text-slate-900">How we verify truth without seeing data.</h3>
                    </div>

                    {/* THE FLOWCHART */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0 relative">

                        {/* Step 1: User */}
                        <SolutionStep
                            step="1"
                            icon="🧾"
                            title="You hold the Receipt"
                            description="The shopper has a standard digital receipt (e.g., from Stripe) in their email. It contains private info."
                            color="slate"
                        />

                        {/* Arrow 1 */}
                        <div className="hidden md:flex flex-1 h-[2px] bg-slate-200 items-center justify-center relative px-4">
                            <div className="absolute -top-3 text-xs font-bold text-slate-500 bg-slate-50 px-2">Client-Side</div>
                            <ArrowRight className="w-5 h-5 text-slate-300 absolute right-0" />
                        </div>

                        {/* Step 2: The ZK Magic*/}
                        <div className="relative z-10 md:mx-4">
                            <div className="w-64 p-8 bg-white rounded-3xl shadow-xl border-2 border-indigo-600 text-center relative overflow-visible group">

                                {/* --- ADDED STEP BADGE HERE --- */}
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm ring-4 ring-slate-50 z-20">
                                    2
                                </div>

                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-emerald-50 opacity-50 rounded-3xl"></div>
                                <div className="relative z-10">
                                    <div className="w-16 h-16 mx-auto bg-indigo-100 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <Zap className="w-8 h-8 text-indigo-600" />
                                    </div>
                                    <h4 className="font-bold text-lg mb-2 text-purple-500">The ZK Magic</h4>
                                    <p className="text-sm text-slate-600 leading-tight">
                                        Your browser locally checks the receipt's cryptographic signature. It generates a math "proof" that says "Yes, this is real" without revealing contents.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Arrow 2 */}
                        <div className="hidden md:flex flex-1 h-[2px] bg-emerald-200 items-center justify-center relative px-4">
                            <div className="absolute -top-3 text-xs font-bold text-emerald-600 bg-slate-50 px-2">Public Proof</div>
                            <ArrowRight className="w-5 h-5 text-emerald-400 absolute right-0" />
                        </div>

                        {/* Step 3: ValidHub */}
                        <SolutionStep
                            step="3"
                            icon="🛡️"
                            title="ValidHub Verifies"
                            description="We receive only the math proof. We check it against the business domain, and issue a Verified Badge. We never saw the receipt."
                            color="emerald"
                        />
                    </div>

                    {/* Closing Statement */}
                    <div className="mt-24 text-center max-w-xl mx-auto bg-emerald-50 p-8 rounded-3xl border border-emerald-100">
                        <h4 className="font-bold text-xl text-emerald-900 mb-2 flex items-center justify-center gap-2">
                            <PartyPopper className="w-6 h-6 text-emerald-600" />
                            The Result: Unfakeable Reputation!
                            <PartyPopper className="w-6 h-6 text-emerald-600" />
                        </h4>
                        <p className="text-emerald-800">
                            Businesses get credibility that money can't buy. Consumers get reviews they can actually trust. The internet gets a little bit better.
                        </p>
                    </div>

                </section>

            </main>
            <Footer />
        </div>
    );
}

// ================= HELPER COMPONENTS =================

function SolutionStep({ step, icon, title, description, color }: { step: string, icon: string, title: string, description: string, color: 'slate' | 'emerald' }) {
    const colors = {
        slate: { bg: 'bg-white', border: 'border-slate-200', text: 'text-slate-900', badge: 'bg-slate-900 text-white' },
        emerald: { bg: 'bg-white', border: 'border-emerald-200', text: 'text-emerald-900', badge: 'bg-emerald-600 text-white' },
    };
    const c = colors[color];

    return (
        <div className={`w-full md:w-64 p-6 ${c.bg} rounded-3xl shadow-md border ${c.border} text-center relative z-20`}>
            <div className={`absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 ${c.badge} rounded-full flex items-center justify-center font-bold text-sm ring-4 ring-slate-50`}>
                {step}
            </div>
            <div className="text-4xl mb-4 mt-2">{icon}</div>
            <h4 className={`font-bold text-lg mb-2 ${c.text}`}>{title}</h4>
            <p className="text-sm text-slate-600 leading-tight">{description}</p>
        </div>
    )
}