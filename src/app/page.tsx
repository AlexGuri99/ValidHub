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
    <main className={`${afacad.className} min-h-screen bg-black text-white selection:bg-blue-500/30`}>
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-600/10 blur-[150px] rounded-full -z-10" />

      <div className="pt-48 pb-20 max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* LEFT: Content Area */}
          <div className="flex flex-col items-start text-left">
            
            {/* 1. TEXT SIZE FIX: Increased to text-6xl (mobile) and text-8xl (desktop) */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-normal tracking-tight leading-[1.1] mb-8">
  The World's First<br />
  <span className="text-blue-600">Immutable </span>
  Review Platform.
</h1>

            {/* Sub-headline */}
            <p className="max-w-xl text-gray-400 text-xl md:text-2xl leading-relaxed mb-10">
              Stop legacy platforms from manipulating your reputation. No bias. No Pay-to-Remove. Just honesty.
            </p>
          </div>

          {/* RIGHT: Search Bar Area */}
          <div className="flex justify-center lg:justify-end w-full">
            <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-2xl relative overflow-hidden">
                
                {/* Subtle internal glow for the card */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-blue-500/20 blur-[50px] -z-10"></div>

                <label className="block text-lg font-semibold text-white mb-2">
                    Search for a company
                </label>
                <p className="text-sm text-gray-400 mb-6">
                    Search for a business or write a verified review.
                </p>

                {/* The Search Input & Button */}
                <div className="relative group">
                    <input 
                        type="text" 
                        placeholder="Enter company..." 
                        className="w-full bg-black/50 border border-white/20 text-white px-5 py-4 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-600"
                    />
                    <button className="absolute right-2 top-2 bottom-2 bg-blue-600 hover:bg-blue-500 text-white px-6 rounded-lg font-bold shadow-lg shadow-blue-600/20 transition-all active:scale-95">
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