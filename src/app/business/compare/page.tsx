"use client";

import { useState, useEffect } from "react";
import { Percent, Shield, Zap, Lock, Mail, HelpCircle, DollarSign, BarChart3 } from "lucide-react";
import BusinessHeader from "@/components/BusinessHeader";
import Footer from "@/components/Footer";
import Link from "next/link";
import { Afacad_Flux } from "next/font/google";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";

const afacad = Afacad_Flux({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
});

export default function ComparisonPage() {
    const [activeTab, setActiveTab] = useState("Resources");
    const [user, setUser] = useState<User | null>(null);
    const supabase = createClient();

    // Fetch user on mount to update Header state (Login vs Dashboard)
    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        getUser();
    }, [supabase.auth]);

    return (
        <>
            {/* ⚡️ CSS Fix for BusinessHeader font size */}
            <style jsx global>{`
                .text-normal {
                    font-size: 0.875rem;
                    line-height: 1.25rem;
                }
            `}</style>

            <div className={`min-h-screen bg-slate-50 flex flex-col ${afacad.className} text-sm`}>
                
                {/* Replaced Navbar with BusinessHeader */}
                <BusinessHeader 
                    activeTab={activeTab} 
                    onTabChange={setActiveTab} 
                    user={user} 
                />

                <main className="flex-1 pt-32 pb-24">

                    {/* HERO SECTION */}
                    <div className="text-center max-w-4xl mx-auto px-6 mb-20">
                        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-6 tracking-tight">
                            Stop overpaying for <br />
                            <span className="text-indigo-600">your own reputation.</span>
                        </h1>
                        <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
                            Legacy review platforms charge thousands for features that should be standard.
                            ValidHub uses modern methods to deliver better trust at a fraction of the cost.
                        </p>
                    </div>

                    {/* COMPARISON TABLE */}
                    <div className="max-w-6xl mx-auto px-4 md:px-6 mb-24">
                        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">

                            {/* Table Header */}
                            <div className="grid grid-cols-12 bg-slate-900 text-white p-6 md:p-8 items-center">
                                <div className="col-span-5 md:col-span-4 font-bold text-xl">The Breakdown</div>
                                <div className="col-span-3 md:col-span-4 text-center">
                                    <div className="font-bold text-2xl flex items-center justify-center gap-2">
                                        <span className="hidden md:inline">Legacy Platforms</span>
                                        <span className="md:hidden">Others</span>
                                    </div>
                                    <div className="text-xs text-slate-400 mt-1 font-medium uppercase tracking-wider">(Trustpilot, G2, etc.)</div>
                                </div>
                                <div className="col-span-4 md:col-span-4 text-center relative">
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg md:block hidden">
                                        The Modern Choice
                                    </div>
                                    <div className="font-bold text-2xl text-indigo-400">ValidHub</div>
                                </div>
                            </div>

                            {/* Table Rows */}
                            <div className="divide-y divide-slate-100">
                                <ComparisonRow 
                                    feature="Starting Price (Verified)" 
                                    legacy="$250 - $600 / mo" 
                                    validHub="$50 / mo" 
                                    highlight 
                                    icon={<DollarSign className="w-4 h-4 text-slate-400" />}
                                />
                                <ComparisonRow 
                                    feature="Free Review Invites" 
                                    legacy="200 / mo" 
                                    validHub="500 / mo" 
                                    icon={<Mail className="w-4 h-4 text-slate-400" />}
                                />
                                <ComparisonRow 
                                    feature="Contract Lock-in" 
                                    legacy="Often 12 Months" 
                                    validHub="Monthly (Cancel Anytime)" 
                                    icon={<Lock className="w-4 h-4 text-slate-400" />}
                                />
                                <ComparisonRow 
                                    feature="Verification Method" 
                                    legacy="None (Weak)" 
                                    validHub="Cryptographic Proof (ZK)" 
                                    validHubNote="Unfakeable Math"
                                    icon={<Shield className="w-4 h-4 text-slate-400" />}
                                />
                                <ComparisonRow 
                                    feature="Buyer Intent Data" 
                                    legacy="Enterprise Only ($15k+)" 
                                    validHub="Planned" 
                                    icon={<BarChart3 className="w-4 h-4 text-slate-400" />}
                                />
                                <ComparisonRow 
                                    feature="Platform Commission" 
                                    legacy="0% (But high fees)" 
                                    validHub="0% Forever" 
                                    icon={<Percent className="w-4 h-4 text-slate-400" />}
                                />
                            </div>

                            {/* Disclaimer Footer */}
                            <div className="bg-slate-50 p-6 text-center border-t border-slate-200">
                                <p className="text-xs text-slate-400 max-w-3xl mx-auto leading-relaxed">
                                    * Comparison reflects standard publicly available pricing and features of major competitors (e.g., Trustpilot Standard, G2 Core) as of January 2026.
                                    &quot;Legacy Platforms&quot; refers to the general market standard. ValidHub is not affiliated with any trademarks mentioned.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* DEEP DIVE SECTIONS */}
                    <div className="max-w-5xl mx-auto px-6 space-y-24">

                        {/* Feature 1: Verification */}
                        <div className="flex flex-col md:flex-row items-center gap-12">
                            <div className="flex-1 order-2 md:order-1">
                                <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6">
                                    <Shield className="w-6 h-6 text-indigo-600" />
                                </div>
                                <h3 className="text-3xl font-bold text-slate-900 mb-4">Trust built on Math, not &quot;Trust me bro.&quot;</h3>
                                <p className="text-slate-600 leading-relaxed mb-6">
                                    Most legacy platforms <strong>don&apos;t actually verify purchases</strong>.
                                    They often allow anyone with an email address to post a review, making it incredibly easy to manufacture fake reputation.
                                </p>
                                <p className="text-slate-600 leading-relaxed font-medium">
                                    ValidHub is different. We require a <strong>cryptographically signed receipt</strong> (DKIM).
                                    It&apos;s impossible to fake without hacking Google or Stripe directly.
                                    We deliver 100% mathematical certainty.
                                </p>
                            </div>
                            <div className="flex-1 bg-white p-8 rounded-3xl border border-slate-200 shadow-lg order-1 md:order-2">
                                {/* Abstract Graphic Representation */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4 opacity-50 grayscale">
                                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">📧</div>
                                        <div className="h-2 bg-slate-100 flex-1 rounded-full"></div>
                                        <div className="text-xs font-bold text-slate-400">Old Way (Email Link)</div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center shadow-sm">🧾</div>
                                        <div className="h-2 bg-gradient-to-r from-green-400 to-indigo-500 flex-1 rounded-full"></div>
                                        <div className="text-xs font-bold text-indigo-600">ValidHub (DKIM Signature)</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Feature 2: Data */}
                        <div className="flex flex-col md:flex-row items-center gap-12">
                            <div className="flex-1 bg-slate-900 p-8 rounded-3xl shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl group-hover:bg-indigo-500/30 transition-all"></div>
                                <div className="relative z-10">
                                    <div className="text-xs font-bold text-indigo-400 uppercase mb-2 tracking-widest">Buyer Intent</div>
                                    <div className="text-2xl font-bold text-white mb-4">&quot;Microsoft is looking at you.&quot;</div>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg border border-white/5">
                                            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                            <div className="text-sm text-slate-200">1 Visitor from <span className="text-white font-bold">Google HQ</span></div>
                                        </div>
                                        <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg border border-white/5">
                                            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                            <div className="text-sm text-slate-200">3 Visitors from <span className="text-white font-bold">Amazon AWS</span></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1">
                                <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6">
                                    <Zap className="w-6 h-6 text-indigo-600" />
                                </div>
                                <h3 className="text-3xl font-bold text-slate-900 mb-4">Enterprise Data. Startup Price.</h3>
                                <p className="text-slate-600 leading-relaxed mb-6">
                                    Knowing <em>who</em> is reading your reviews is just as important as the reviews themselves.
                                    Traditionally, this &quot;Buyer Intent&quot; data costs upwards of <strong>$15,000/year</strong> on platforms like G2.
                                </p>
                                <p className="text-slate-600 leading-relaxed font-medium">
                                    This feature is planned for the future and will be included in our upcoming Pro+ plan. Turn your reputation page into a lead generation machine!
                                </p>
                            </div>
                        </div>

                    </div>

                    {/* CTA */}
                    <div className="mt-32 text-center px-6">
                        <h2 className="text-3xl font-bold text-slate-900 mb-6">Ready to upgrade your trust?</h2>
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                            <Link href="/auth/register" className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition-all">
                                Start for Free
                            </Link>
                            <Link href="/pricing" className="px-8 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl transition-all">
                                View Pricing
                            </Link>
                        </div>
                    </div>

                </main>

                <Footer />
            </div>
        </>
    );
}

