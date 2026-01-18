"use client";

import { useState } from "react";
import { Users, Building2, Scale, ShieldCheck, AlertTriangle } from "lucide-react";
import Navbar from "@/components/Header";
import Footer from "@/components/Footer";
import { Afacad_Flux } from "next/font/google";

const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export default function TermsOfService() {
  const [activeTab, setActiveTab] = useState<'consumers' | 'businesses'>('consumers');

  return (
    // FIX: Apply the font class here at the very top level
    <div className={`min-h-screen bg-slate-50 flex flex-col ${afacad.className}`}>
      
      {/* 1. NAVBAR (Now inherits Afacad) */}
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        <div className="max-w-4xl mx-auto px-2">
          
          {/* Page Header */}
          <div className="text-center mb-12 animate-in fade-in slide-in-from-top-14 duration-700">
            <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4">Terms and Conditions</h1>
            <p className="text-slate-500"><u>Last Updated:</u> January 2026</p>
            <div className="mt-4 inline-block px-4 py-2 bg-yellow-50 border border-yellow-100 rounded-full text-sm text-yellow-700 font-medium">
              Note: These terms apply to all users of ValidHub.
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="bg-white p-1 rounded-2xl shadow-sm border border-slate-200 flex mb-8">
            <button
              onClick={() => setActiveTab('consumers')}
              className={`flex-1 py-3 px-6 rounded-xl font-bold text-normal transition-all flex items-center justify-center gap-2 ${
                activeTab === 'consumers'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" />
              For Consumers
            </button>
            <button
              onClick={() => setActiveTab('businesses')}
              className={`flex-1 py-3 px-6 rounded-xl font-bold text-normal transition-all flex items-center justify-center gap-2 ${
                activeTab === 'businesses'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-4 h-4" />
              For Businesses
            </button>
          </div>

          {/* Content Container */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden min-h-[600px]">
            
            {/* CONSUMER TERMS */}
            {activeTab === 'consumers' && (
              <div className="p-8 md:p-12 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 mb-8">
                  <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5" />
                    Our Promise to You
                  </h3>
                  <p className="text-indigo-800/80 text-sm leading-relaxed">
                    ValidHub is built on privacy. When you use our <strong>Verified Review</strong> feature, your receipt is processed locally on your device using Zero-Knowledge technology. We verify <strong>that</strong> you bought the item, but we do not store the receipt file itself.
                  </p>
                </div>

                <Section title="1. Eligibility & Conduct">
                  <p>You agree that you are a human being over the age of 18. By posting a review, you certify that:</p>
                  <ul className="list-disc pl-5 space-y-2 mt-2">
                    <li>Your review is based on a genuine experience with the business.</li>
                    <li>You have not been offered payment or incentives to write this review.</li>
                    <li>You are not a competitor of the business you are reviewing.</li>
                    <li>You are not an employee or family member of the business owners.</li>
                  </ul>
                </Section>

                <Section title="2. Content Guidelines">
                  <p>ValidHub values free speech, but we prohibit content that includes:</p>
                  <ul className="list-disc pl-5 space-y-2 mt-2">
                    <li>Hate speech, harassment, or threats.</li>
                    <li>Private information (doxing) of individuals.</li>
                    <li>Spam, advertising, or promotional links.</li>
                    <li>False statements intended to defame.</li>
                  </ul>
                </Section>

                <Section title="3. Verification & Privacy">
                  <p>
                    To receive a "Verified Buyer" badge, you must provide a valid digital receipt. 
                    ValidHub uses client-side verification. You acknowledge that while we verify the 
                    origin of the receipt, the contents (what you bought) remain private unless you 
                    choose to disclose them in your review text.
                  </p>
                </Section>

                <Section title="4. License to Content">
                  <p>
                    You retain ownership of your text. However, by posting on ValidHub, you grant us a 
                    worldwide, perpetual, non-exclusive license to display, translate, and distribute your review 
                    on our platform and our partners' sites (including the business's own website via our widgets).
                  </p>
                </Section>
              </div>
            )}

            {/* BUSINESS TERMS */}
            {activeTab === 'businesses' && (
              <div className="p-8 md:p-12 space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-8">
                  <h3 className="font-bold text-amber-900 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Zero Tolerance Policy
                  </h3>
                  <p className="text-amber-800/80 text-sm leading-relaxed">
                    ValidHub strictly prohibits <strong>Incentivized Reviews</strong> and <strong>Review Gating</strong>. 
                    Violation of these integrity rules will result in the immediate termination of your account.
                  </p>
                </div>

                <Section title="1. Account Responsibilities">
                  <p>
                    As a business owner, you are responsible for maintaining the security of your account credentials. 
                    You verify that you have the authority to claim and manage the business listing you have registered.
                  </p>
                </Section>

                <Section title="2. Prohibited Activities">
                  <p>To maintain the trust of the ValidHub ecosystem, you agree <strong>NOT</strong> to:</p>
                  <ul className="list-disc pl-5 space-y-2 mt-2">
                    <li>Offer money, discounts, gifts, or refunds in exchange for reviews.</li>
                    <li>Selectively invite only happy customers (Review Gating).</li>
                    <li>Review your own business or your competitors' businesses.</li>
                    <li>Use automated bots or scripts to generate fake reviews.</li>
                  </ul>
                </Section>

                <Section title="3. Payment & Subscription">
                  <p>
                    <strong>Free Plan:</strong> Includes limited features. We reserve the right to modify the limits of the free tier with 30 days notice.<br/><br/>
                    <strong>Paid Plans:</strong> Subscriptions are billed in advance on a monthly or annual basis. You may cancel at any time. If you cancel before your subscription ends, you are eligible for a refund equal to <strong>50% of the pro-rated value</strong> of your remaining subscription period (e.g., if you have $60 of unused time remaining, you will be refunded $30).
                  </p>
                </Section>

                <Section title="4. Data Usage & Privacy">
                  <p>
                    You own your customer data. ValidHub processes data solely to verify transactions and display reviews. 
                    We will not sell your customer lists to third parties. You agree to use the "Buyer Intent Data" 
                    feature responsibly and in compliance with GDPR/CCPA regulations regarding marketing communications.
                  </p>
                </Section>

                <Section title="5. Termination">
                  <p>
                    ValidHub reserves the right to suspend or terminate your account if we detect manipulation of our verification system 
                    (e.g., forging DKIM signatures) or repeated violations of our content guidelines.
                  </p>
                </Section>
              </div>
            )}

          </div>

          {/* Contact Footer */}
          <div className="mt-12 text-center text-slate-400 text-sm">
            <p>Questions about these terms?</p>
            <a href="mailto:contact@validhub.net" className="text-indigo-600 font-bold hover:underline">contact@validhub.net</a>
          </div>

        </div>
      </main>

      {/* 2. FOOTER (Now inherits Afacad) */}
      <Footer />
    </div>
  );
}

// Helper Component
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-slate-100 pb-8 last:border-0 last:pb-0 text-slate-600 leading-relaxed">
      <h4 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
        <Scale className="w-5 h-5 text-slate-300" />
        {title}
      </h4>
      <div className="text-sm md:text-base">
        {children}
      </div>
    </div>
  );
}