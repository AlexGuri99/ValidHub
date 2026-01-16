"use client";

import { useState } from "react";
import Header from "@/components/Header";
import { Afacad_Flux } from "next/font/google";
import CompanySearch from "@/components/CompanySearch";
import { ShieldCheck, Eye, Lock } from "lucide-react";

const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export default function Home() {
  const [activeTab, setActiveTab] = useState("Review");

  return (
    // BG: slate-50 (Clean Light) | Text: slate-900 | Selection: blue-200
    <main className={`${afacad.className} min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-200`}>

      {/* The Dark Navbar */}
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Blue Glow - adjusted to be visible on white */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-400/10 blur-[120px] rounded-full -z-10" />

      <div className="pt-48 pb-20 max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* LEFT: Content Area */}
          <div className="flex flex-col items-start text-left">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-normal tracking-tight leading-[1.1] mb-8">
              The World's First<br />
              <span className="text-blue-600 font-bold">Immutable </span>
              Review Platform.
            </h1>

            <p className="max-w-xl text-slate-600 text-xl md:text-2xl leading-relaxed mb-10">
              Tired of fake 5-star bots? So are we. Welcome to the era of <i>Verified Reputations</i>.
              <span className="block font-medium leading-loose">
                {/* No bias: Green Underline */}
                <span className="decoration-emerald-300 underline decoration-4 underline-offset-4 mr-2">No bias.</span>
                {/* No Pay-to-Remove: Red Underline */}
                <span className="decoration-red-300 underline decoration-4 underline-offset-4 mr-2">No Pay-to-Remove.</span>
                {/* Just honesty: Blue Underline */}
                <span className="decoration-blue-300 underline decoration-4 underline-offset-4">Just honesty.</span>
              </span>
            </p>
          </div>

          {/* RIGHT: Search Card*/}
          <div className="flex justify-center lg:justify-end w-full">
            {/* 1. Main Wrapper */}
            <div className="w-full max-w-md relative">
                {/* 2. Background Card Layer*/}
                <div className="absolute inset-0 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-0">
                    {/* Decorative Top Line (ValidHub Blue) */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-cyan-500"></div>
                    
                    {/* Internal Glow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-blue-500/10 blur-[50px]"></div>
                </div>
                {/* 3. Content Layer*/}
                <div className="relative z-10 p-8">
                    <label className="block text-lg font-semibold text-slate-900 mb-2">
                        Search for a company
                    </label>
                    <p className="text-sm text-slate-500 mb-6">
                        Search for a business or write a verified review.
                    </p>
                    <CompanySearch />
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- NEW SECTION: WHY VALIDHUB? --- */}
      <div className="w-full bg-white border-t border-slate-100 py-20">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
            
            <div className="text-center max-w-2xl mx-auto mb-16">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Truth can't be deleted.</h2>
                <p className="text-lg text-slate-600">
                    We use blockchain to ensure no brand, billionaire, or bot can ever silence your experience.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {/* Feature 1 */}
                <div className="flex flex-col items-start">
                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Censorship Resistant</h3>
                    <p className="text-slate-600 leading-relaxed">
                        If you wrote it, it stays. Legacy platforms let brands pay to hide negative feedback. ValidHub is immutable, your voice is etched in code, not controlled by a moderator.
                    </p>
                </div>

                {/* Feature 2 */}
                <div className="flex flex-col items-start">
                    <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 mb-6">
                        <Lock className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Zero-Knowledge Privacy</h3>
                    <p className="text-slate-600 leading-relaxed">
                        Prove you bought it without revealing who you are. We verify your receipt using Zero-Knowledge Proofs, so you can speak freely without fear of retaliation.
                    </p>
                </div>

                {/* Feature 3 */}
                <div className="flex flex-col items-start">
                    <div className="w-12 h-12 bg-violet-50 rounded-xl flex items-center justify-center text-violet-600 mb-6">
                        <Eye className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">Total Transparency</h3>
                    <p className="text-slate-600 leading-relaxed">
                        Stop guessing if a review is real. Every review on ValidHub is backed by mathematical proof of purchase. No bots, no paid shills, just verified human experiences.
                    </p>
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}