// ----------------------------------------------------------------------
// Helper Components
// ----------------------------------------------------------------------

interface RowProps {
    feature: string;
    legacy: string;
    validHub: string;
    validHubNote?: string;
    highlight?: boolean;
    icon?: React.ReactNode;
}

function ComparisonRow({ feature, legacy, validHub, validHubNote, highlight, icon }: RowProps) {
    return (
        <div className={`grid grid-cols-12 items-center p-6 ${highlight ? 'bg-indigo-50/50' : 'hover:bg-slate-50'} transition-colors`}>
            {/* Feature Name */}
            <div className="col-span-5 md:col-span-4 flex items-center gap-2 font-medium text-slate-700">
                {icon}
                {feature}
                {validHubNote && <HelpCircle className="w-3 h-3 text-slate-300 md:hidden" />}
            </div>

            {/* Competitor Value */}
            <div className="col-span-3 md:col-span-4 text-center text-slate-400 font-medium text-sm md:text-base decoration-slate-300">
                {legacy}
            </div>

            {/* ValidHub Value */}
            <div className="col-span-4 md:col-span-4 text-center">
                <div className="flex flex-col items-center justify-center">
                    <span className={`font-bold text-base md:text-lg ${highlight ? 'text-indigo-600' : 'text-slate-900'}`}>
                        {validHub}
                    </span>
                    {validHubNote && (
                        <span className="text-[10px] uppercase font-bold text-indigo-400 mt-1 hidden md:block">
                            {validHubNote}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}