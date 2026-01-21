"use client";

import { useState } from "react";
import BusinessHeader from "@/components/BusinessHeader";
import Pricing from "@/components/Pricing";
import Footer from "@/components/Footer";
import { Info } from "lucide-react"; // Import icon for the bubble

export default function BusinessPricingPage() {
  const [activeTab, setActiveTab] = useState("Pricing");

  return (
    <>
      {/* ⚡️ HOTFIX: Manually defining .text-normal since we can't edit the header component. */}
      <style jsx global>{`
        .text-normal {
          font-size: 0.875rem; /* 14px */
          line-height: 1.25rem;
        }
      `}</style>

      <div className="min-h-screen bg-white flex flex-col font-sans text-slate-900 selection:bg-indigo-100">
        
        {/* 1. Header (Fixed Top) */}
        <BusinessHeader
          activeTab={activeTab}
          onTabChange={setActiveTab}
          user={null}
        />

        {/* 2. Main Content */}
        <main className="flex-grow pt-24 pb-12">
          
          {/* Pricing Component */}
          <Pricing />

          {/* Cancellation Policy Warning Bubble */}
          <div className="max-w-4xl mx-auto px-6 mt-2">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col md:flex-row items-center md:items-start gap-4 text-center md:text-left">
              <div className="bg-amber-100 p-2 rounded-full shrink-0">
                <Info className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h4 className="font-bold text-amber-900">Cancellation Policy</h4>
                <p className="text-sm md:text-base text-amber-800/80">
                  You may cancel at any time. If you cancel your annual subscription before your it ends, 
                  you are eligible for a refund equal to <span className="font-semibold text-amber-900">50% of your remaining subscription period. </span> 
                  (e.g., if you have $60 of unused time remaining, you will be refunded $30).
                </p>
              </div>
            </div>
          </div>

        </main>

        {/* 3. Footer */}
        <Footer />
      </div>
    </>
  );
}