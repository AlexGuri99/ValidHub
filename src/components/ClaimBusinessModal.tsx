"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Loader2, X } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onClaimSuccess: () => void;
}

export default function ClaimBusinessModal({ isOpen, onClose, onClaimSuccess }: Props) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [domain, setDomain] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState("");
  const [stripeId, setStripeId] = useState("");
  const [dkimSelector, setDkimSelector] = useState("");
  const supabase = createClient();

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

    try {
      // 1. Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("You must be logged in.");

      // 2. Create the Business
      const { data: businessData, error: businessError } = await supabase
        .from('businesses')
        .insert({
          name: name,
          domain: domain,
          description: description, // New field
          stripe_merchant_id: stripeId || null, // New field
          dkim_selector: dkimSelector || null, // New field
          plan_tier: 'free'
        })
        .select()
        .single();

      if (businessError) throw businessError;

      // 3. Link User as Admin
      const { error: adminError } = await supabase
        .from('business_admins')
        .insert({
          business_id: businessData.id,
          profile_id: user.id
        });

      if (adminError) throw adminError;

      // 4. Success
      onClaimSuccess(); // Triggers dashboard refresh
      onClose();

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to create business.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />

      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-8 overflow-hidden animate-in fade-in zoom-in-95">
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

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
              <p className="text-[12px] text-slate-400 mt-1">Found in your email headers (s=...), required for ZK Email.</p>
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
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {isLoading ? "Claiming..." : "Finish Setup"}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}