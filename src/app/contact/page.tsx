"use client";

import { Mail, MessageSquare, ArrowRight, Copy, Check } from "lucide-react";
import Navbar from "@/components/Header";
import Footer from "@/components/Footer";
import { Afacad_Flux } from "next/font/google";
import { useState } from "react";

const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export default function ContactPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText("contact@validhub.net");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col ${afacad.className}`}>
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center pt-32 pb-24 relative overflow-hidden">
        
        {/* Background Decorative Blob */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 blur-[100px] rounded-full -z-10" />

        <div className="max-w-3xl mx-auto px-6 text-center">
          
          {/* Header */}
          <div className="mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="w-16 h-16 bg-white border border-slate-100 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6">
                <MessageSquare className="w-8 h-8 text-indigo-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Your thoughts matter.
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed max-w-2xl mx-auto">
              Whether you have a question about our technology, feedback on the platform, or just want to say hello, we read every single email.
            </p>
          </div>

          {/* The Email Card */}
          <div className="bg-white p-2 rounded-3xl shadow-xl shadow-indigo-500/10 border border-slate-200 inline-flex flex-col md:flex-row items-center gap-2 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100 max-w-full">
            
            {/* The actual mailto link */}
            <a 
                href="mailto:contact@validhub.net"
                className="flex items-center gap-4 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl transition-all group w-full md:w-auto justify-center"
            >
                <Mail className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
                <span className="font-bold text-lg">contact@validhub.net</span>
                <ArrowRight className="w-5 h-5 opacity-50 group-hover:translate-x-1 transition-transform" />
            </a>

            {/* Copy Button */}
            <button 
                onClick={handleCopy}
                className="flex items-center justify-center gap-2 px-6 py-4 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-2xl transition-colors border border-transparent hover:border-slate-200 w-full md:w-auto"
                title="Copy to clipboard"
            >
                {copied ? (
                    <>
                        <Check className="w-5 h-5 text-emerald-500" />
                        <span className="font-medium text-emerald-600">Copied</span>
                    </>
                ) : (
                    <>
                        <Copy className="w-5 h-5" />
                        <span className="font-medium">Copy</span>
                    </>
                )}
            </button>
          </div>

          <p className="mt-12 text-sm text-slate-400">
            We typically respond within 24 hours during business days.
          </p>

        </div>
      </main>

      <Footer />
    </div>
  );
}