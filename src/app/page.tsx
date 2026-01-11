"use client";

import { useState } from "react";
import Header from "@/components/Header";
import { Afacad_Flux } from "next/font/google";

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

          {/* RIGHT: Search Card (Light Theme) */}
          <div className="flex justify-center lg:justify-end w-full">
            <div className="w-full max-w-md bg-white border border-slate-300 p-6 rounded-2xl shadow-xl relative overflow-hidden">
              
              <label className="block text-lg font-semibold text-slate-900 mb-2">
                Search for a company
              </label>
              <p className="text-sm text-slate-500 mb-6">
                Search for a business or write a verified review.
              </p>

              <div className="relative group">
                <input
                  type="text"
                  placeholder="Enter company..."
                  className="w-full bg-slate-50 border border-slate-300 text-slate-900 px-5 py-4 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-400"
                />
                <button className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-500 text-white px-6 rounded-lg font-bold shadow-md shadow-blue-600/10 transition-all active:scale-95">
                  Search
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}