"use client";

import { useState } from "react";
import BusinessHeader from "@/components/BusinessHeader";
import Pricing from "@/components/Pricing";
import Footer from "@/components/Footer";
import { Info } from "lucide-react";

// 👇 Accept the data as props
export default function PricingUI({ businessId, userEmail }: { businessId?: string, userEmail?: string }) {
  const [activeTab, setActiveTab] = useState("Pricing");

  return (
    <>
      <style jsx global>{`
        .text-normal {
          font-size: 1rem; /* Was 0.875rem (14px), increased to 16px */
          line-height: 1.5rem;
          font-weight: 500; /* Optional: makes it slightly bolder like the image */
        }
      `}</style>

      <div className="min-h-screen bg-white flex flex-col text-slate-900 selection:bg-indigo-100">
        
        <BusinessHeader
          activeTab={activeTab}
          onTabChange={setActiveTab}
          user={null}
        />

        <main className="flex-grow pt-24 pb-12">
          
          {/* 👇 Pass the props down to the Pricing component */}
          <Pricing businessId={businessId} userEmail={userEmail} />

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

        <Footer />
      </div>
    </>
  );
}