"use client";

import { useState } from "react";
import { verifyDomainOwnership } from "@/app/actions/verifyDomain";
import { Loader2, RefreshCw, Copy, AlertTriangle, Globe, Code } from "lucide-react";

interface Props {
  businessId: string;
  businessName: string;
  verificationToken: string;
}

export default function PendingVerification({ businessId, businessName, verificationToken }: Props) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState("");

  const handleVerifyCheck = async () => {
    setIsVerifying(true);
    setVerifyMessage("");

    // Try verifying DNS first (most likely), then Meta
    const dnsRes = await verifyDomainOwnership(businessId, 'dns');
    if (dnsRes.success) {
        window.location.reload();
        return;
    }

    // If DNS fail, try Meta
    const metaRes = await verifyDomainOwnership(businessId, 'meta');
    if (metaRes.success) {
        window.location.reload();
        return;
    }

    // If both fail
    setVerifyMessage(dnsRes.error || "Verification failed. Records not found.");
    setIsVerifying(false);
  };

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center animate-in fade-in zoom-in-95 max-w-3xl mx-auto mt-8">
        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 text-amber-600 shadow-sm">
            <Loader2 className="w-8 h-8 animate-spin" />
        </div>
        
        <h3 className="text-2xl font-bold text-slate-900 mb-2">Verification Pending</h3>
        <p className="text-slate-600 max-w-lg mx-auto mb-8 leading-relaxed">
            Your business <strong>{businessName}</strong> is currently hidden to prevent identity theft. 
            Please complete one of the verification methods below to activate your profile.
        </p>

        {/* Instructions Box */}
        <div className="bg-white border border-amber-100 rounded-xl overflow-hidden shadow-sm text-left mb-8">
            <div className="bg-amber-50/50 px-6 py-4 border-b border-amber-100 flex justify-between items-center">
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">Your Unique Token</span>
                <div className="flex items-center gap-2 bg-white border border-amber-200 rounded-lg px-3 py-1.5 shadow-sm">
                    <code className="text-sm font-mono text-slate-700">{verificationToken}</code>
                    <button 
                        onClick={() => navigator.clipboard.writeText(verificationToken)}
                        className="text-amber-600 hover:text-amber-700 transition-colors"
                        title="Copy Token"
                    >
                        <Copy className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
                {/* Method 1: DNS */}
                <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-2 bg-slate-100 rounded-lg"><Globe className="w-4 h-4 text-slate-600"/></div>
                        <h4 className="font-bold text-slate-900 text-sm">Option A: DNS TXT Record</h4>
                    </div>
                    <div className="text-xs text-slate-500 space-y-2">
                        <div className="flex justify-between">
                            <span>Type:</span> <span className="font-mono text-slate-700"><code>TXT</code></span>
                        </div>
                        <div className="flex justify-between">
                            <span>Host:</span> <span className="font-mono text-slate-700"><code>@</code></span>
                        </div>
                        <div>
                            <span className="block mb-1">Value:</span>
                            <div className="bg-slate-50 border border-slate-200 p-2 rounded font-mono break-all">
                                validhub-site-verification={verificationToken}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Method 2: Meta Tag */}
                <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-2 bg-slate-100 rounded-lg"><Code className="w-4 h-4 text-slate-600"/></div>
                        <h4 className="font-bold text-slate-900 text-sm">Option B: HTML Meta Tag</h4>
                    </div>
                    <div className="text-xs text-slate-500 space-y-2">
                        <p>Paste this inside your website's <code>&lt;head&gt;</code> tag:</p>
                        <div className="bg-slate-50 border border-slate-200 p-2 rounded font-mono break-all">
                            &lt;meta name="validhub-verify" content="{verificationToken}" /&gt;
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="flex flex-col items-center gap-4">
            <button 
                onClick={handleVerifyCheck}
                disabled={isVerifying}
                className="px-8 py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-lg shadow-amber-500/20 transition-all active:scale-95 flex items-center gap-2 min-w-[240px] justify-center"
            >
                {isVerifying ? <Loader2 className="w-5 h-5 animate-spin"/> : <RefreshCw className="w-5 h-5" />}
                {isVerifying ? "Checking Records..." : "Check Verification Status"}
            </button>
            
            {verifyMessage && (
                <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg border border-red-100 animate-in fade-in slide-in-from-bottom-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm font-bold">{verifyMessage}</span>
                </div>
            )}
            
            <p className="text-xs text-black-400">
                DNS changes can take up to 24 hours to propagate, but usually happen in minutes.
            </p>
            <p className="text-sm text-black-400">
                If verification takes <b>longer than 24 hours</b>, please email contact@validhub.net for assistance.
            </p>
        </div>
    </div>
  );
}