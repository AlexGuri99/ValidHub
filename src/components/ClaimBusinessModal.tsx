"use client";

import { useState, useEffect } from "react";
import { createBusiness } from "@/app/business/actions";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ClaimBusinessModal({ isOpen, onClose }: Props) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [domain, setDomain] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState("");
  const [stripeId, setStripeId] = useState("");
  const [paypalEmail, setPaypalEmail] = useState("");
  const [dkimSelector, setDkimSelector] = useState("");

  // Auto-fill Name from Domain
  useEffect(() => {
    if (domain.length > 3 && !name) {
      try {
        const hostname = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('.')[0];
        setName(hostname.charAt(0).toUpperCase() + hostname.slice(1));
      } catch (e) {}
    }
  }, [domain]);

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("domain", domain);
    formData.append("name", name);
    formData.append("description", description);
    formData.append("logo", logo);
    formData.append("stripe_merchant_id", stripeId);
    formData.append("paypal_merchant_email", paypalEmail);
    formData.append("dkim_selector", dkimSelector);

    const res = await createBusiness(formData);

    if (res.error) {
      setError(res.error);
      setIsLoading(false);
    } else {
      setIsLoading(false);
      window.location.reload();
    }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />

      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-8 overflow-hidden animate-in fade-in zoom-in-95">
        
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Claim Business Profile</h2>
        <p className="text-sm text-slate-500 mb-6">Step {step} of 2</p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm font-bold rounded-lg border border-red-100">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Business Domain</label>
              <input 
                value={domain} 
                onChange={(e) => setDomain(e.target.value)} 
                placeholder="https://example.com"
                className="w-full bg-slate-50 border border-slate-300 px-4 py-3 rounded-xl focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Business Name</label>
              <input 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="w-full bg-slate-50 border border-slate-300 px-4 py-3 rounded-xl focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
              <textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                className="w-full h-24 bg-slate-50 border border-slate-300 px-4 py-3 rounded-xl focus:border-indigo-500 focus:outline-none resize-none"
              />
            </div>
            <button 
              onClick={() => setStep(2)}
              disabled={!domain || !name}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all disabled:opacity-50"
            >
              Next: Payment Details
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 text-sm text-blue-800">
              <strong>Why do we need this?</strong> We verify transactions against these IDs to generate Gold-tier reviews.
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Stripe Merchant ID (Optional)</label>
              <input 
                value={stripeId} 
                onChange={(e) => setStripeId(e.target.value)} 
                placeholder="acct_..."
                className="w-full bg-slate-50 border border-slate-300 px-4 py-3 rounded-xl focus:border-indigo-500 focus:outline-none"
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">DKIM Selector (Advanced)</label>
              <input 
                value={dkimSelector} 
                onChange={(e) => setDkimSelector(e.target.value)} 
                placeholder="e.g. s1, google, k1"
                className="w-full bg-slate-50 border border-slate-300 px-4 py-3 rounded-xl focus:border-indigo-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-400 mt-1">Found in your email headers (s=...). Required for ZK Email.</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setStep(1)}
                className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50"
              >
                Back
              </button>
              <button 
                onClick={handleSubmit}
                disabled={isLoading}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-50"
              >
                {isLoading ? "Claiming..." : "Finish Setup"}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}