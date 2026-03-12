"use client";

import { useState } from "react";
import { UploadCloud, CheckCircle, Globe, CreditCard, Mail, X, Loader2, Save } from "lucide-react";
import PostalMime from 'postal-mime';
import { updateReceiptSettings } from "@/app/business/settings/actions";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    businessId: string;
}

export default function UpdateReceiptModal({ isOpen, onClose, businessId }: Props) {
    const [activeMethods, setActiveMethods] = useState<string[]>([]);
    const [dkimSelector, setDkimSelector] = useState("");
    const [customIdentifier, setCustomIdentifier] = useState("");
    const [senderDomainOverride, setSenderDomainOverride] = useState("");
    const [stripeId, setStripeId] = useState("");
    const [paypalEmail, setPaypalEmail] = useState("");

    const [isDetecting, setIsDetecting] = useState(false);
    const [detectedFile, setDetectedFile] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const toggleMethod = (method: string) => {
        if (activeMethods.includes(method)) {
            setActiveMethods(prev => prev.filter(m => m !== method));
        } else {
            setActiveMethods(prev => [...prev, method]);
        }
    };

    // --- AUTO-DETECT LOGIC (Reads the .eml file locally) ---
    const handleAutoDetect = async (file: File) => {
        setIsDetecting(true);
        setDetectedFile(file.name);

        try {
            const parser = new PostalMime();
            const email = await parser.parse(file);

            if (!email.from || !email.from.address) throw new Error("No sender found.");
            const senderAddress = email.from.address.toLowerCase();
            const senderDomain = senderAddress.split('@')[1];

            // 1. Detect Provider
            let detectedMethod = 'domain';
            if (senderDomain.includes('stripe.com')) detectedMethod = 'stripe';
            else if (senderDomain.includes('paypal.com')) detectedMethod = 'paypal';

            if (!activeMethods.includes(detectedMethod)) {
                setActiveMethods(prev => [...prev, detectedMethod]);
            }

            // 2. Extract DKIM Selector
            let foundSelector = "";
            const extractSelector = (val: string) => { const m = val.match(/s=([^;]+)/); return m ? m[1].trim() : null; };

            const dkimHeaders = email.headers.filter(h => h.key.toLowerCase() === 'dkim-signature');
            for (const h of dkimHeaders) {
                if (typeof h.value === 'string') {
                    // Look for the signature matching the sender
                    if (h.value.includes(`d=${senderDomain}`) || h.value.includes('stripe.com') || h.value.includes('paypal.com')) {
                        const s = extractSelector(h.value);
                        if (s) { foundSelector = s; break; }
                    }
                }
            }

            if (foundSelector) setDkimSelector(foundSelector);

            // 3. Set Domain Override if it's a specific sender
            if (detectedMethod === 'domain') setSenderDomainOverride(senderDomain);

        } catch (err) {
            console.error(err);
            alert("Could not auto-detect settings. Please enter manually.");
        } finally {
            setIsDetecting(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        const formData = new FormData();

        // Logic: Determine primary sender domain to save
        let primaryReceiptDomain = senderDomainOverride;
        if (activeMethods.includes('stripe')) primaryReceiptDomain = "stripe.com";
        if (activeMethods.includes('paypal')) primaryReceiptDomain = "paypal.com";

        formData.append("receipt_sender_domain", primaryReceiptDomain);
        formData.append("dkim_selector", activeMethods.includes('domain') ? dkimSelector : "");
        formData.append("receipt_identifier_string", activeMethods.includes('domain') ? customIdentifier : "");
        formData.append("stripe_merchant_id", activeMethods.includes('stripe') ? stripeId : "");
        formData.append("paypal_merchant_email", activeMethods.includes('paypal') ? paypalEmail : "");

        const res = await updateReceiptSettings(businessId, formData);

        setIsSaving(false);
        if (res.error) {
            alert(res.error);
        } else {
            onClose();
            window.location.reload();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />

            <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-8 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto scrollbar-hide">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full">
                    <X className="w-5 h-5" />
                </button>

                <div className="mb-6">
                    <h2 className="text-xl font-bold text-slate-900 mb-1">Receipt Configuration</h2>
                    <p className="text-sm text-slate-500">
                        Upload a <b>new example receipt</b> to automatically update your verification rules.
                    </p>
                </div>

                {/* AUTO DETECT */}
                <div className="p-6 border-2 border-dashed border-indigo-200 bg-indigo-50/30 rounded-xl text-center relative group mb-8 hover:bg-indigo-50/50 transition-colors">
                    {isDetecting ? (
                        <div className="flex flex-col items-center py-2 text-indigo-600">
                            <Loader2 className="w-6 h-6 animate-spin mb-2" />
                            <span className="text-sm font-bold">Analyzing Headers...</span>
                        </div>
                    ) : (
                        <>
                            <UploadCloud className="w-10 h-10 text-indigo-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                            <p className="text-sm font-bold text-indigo-900">Drag & Drop New Receipt (.eml)</p>
                            <p className="text-xs text-indigo-600/70 mb-3">Our system will detect the new DKIM keys.</p>
                            <div className="mx-auto max-w-sm mt-2 mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-left text-xs text-yellow-800 pointer-events-none">
                                <span className="font-bold block mb-0.5">How to get a .eml file:</span> 
                                In Gmail, open a past customer receipt, click the <b>3 vertical dots</b> (More) in the top right corner, and select <b>&quot;Download message&quot;</b>.
                            </div>
                            {detectedFile && (
                                <div className="inline-flex items-center gap-1 px-3 py-1 bg-white rounded-full text-xs text-green-600 font-bold border border-green-200 shadow-sm">
                                    <CheckCircle className="w-3 h-3" /> {detectedFile}
                                </div>
                            )}
                            <input type="file" accept=".eml" onChange={(e) => e.target.files?.[0] && handleAutoDetect(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        </>
                    )}
                </div>

                <div className="flex items-center gap-4 mb-4">
                    <div className="h-px bg-slate-200 flex-1"></div>
                    <span className="text-xs font-bold text-slate-400 uppercase">Or Edit Manually</span>
                    <div className="h-px bg-slate-200 flex-1"></div>
                </div>

                {/* MANUAL INPUTS */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                    <button onClick={() => toggleMethod('domain')} className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-2 ${activeMethods.includes('domain') ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                        <Globe className="w-5 h-5" /> Custom
                    </button>
                    <button onClick={() => toggleMethod('stripe')} className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-2 ${activeMethods.includes('stripe') ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                        <CreditCard className="w-5 h-5" /> Stripe
                    </button>
                    <button onClick={() => toggleMethod('paypal')} className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-2 ${activeMethods.includes('paypal') ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                        <Mail className="w-5 h-5" /> PayPal
                    </button>
                </div>

                <div className="space-y-4">
                    {activeMethods.includes('domain') && (
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 animate-in fade-in slide-in-from-top-2">
                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">DKIM Selector</label>
                                <input value={dkimSelector} onChange={(e) => setDkimSelector(e.target.value)} placeholder="e.g. google" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-indigo-500" />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Sender Domain</label>
                                <input value={senderDomainOverride} onChange={(e) => setSenderDomainOverride(e.target.value)} placeholder="e.g. receipts.com" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-indigo-500" />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Identifier String (Optional)</label>
                                <input value={customIdentifier} onChange={(e) => setCustomIdentifier(e.target.value)} placeholder="e.g. Receipt #" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-indigo-500" />
                            </div>
                        </div>
                    )}
                    {activeMethods.includes('stripe') && (
                        <div className="animate-in fade-in slide-in-from-top-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Stripe Merchant ID</label>
                            <input value={stripeId} onChange={(e) => setStripeId(e.target.value)} placeholder="acct_..." className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-indigo-500" />
                        </div>
                    )}
                    {activeMethods.includes('paypal') && (
                        <div className="animate-in fade-in slide-in-from-top-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">PayPal Email</label>
                            <input value={paypalEmail} onChange={(e) => setPaypalEmail(e.target.value)} placeholder="payments@company.com" className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-indigo-500" />
                        </div>
                    )}
                </div>

                <button onClick={handleSave} disabled={isSaving} className="w-full mt-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 active:scale-95">
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Verification Rules
                </button>

            </div>
        </div>
    );
}