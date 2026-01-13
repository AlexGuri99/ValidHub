"use client";

import { useState } from "react";
import BusinessHeader from "@/components/BusinessHeader";
import AuthModal from "@/components/AuthModal";
import { Afacad_Flux } from "next/font/google";

const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export default function BusinessHome() {
  const [activeTab, setActiveTab] = useState("Features");
  
  // Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");

  const openAuth = (mode: "login" | "register") => {
      setAuthMode(mode);
      setIsAuthOpen(true);
  };

  return (
    // BG: slate-50 (Light) | Selection: indigo-200
    <main className={`${afacad.className} min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-200`}>
      
      <BusinessHeader activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Glow: Indigo/Purple for Business distinction */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-500/10 blur-[120px] rounded-full -z-10" />

      <div className="pt-48 pb-20 max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* LEFT: Business Value Prop */}
          <div className="flex flex-col items-start text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold mb-6 uppercase tracking-widest">
              For SMB to Enterprise
            </div>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-normal tracking-tight leading-[1.1] mb-8">
              Turn Verified Reviews<br />
              <span className="text-indigo-600 font-bold">Into Revenue.</span>
            </h1>

            <p className="max-w-xl text-slate-600 text-xl md:text-2xl leading-relaxed mb-10">
              Stop unfair reputation attacks.
              <span className="block mt-3 font-medium leading-loose">
                 {/* Enterprise benefits */}
                <span className="decoration-indigo-500 underline decoration-4 underline-offset-4 mr-3">Automated Verification.</span>
                <span className="decoration-indigo-500 underline decoration-4 underline-offset-4 mr-3">Sybil Resistance.</span>
                <span className="decoration-slate-400 underline decoration-4 underline-offset-4">Zero Fake Reviews.</span>
              </span>
            </p>
            
            <div className="flex gap-4">
                <button 
                    onClick={() => openAuth('register')}
                    className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/20 transition-all active:scale-95 text-lg"
                >
                    Start Free Trial
                </button>
                <button className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 font-bold rounded-xl transition-all text-lg">
                    View Pricing
                </button>
            </div>
          </div>

          {/* RIGHT: "Claim Profile" Card (Different from Consumer Search) */}
          <div className="flex justify-center lg:justify-end w-full">
            <div className="w-full max-w-md bg-white border border-slate-200 p-8 rounded-2xl shadow-xl relative overflow-hidden">
              
              {/* Decorative Header inside card */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-violet-500"></div>

              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Is your business listed?
              </h3>
              <p className="text-sm text-slate-500 mb-6">
                Check your current blockchain reputation score or claim your verified handle.
              </p>

              <div className="space-y-4">
                <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Business Name</label>
                    <input
                    type="text"
                    placeholder="e.g. Acme Corp"
                    className="w-full mt-1 bg-slate-50 border border-slate-300 text-slate-900 px-4 py-3 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Work Email</label>
                    <input
                    type="email"
                    placeholder="you@company.com"
                    className="w-full mt-1 bg-slate-50 border border-slate-300 text-slate-900 px-4 py-3 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                </div>
                
                <button 
                    onClick={() => openAuth('register')}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-lg font-bold shadow-md transition-all active:scale-95 mt-2"
                >
                  Check Eligibility
                </button>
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

      {/* Auth Modal for "Start Free Trial" & "Check Eligibility" */}
      <AuthModal 
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode={authMode}
        isBusiness={true}
      />
    </main>
  );
}