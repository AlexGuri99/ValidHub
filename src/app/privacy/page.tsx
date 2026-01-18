"use client";

import { Lock, Eye, Server, Shield, FileText, Globe } from "lucide-react";
import Navbar from "@/components/Header";
import Footer from "@/components/Footer";
import { Afacad_Flux } from "next/font/google";

const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export default function PrivacyPolicy() {
  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col ${afacad.className}`}>
      
      {/* 1. NAVBAR */}
      <Navbar />

      <main className="flex-1 pt-32 pb-24">
        <div className="max-w-4xl mx-auto px-6">
          
          {/* Page Header */}
          <div className="text-center mb-12 animate-in fade-in slide-in-from-top-14 duration-700">
            <h1 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4">Privacy Policy</h1>
            <p className="text-slate-500"><u>Last Updated:</u> January 2026</p>
            <p className="text-sm text-slate-400 mt-4 max-w-2xl mx-auto">
              At ValidHub, we believe privacy is a fundamental right, not a toggle setting. 
              Our architecture is designed to verify truth without exposing secrets.
            </p>
          </div>

          {/* Content Container */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden min-h-[600px] p-8 md:p-12 space-y-10">
            
            {/* The "Zero-Knowledge" Highlight */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6">
              <h3 className="font-bold text-emerald-900 mb-2 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                The "Zero-Knowledge" Architecture
              </h3>
              <p className="text-emerald-800/80 text-sm leading-relaxed">
                Unlike traditional legacy platforms, ValidHub does <strong>NOT</strong> store your receipt files on our servers. 
                Our verification process happens client-side (in your browser) or via ephemeral processing where the file is 
                discarded immediately after generating a cryptographic "proof." We know that <strong>you</strong> bought an item, 
                but we do not know <strong>what</strong> else was on your receipt.
              </p>
            </div>

            <Section title="1. Information We Collect" icon={<FileText className="w-5 h-5 text-slate-400" />}>
              <p className="mb-4">We collect minimal data necessary to operate our service:</p>
              <ul className="list-disc pl-5 space-y-2 mt-2">
                <li><strong>Account Information:</strong> Email address when you register.</li>
                <li><strong>Business Verification Proofs:</strong> We store a cryptographic hash (a mathematical "fingerprint") that proves a receipt from a specific domain (e.g., <code>stripe.com</code>) was sent to your email. We do <strong>not</strong> store the original email body or headers.</li>
                <li><strong>Review Content:</strong> The text, star rating, and public metadata you choose to publish.</li>
                <li><strong>Usage Data:</strong> Anonymized logs of how you interact with our website to improve performance.</li>
              </ul>
            </Section>

            <Section title="2. Buyer Intent Data (For Businesses)" icon={<Globe className="w-5 h-5 text-slate-400" />}>
              <p>
                If you visit a business profile on ValidHub, we may process your IP address to identify the <strong>organization</strong> you typically represent (Reverse DNS).
              </p>
              <p className="mt-2 text-sm bg-slate-50 p-3 rounded-lg border border-slate-100">
                <strong>Example:</strong> If you browse from a "Microsoft" corporate network, the business owner may see 
                that "Someone from Microsoft viewed your profile." We do <strong>not</strong> identify you personally 
                (e.g., "John Smith from Microsoft") unless you explicitly log in and interact.
              </p>
            </Section>

            <Section title="3. How We Use Your Data" icon={<Server className="w-5 h-5 text-slate-400" />}>
              <ul className="list-disc pl-5 space-y-2">
                <li>To display your Verified Reviews on our platform and partner widgets.</li>
                <li>To detect and prevent fraud (e.g., preventing the same receipt from being used twice).</li>
                <li>To send transactional emails (e.g., "Your review is live"). We do not send marketing spam without consent.</li>
              </ul>
            </Section>

            <Section title="4. Data Sharing & Third Parties" icon={<Eye className="w-5 h-5 text-slate-400" />}>
              <p>
                <strong>We do not sell your personal data.</strong> Period.
              </p>
              <p className="mt-2">
                We only share data in the following strict circumstances:
              </p>
              <ul className="list-disc pl-5 space-y-2 mt-2">
                <li><strong>Service Providers:</strong> We use trusted infrastructure partners (e.g., Supabase for database, Vercel for hosting) who adhere to strict security standards.</li>
                <li><strong>Legal Requirements:</strong> If compelled by a court order or valid subpoena.</li>
              </ul>
            </Section>

            <Section title="5. Your Rights (GDPR & CCPA)" icon={<Lock className="w-5 h-5 text-slate-400" />}>
              <p>You have full control over your digital footprint. You have the right to:</p>
              <ul className="list-disc pl-5 space-y-2 mt-2">
                <li><strong>Access:</strong> Request a copy of all data we hold about you.</li>
                <li><strong>Rectify:</strong> Correct inaccurate information on your profile.</li>
                <li><strong>Delete ("Right to be Forgotten"):</strong> Permanently delete your account and all associated reviews. Note: This action is irreversible and cryptographic proofs cannot be recovered.</li>
              </ul>
            </Section>

            <Section title="6. Cookies & Tracking" icon={<Eye className="w-5 h-5 text-slate-400" />}>
              <p>
                We use essential cookies to keep you logged in. We use privacy-preserving analytics 
                (which do not track you across other sites) to understand how ValidHub is used.
              </p>
            </Section>

          </div>

          {/* Contact Footer */}
          <div className="mt-12 text-center text-slate-400 text-sm">
            <p>Privacy concerns?</p>
            <a href="mailto:contact@validhub.com" className="text-indigo-600 font-bold hover:underline">contact@validhub.com</a>
          </div>

        </div>
      </main>

      {/* 2. FOOTER */}
      <Footer />
    </div>
  );
}

// Helper Component for consistency
function Section({ title, children, icon }: { title: string; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="border-b border-slate-100 pb-8 last:border-0 last:pb-0 text-slate-600 leading-relaxed">
      <h4 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
        {icon}
        {title}
      </h4>
      <div className="text-sm md:text-base">
        {children}
      </div>
    </div>
  );
}