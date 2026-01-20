"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { Loader2, X, Globe, CreditCard, Mail, Hash, AtSign, UploadCloud, FileText, CheckCircle, ShieldAlert, ReceiptText } from "lucide-react";
import PostalMime from 'postal-mime'; // Ensure this is installed: npm install postal-mime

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
    const [contactEmail, setContactEmail] = useState("");

    // Verification Details
    const [activeMethods, setActiveMethods] = useState<string[]>([]);
    const [dkimSelector, setDkimSelector] = useState("");
    const [customIdentifier, setCustomIdentifier] = useState("");
    const [senderDomainOverride, setSenderDomainOverride] = useState("");
    const [stripeId, setStripeId] = useState("");
    const [paypalEmail, setPaypalEmail] = useState("");

    // Step 3: Compliance
    const [hasAgreedToCompliance, setHasAgreedToCompliance] = useState(false);
    const [hasAgreedToTerms, setHasAgreedToTerms] = useState(false);

    // Auto-Detect State
    const [isDetecting, setIsDetecting] = useState(false);
    const [detectedFile, setDetectedFile] = useState<string | null>(null);

    const supabase = createClient();

    // Auto-fill Name from Domain
    useEffect(() => {
        if (domain.length > 3 && !name) {
            try {
                const hostname = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('.')[0];
                setName(hostname.charAt(0).toUpperCase() + hostname.slice(1));
            } catch (e) { }
        }
    }, [domain]);

    const toggleMethod = (method: string) => {
        if (activeMethods.includes(method)) {
            setActiveMethods(prev => prev.filter(m => m !== method));
        } else {
            setActiveMethods(prev => [...prev, method]);
        }
    };

    // --- AUTO-DETECT LOGIC ---
    const handleAutoDetect = async (file: File) => {
        setIsDetecting(true);
        setError(null);
        setDetectedFile(file.name);

        try {
            const parser = new PostalMime();
            const email = await parser.parse(file);

            // 1. Detect Sender Domain
            if (!email.from || !email.from.address) throw new Error("Could not find sender address.");
            const senderAddress = email.from.address.toLowerCase();
            const senderDomain = senderAddress.split('@')[1];

            console.log("Detected Sender:", senderDomain);

            // 2. Detect Payment Provider & Method
            let detectedMethod = 'domain';
            if (senderDomain.includes('stripe.com')) detectedMethod = 'stripe';
            else if (senderDomain.includes('paypal.com')) detectedMethod = 'paypal';

            // Update State
            if (!activeMethods.includes(detectedMethod)) {
                setActiveMethods(prev => [...prev, detectedMethod]);
            }

            // 3. Extract DKIM Selector (The Hard Part)
            // PostalMime puts headers in an array. We need to find DKIM-Signature.
            // We look for the one that matches the Sender Domain or the Provider.
            let foundSelector = "";

            // Helper to parse 's=' from header string
            const extractSelector = (headerValue: string) => {
                const match = headerValue.match(/s=([^;]+)/);
                return match ? match[1].trim() : null;
            };

            // Header search strategy
            const dkimHeaders = email.headers.filter(h => h.key.toLowerCase() === 'dkim-signature');

            for (const header of dkimHeaders) {
                const val = header.value as string; // Usually string
                if (val.includes(`d=${senderDomain}`) || val.includes(`d=${detectedMethod === 'stripe' ? 'stripe.com' : 'paypal.com'}`)) {
                    const s = extractSelector(val);
                    if (s) {
                        foundSelector = s;
                        break;
                    }
                }
            }

            // Fallback: If we couldn't match domain, just take the first valid selector (better than nothing)
            if (!foundSelector && dkimHeaders.length > 0) {
                const s = extractSelector(dkimHeaders[0].value as string);
                if (s) foundSelector = s;
            }

            if (foundSelector) {
                setDkimSelector(foundSelector);
            }

            // 4. Handle Overrides
            // If the sender domain is NOT the business domain (and not Stripe/PayPal), set override
            const businessDomainClean = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
            if (detectedMethod === 'domain' && senderDomain !== businessDomainClean && !senderDomain.includes(businessDomainClean)) {
                setSenderDomainOverride(senderDomain);
            }

            // 5. Try to find IDs (Basic Heuristics)
            const body = (email.text || email.html || "").toLowerCase();
            if (detectedMethod === 'stripe') {
                // Regex for Stripe Acct ID usually not in body text cleanly, but we can try
                // Users usually have to find this manually, but we set the method at least.
            }

        } catch (err) {
            console.error(err);
            setError("Could not auto-detect settings. Please fill manually.");
        } finally {
            setIsDetecting(false);
        }
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("You must be logged in.");

            // Logic: Determine Receipt Sender Domain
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
                    contact_email: contactEmail,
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
                <div className="flex items-center gap-2 mb-6">
                    <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-indigo-600' : 'bg-slate-100'}`} />
                    <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-indigo-600' : 'bg-slate-100'}`} />
                    <div className={`h-2 flex-1 rounded-full ${step >= 3 ? 'bg-indigo-600' : 'bg-slate-100'}`} />
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm font-bold rounded-lg border border-red-100">
                        {error}
                    </div>
                )}

                {/* --- STEP 1: BASICS --- */}
                {step === 1 && (
                    <div className="space-y-4">
                        <p>Step 1/3: Business Details</p>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Website</label>
                            <input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-indigo-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Business Name</label>
                            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-indigo-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Public Contact Email</label>
                            <input
                                type="email"
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                placeholder="support@company.com"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-indigo-500"
                            />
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

                {/* --- STEP 2: VERIFICATION CONFIG --- */}
                {step === 2 && (
                    <div className="space-y-5">
                        <p>Step 2/3: Verification Setup</p>

                        <div className="p-3 bg-green-50 rounded-xl border border-green-200 text-green-900">
                            <div className="flex items-start gap-3">
                                <ReceiptText className="w-6 h-6 shrink-0 text-green-600" />
                                <div>
                                    <h3 className="font-bold text-lg mb-1">How to export an .eml file</h3>
                                    <div className="text-sm opacity-90 leading-relaxed">
                                        <p className="mb-2">
                                            <strong>Gmail:</strong> Open the email → Click the three dots (⋮) in the top-right → Select "Download message".
                                        </p>
                                        <p>
                                            <strong>Outlook / Apple Mail:</strong> Go to File → Save As → Select "Raw Message Source" or ".eml".
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* AUTO-DETECT ZONE */}
                        <div className="p-4 border-2 border-dashed border-indigo-200 bg-indigo-50/50 rounded-xl text-center relative group">
                            {isDetecting ? (
                                <div className="flex flex-col items-center py-4 text-indigo-600">
                                    <Loader2 className="w-6 h-6 animate-spin mb-2" />
                                    <span className="text-sm font-bold">Analyzing Receipt...</span>
                                </div>
                            ) : (
                                <>
                                    <UploadCloud className="w-8 h-8 text-indigo-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                                    <p className="text-normal font-bold text-indigo-900">Auto-Detect Settings</p>
                                    <p className="text-sm text-indigo-600/70 mb-2">Drag & drop a past receipt (.eml)</p>
                                    {detectedFile && (
                                        <div className="inline-flex items-center gap-1 px-2 py-1 bg-white rounded text-xs text-green-600 font-bold border border-green-200">
                                            <CheckCircle className="w-3 h-3" /> {detectedFile}
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept=".eml"
                                        onChange={(e) => e.target.files?.[0] && handleAutoDetect(e.target.files[0])}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                </>
                            )}
                        </div>

                        <div className="text-center text-xs text-slate-400 font-bold uppercase tracking-wider">OR SELECT MANUALLY</div>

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
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Receipt Sender Domain (Optional)</label>
                                        <input value={senderDomainOverride} onChange={(e) => setSenderDomainOverride(e.target.value)} placeholder={domain || "example.com"} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Unique Identifier (Optional)</label>
                                        <input value={customIdentifier} onChange={(e) => setCustomIdentifier(e.target.value)} placeholder="e.g. Account: 12345" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" />
                                        <p className="text-[10px] text-slate-400 mt-1">Text that MUST appear in the receipt (e.g. your Team ID).</p>
                                    </div>
                                </div>
                            )}

                            {activeMethods.includes('stripe') && (
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                                    <div className="flex items-center gap-2 mb-2">
                                        <CreditCard className="w-4 h-4 text-slate-500" />
                                        <label className="text-xs font-bold text-slate-700 uppercase">Stripe Settings</label>
                                    </div>
                                    <input value={stripeId} onChange={(e) => setStripeId(e.target.value)} placeholder="Merchant ID (starts with acct_)" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" />
                                </div>
                            )}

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
                            <button onClick={() => setStep(3)} disabled={activeMethods.length === 0} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl disabled:opacity-50">
                                Next: Compliance
                            </button>
                        </div>
                    </div>
                )}

                {/* --- STEP 3: COMPLIANCE --- */}
                {step === 3 && (
                    <div className="space-y-6">
                        <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide">Step 3 of 3: Compliance & Review</p>

                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
                            <div className="flex items-start gap-3">
                                <ShieldAlert className="w-6 h-6 shrink-0 text-amber-600" />
                                <div>
                                    <h3 className="font-bold text-lg mb-1">Compliance Required</h3>
                                    <p className="text-sm opacity-90 leading-relaxed">
                                        To maintain integrity and comply with international regulations (FTC, CMA, EU Directives), you must certify that your review collection practices are honest.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {/* 1. The Integrity Pledge (Behavioral) */}
                            <label className="flex items-start gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={hasAgreedToCompliance}
                                    onChange={(e) => setHasAgreedToCompliance(e.target.checked)}
                                    className="w-5 h-5 mt-0.5 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                                />
                                <div className="text-sm text-slate-700">
                                    <strong>I certify that:</strong>
                                    <ul className="list-disc pl-4 mt-2 space-y-1 text-slate-600">
                                        <li>I will not offer financial incentives (cash, discounts, gifts) in exchange for positive reviews.</li>
                                        <li>I will not gate reviews (preventing negative reviews from being posted).</li>
                                        <li>I understand that violating these rules will result in an immediate ban.</li>
                                    </ul>
                                </div>
                            </label>

                            {/* 2. The Legal Wrap (Contractual) */}
                            <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={hasAgreedToTerms}
                                    onChange={(e) => setHasAgreedToTerms(e.target.checked)}
                                    className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                                />
                                <div className="text-sm text-slate-700">
                                    I have read and agree to the <a href="/terms" target="_blank" className="text-indigo-600 hover:underline font-bold" onClick={(e) => e.stopPropagation()}>Terms of Service</a> and <a href="/privacy" target="_blank" className="text-indigo-600 hover:underline font-bold" onClick={(e) => e.stopPropagation()}>Privacy Policy</a>.
                                </div>
                            </label>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button onClick={() => setStep(2)} className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl">Back</button>
                            <button
                                onClick={handleSubmit}
                                // DISABLE until BOTH are checked
                                disabled={isLoading || !hasAgreedToCompliance || !hasAgreedToTerms}
                                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                {isLoading ? "Creating..." : "Agree & Claim Business"}
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}