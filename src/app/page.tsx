"use client";

import { useState } from "react";
import Header from "@/components/Header";
import { Afacad_Flux } from "next/font/google";
import CompanySearch from "@/components/CompanySearch";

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
              Stop legacy platforms from manipulating your reputation.
              <span className="block font-medium leading-loose">
                {/* No bias: Green Underline */}
                <span className="decoration-emerald-300 underline decoration-4 underline-offset-4 mr-3">No bias.</span>
                {/* No Pay-to-Remove: Red Underline */}
                <span className="decoration-red-300 underline decoration-4 underline-offset-4 mr-3">No Pay-to-Remove.</span>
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
    </main>
  );
}