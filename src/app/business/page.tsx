"use client";

import { useState, useEffect } from "react";
import BusinessHeader from "@/components/BusinessHeader";
import BusinessDashboard from "@/components/BusinessDashboard";
import MiniComparison from "@/components/MiniComparison";
import Pricing from "@/components/Pricing";
import Footer from "@/components/Footer";
import AuthModal from "@/components/AuthModal";
import { Afacad_Flux } from "next/font/google";
import { checkDomainStatus } from "./actions";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import { ShieldCheck, TrendingUp, Scale, History } from "lucide-react";

const afacad = Afacad_Flux({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
});

export default function BusinessHome() {
    const [activeTab, setActiveTab] = useState("Features");
    const [user, setUser] = useState<User | null>(null);
    const [loadingSession, setLoadingSession] = useState(true);

    // Auth Modal State
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"login" | "register">("register");

    // Domain Check State
    const [domainInput, setDomainInput] = useState("");
    const [checkStatus, setCheckStatus] = useState<'idle' | 'checking' | 'available' | 'claimed'>('idle');
    const [feedbackMsg, setFeedbackMsg] = useState("");

    const supabase = createClient();

    // 1. CHECK AUTH ON LOAD
    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            setLoadingSession(false);
        };
        checkUser();
    }, [supabase.auth]);

    const openAuth = (mode: "login" | "register") => {
        setAuthMode(mode);
        setIsAuthOpen(true);
    };

    const handleCheckEligibility = async () => {
        if (!domainInput || domainInput.length < 3) return;
        setCheckStatus("checking");
        setFeedbackMsg("");
        const result = await checkDomainStatus(domainInput);

        if (result.error) {
            setCheckStatus("idle");
            alert(result.error);
            return;
        }

        if (result.status === "claimed") {
            setCheckStatus("claimed");
            setFeedbackMsg(`This domain is already managed by ${result.businessName}.`);
        } else {
            setCheckStatus("available");
            setFeedbackMsg("Great news! This business profile is unclaimed.");
        }
    };

    // Prevent flash of content
    if (loadingSession) return null;

    return (
        <main className={`${afacad.className} min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-200 flex flex-col`}>

            {/* Pass user to header to handle UI changes */}
            <BusinessHeader activeTab={activeTab} onTabChange={setActiveTab} user={user} />

            {/* Glow Effect */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/10 blur-[120px] rounded-full -z-10" />

            {/* --- CONDITIONAL RENDERING START --- */}

            {user ? (
                // VIEW 1: DASHBOARD (Logged In)
                <BusinessDashboard />
            ) : (
                // VIEW 2: LANDING PAGE (Guest)
                // !!! IMPORTANT: The Fragment (<>) below wraps the two sibling sections
                <>
                    {/* 1. HERO SECTION */}
                    <div className="pt-48 pb-20 max-w-7xl mx-auto px-6 sm:px-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

                            {/* LEFT: Business Value Prop */}
                            <div className="flex flex-col items-start text-left">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold mb-6 uppercase tracking-widest">
                                    For Startup to Enterprise
                                </div>

                                <h1 className="text-3xl md:text-4xl lg:text-5xl font-normal tracking-tight leading-[1.1] mb-8">
                                    Trust is your currency<br />
                                    <span className="text-indigo-600 font-bold">Stop letting bots devalue it.</span>
                                </h1>

                                <p className="max-w-xl text-slate-600 text-xl md:text-2xl leading-relaxed mb-10">
                                    Legacy platforms let anyone destroy your hard work. <i>ValidHub requires proof</i>.
                                    <span className="block mt-3 font-medium leading-loose">
                                        <span className="decoration-emerald-300 underline decoration-4 underline-offset-4 mr-2">Real Verification.</span>
                                        <span className="decoration-red-300 underline decoration-4 underline-offset-4 mr-2">Sybil Resistance.</span>
                                        <span className="decoration-blue-300 underline decoration-4 underline-offset-4">Zero Fake Reviews.</span>
                                    </span>
                                </p>

                                <div className="flex gap-4">
                                    <button
                                        onClick={() => openAuth('register')}
                                        className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 transition-all active:scale-95 text-lg"
                                    >
                                        Start Free Now
                                    </button>
                                    <button className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 font-bold rounded-xl transition-all text-lg">
                                        View Pricing
                                    </button>
                                </div>

                                {/* NEW: No Credit Card Tag */}
                                <p className="mt-3 text-sm font-semibold text-slate-500 flex items-center gap-1.5 ml-2">
                                    <svg className="w-3.5 h-3.5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    No credit card required
                                </p>

                            </div>

                            {/* RIGHT: "Claim Profile" Card */}
                            <div className="flex justify-center lg:justify-end w-full">
                                <div className="w-full max-w-md bg-white border border-slate-200 p-8 rounded-2xl shadow-xl relative overflow-hidden transition-all duration-300">

                                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-violet-500"></div>

                                    <h3 className="text-xl font-bold text-slate-900 mb-2">
                                        Is your business listed?
                                    </h3>
                                    <p className="text-sm text-slate-500 mb-6">
                                        Check your current reputation score or claim your verified page.
                                    </p>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Business domain</label>
                                            <input
                                                type="text"
                                                value={domainInput}
                                                onChange={(e) => {
                                                    setDomainInput(e.target.value);
                                                    if (checkStatus !== 'idle') setCheckStatus('idle');
                                                }}
                                                onKeyDown={(e) => e.key === "Enter" && handleCheckEligibility()}
                                                placeholder="e.g. business.com"
                                                className="w-full mt-1 bg-slate-50 border border-slate-300 text-slate-900 px-4 py-3 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                            />
                                        </div>

                                        {checkStatus === 'claimed' && (
                                            <div className="p-3 bg-red-50 border border-red-100 rounded-lg animate-in fade-in slide-in-from-top-1">
                                                <div className="flex gap-2">
                                                    <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                    <div>
                                                        <p className="text-sm font-bold text-red-700">Profile Claimed</p>
                                                        <p className="text-xs text-red-600 mt-0.5">{feedbackMsg}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {checkStatus === 'available' && (
                                            <div className="p-3 bg-green-50 border border-green-100 rounded-lg animate-in fade-in slide-in-from-top-1">
                                                <div className="flex gap-2 items-start">
                                                    <svg className="w-5 h-5 text-green-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                    <div className="w-full">
                                                        <p className="text-sm font-bold text-green-700">Profile Unclaimed</p>
                                                        <p className="text-xs text-green-600 mt-0.5 mb-2">{feedbackMsg}</p>
                                                        <button
                                                            onClick={() => openAuth('register')}
                                                            className="w-full py-2 bg-green-600 hover:bg-green-500 text-white text-xs font-bold rounded shadow-sm transition-colors"
                                                        >
                                                            Claim Now
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {checkStatus !== 'available' && (
                                            <button
                                                onClick={handleCheckEligibility}
                                                disabled={checkStatus === 'checking' || !domainInput}
                                                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-lg font-bold shadow-md transition-all active:scale-95 mt-2 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                {checkStatus === 'checking' ? (
                                                    <>
                                                        <span className="animate-spin h-4 w-4 border-2 border-white/20 border-t-white rounded-full"></span>
                                                        Checking...
                                                    </>
                                                ) : (
                                                    "Check Eligibility"
                                                )}
                                            </button>
                                        )}
                                    </div>

                                    <div className="mt-6 pt-6 border-t border-slate-100 flex items-center gap-3">
                                        <div className="flex -space-x-2">
                                            <div className="w-8 h-8 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-indigo-600">A</div>
                                            <div className="w-8 h-8 rounded-full bg-violet-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-violet-600">B</div>
                                        </div>
                                        <span className="text-xs text-slate-400">Join 400+ verified businesses</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 2. WHY PARTNER SECTION */}
                    <div id="company" className="w-full bg-white border-t border-slate-100 py-20 flex-grow">
                        <div className="max-w-7xl mx-auto px-6 sm:px-8">

                            <div className="text-center max-w-2xl mx-auto mb-16">
                                <h3 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight leading-tight animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
                                    Turn Verified Reviews Into
                                    <span className="text-indigo-600 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600"> Revenue.</span>
                                </h3>
                                <p className="text-lg text-slate-600">
                                    Review bombing ends today. Only verified customers get a voice on your profile. Turn your genuine customer love into an unshakeable marketing asset.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
                                {/* Feature 1: Automated Defense */}
                                <div className="flex flex-col items-start">
                                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6">
                                        <ShieldCheck className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-3">Automated Defense</h3>
                                    <p className="text-slate-600 leading-relaxed">
                                        Our Zero-Knowledge architecture blocks review bombing and Sybil attacks instantly. Only customers with verified cryptographic proof of purchase can rate you, ensuring 100% authentic feedback.
                                    </p>
                                </div>

                                {/* Feature 2: High-Conversion Trust */}
                                <div className="flex flex-col items-start">
                                    <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 mb-6">
                                        <TrendingUp className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-3">High-Conversion Trust</h3>
                                    <p className="text-slate-600 leading-relaxed">
                                        Shoppers spend significantly more when they trust the source. Verified Reviews on ValidHub are mathematically proven to be real, signaling unquestionable authenticity to your visitors.
                                    </p>
                                </div>

                                {/* Feature 3: Fair Play Forever */}
                                <div className="flex flex-col items-start">
                                    <div className="w-12 h-12 bg-violet-50 rounded-xl flex items-center justify-center text-violet-600 mb-6">
                                        <Scale className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-3">Fair Play Forever</h3>
                                    <p className="text-slate-600 leading-relaxed">
                                        We reject "pay-to-remove" schemes. There are no hidden algorithms favoring big advertisers, just a level playing field where your product quality speaks for itself, not your marketing budget.
                                    </p>
                                </div>

                                {/* Feature 4: Immutable History */}
                                <div className="flex flex-col items-start">
                                    <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 mb-6">
                                        <History className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-3">Immutable History</h3>
                                    <p className="text-slate-600 leading-relaxed">
                                        Build a reputation that lasts. Your track record is secured on the blockchain, creating a permanent, tamper-proof legacy of excellence that no competitor can dispute or delete.
                                    </p>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* 3. COMPARISON SECTION (Added Here) */}
                    <div className="border-t border-slate-100">
                        <MiniComparison />
                    </div>

                    {/* 4. PRICING */}
                    <div className="border-t border-slate-100">
                        <Pricing />
                    </div>

                    {/* 2. Add Footer Here */}
                    <Footer />

                </>
            )}
            {/* --- CONDITIONAL RENDERING END --- */}
            <AuthModal
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
                initialMode={authMode}
                isBusiness={true}
            />
        </main>
    );
}