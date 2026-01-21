"use client";

import { useState } from "react";
import BusinessHeader from "@/components/BusinessHeader"; 
import Pricing from "@/components/Pricing"; 
import Footer from "@/components/Footer"; 

export default function BusinessPricingPage() {
  // State to manage the active tab in the header
  const [activeTab, setActiveTab] = useState("Pricing");

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-900 selection:bg-indigo-100">
      
      {/* 1. Header (Fixed Top) */}
      {/* We pass user={null} for now. Later you can pass the real Supabase user here. */}
      <BusinessHeader 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        user={null} 
      />

      {/* 2. Main Content */}
      {/* pt-28 adds padding to the top so the fixed header doesn't cover the content */}
      <main className="flex-grow pt-24">

        {/* Pricing Component */}
        <Pricing />
      </main>

      {/* 3. Footer */}
      <Footer />
    </div>
  );
}