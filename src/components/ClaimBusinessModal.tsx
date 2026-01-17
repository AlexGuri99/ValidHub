"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Loader2, X, Globe, CreditCard, Mail, Hash, AtSign } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onClaimSuccess: () => void;
}

export default function ClaimBusinessModal({ isOpen, onClose, onClaimSuccess }: Props) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Business Details
  const [domain, setDomain] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  // Verification Details
  const [activeMethods, setActiveMethods] = useState<string[]>([]); 
  
  // Method Specific Inputs
  const [dkimSelector, setDkimSelector] = useState("");
  const [customIdentifier, setCustomIdentifier] = useState(""); 
  const [senderDomainOverride, setSenderDomainOverride] = useState(""); // NEW: Override Domain
  const [stripeId, setStripeId] = useState("");
  const [paypalEmail, setPaypalEmail] = useState("");

  const supabase = createClient();

  useEffect(() => {
    if (domain.length > 3 && !name) {
      try {
        const hostname = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('.')[0];
        setName(hostname.charAt(0).toUpperCase() + hostname.slice(1));
      } catch (e) {}
    }
  }, [domain]);

  const toggleMethod = (method: string) => {
    if (activeMethods.includes(method)) {
        setActiveMethods(prev => prev.filter(m => m !== method));
    } else {
        setActiveMethods(prev => [...prev, method]);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);

    if (activeMethods.length === 0) {
        setError("Please select at least one verification method.");
        setIsLoading(false);
        return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("You must be logged in.");

      // LOGIC: Determine the Receipt Sender Domain
      // 1. If "Own Domain" is active + Override is provided -> Use Override (e.g. paddle.com)
      // 2. If "Own Domain" is active + No Override -> Use Website Domain (e.g. validhub.com)
      // 3. If "Stripe" is active (and no Own Domain) -> stripe.com
      // 4. If "PayPal" is active (and no Own Domain) -> paypal.com
      
      let primaryReceiptDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
      
      if (activeMethods.includes('domain')) {
          if (senderDomainOverride) primaryReceiptDomain = senderDomainOverride;
      } else if (activeMethods.includes('stripe')) {
          primaryReceiptDomain = "stripe.com";
      } else if (activeMethods.includes('paypal')) {
          primaryReceiptDomain = "paypal.com";
      }

      const { data: businessData, error: businessError } = await supabase
        .from('businesses')
        .insert({
          name,
          domain,
          description,
          plan_tier: 'free',
          created_by: user.id,
          
          receipt_sender_domain: primaryReceiptDomain,
          
          dkim_selector: activeMethods.includes('domain') ? dkimSelector : null,
          receipt_identifier_string: activeMethods.includes('domain') ? customIdentifier : null,
          stripe_merchant_id: activeMethods.includes('stripe') ? stripeId : null,
          paypal_merchant_email: activeMethods.includes('paypal') ? paypalEmail : null,
        })
        .select()
        .single();

      if (businessError) throw businessError;

      const { error: adminError } = await supabase
        .from('business_admins')
        .insert({
          business_id: businessData.id,
          profile_id: user.id,
          role: 'owner',
          status: 'active'
        });

      if (adminError) throw adminError;

      onClaimSuccess();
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

      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-8 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full">
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold text-slate-900 mb-2">Claim Business</h2>
        <p className="text-sm text-slate-500 mb-6">Step {step} of 2</p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm font-bold rounded-lg border border-red-100">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Website</label>
              <input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Business Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full h-20 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-indigo-500 resize-none" />
            </div>
            <button onClick={() => setStep(2)} disabled={!domain || !name} className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl disabled:opacity-50">
              Next: Verification Setup
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
             <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 text-sm text-indigo-800">
              <strong>How do your customers pay?</strong><br/>
              Select all that apply.
            </div>

            <div className="grid grid-cols-3 gap-2">
                <button 
                    onClick={() => toggleMethod('domain')}
                    className={`p-3 rounded-xl border text-sm font-bold transition-all flex flex-col items-center justify-center gap-2 h-24 ${activeMethods.includes('domain') ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                >
                    <Globe className="w-6 h-6" />
                    Own Domain
                </button>
                <button 
                    onClick={() => toggleMethod('stripe')}
                    className={`p-3 rounded-xl border text-sm font-bold transition-all flex flex-col items-center justify-center gap-2 h-24 ${activeMethods.includes('stripe') ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                >
                    <CreditCard className="w-6 h-6" />
                    Stripe
                </button>
                <button 
                    onClick={() => toggleMethod('paypal')}
                    className={`p-3 rounded-xl border text-sm font-bold transition-all flex flex-col items-center justify-center gap-2 h-24 ${activeMethods.includes('paypal') ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 hover:border-slate-300 text-slate-600'}`}
                >
                    <Mail className="w-6 h-6" />
                    PayPal
                </button>
            </div>

            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                {/* 1. OWN DOMAIN SETTINGS */}
                {activeMethods.includes('domain') && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                        <div className="flex items-center gap-2">
                            <Globe className="w-4 h-4 text-slate-500" />
                            <label className="text-xs font-bold text-slate-700 uppercase">Own Domain Settings</label>
                        </div>
                        
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">DKIM Selector (Required)</label>
                            <input value={dkimSelector} onChange={(e) => setDkimSelector(e.target.value)} placeholder="e.g. google, k1" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" />
                        </div>

                         {/* NEW: Sender Domain Override */}
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Receipt Sender Domain (Optional)</label>
                            <div className="relative">
                                <input 
                                    value={senderDomainOverride} 
                                    onChange={(e) => setSenderDomainOverride(e.target.value)} 
                                    placeholder={domain || "example.com"}
                                    className="w-full px-3 py-2 pl-9 bg-white border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" 
                                />
                                <AtSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1">Only fill if receipts come from a different domain (e.g. paddle.com).</p>
                        </div>

                        <div>
                             <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Unique Identifier (Optional)</label>
                             <div className="relative">
                                <input 
                                    value={customIdentifier} 
                                    onChange={(e) => setCustomIdentifier(e.target.value)} 
                                    placeholder="e.g. Account: 12345" 
                                    className="w-full px-3 py-2 pl-9 bg-white border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" 
                                />
                                <Hash className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1">Text that MUST appear in the receipt (e.g. your Team ID).</p>
                        </div>
                    </div>
                )}

                {/* 2. STRIPE SETTINGS */}
                {activeMethods.includes('stripe') && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="flex items-center gap-2 mb-2">
                            <CreditCard className="w-4 h-4 text-slate-500" />
                            <label className="text-xs font-bold text-slate-700 uppercase">Stripe Settings</label>
                        </div>
                        <input value={stripeId} onChange={(e) => setStripeId(e.target.value)} placeholder="Merchant ID (starts with acct_)" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" />
                    </div>
                )}

                {/* 3. PAYPAL SETTINGS */}
                {activeMethods.includes('paypal') && (
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="flex items-center gap-2 mb-2">
                            <Mail className="w-4 h-4 text-slate-500" />
                            <label className="text-xs font-bold text-slate-700 uppercase">PayPal Settings</label>
                        </div>
                        <input value={paypalEmail} onChange={(e) => setPaypalEmail(e.target.value)} placeholder="PayPal Business Email" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" />
                    </div>
                )}
            </div>

            <div className="flex gap-3 pt-2 mt-4">
              <button onClick={() => setStep(1)} className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl">Back</button>
              <button onClick={handleSubmit} disabled={isLoading || activeMethods.length === 0} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl disabled:opacity-50 flex items-center justify-center gap-2">
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {isLoading ? "Saving..." : "Finish Setup"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}