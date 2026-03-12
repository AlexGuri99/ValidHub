"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Loader2, X, Globe, CreditCard, Mail, UploadCloud, CheckCircle, ShieldAlert, ReceiptText, Code, AlertTriangle } from "lucide-react";
import PostalMime from 'postal-mime';

const FREE_EMAIL_DOMAINS = [
    "gmail.com", "googlemail.com", "outlook.com", "hotmail.com",
    "live.com", "msn.com", "windowslive.com", "yahoo.com",
    "ymail.com", "rocketmail.com", "icloud.com", "mac.com",
    "me.com", "aol.com", "aim.com", "protonmail.com",
    "proton.me", "pm.me", "tutanota.com", "tuta.io",
    "zoho.com", "yandex.com", "yandex.ru", "mail.com",
    "mail.ru", "gmx.com", "gmx.net", "inbox.com"
];

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onClaimSuccess: () => void;
}

export default function ClaimBusinessModal({ isOpen, onClose, onClaimSuccess }: Props) {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [currentUser, setCurrentUser] = useState<any>(null);

    // Business Details
    const [domain, setDomain] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [contactEmail, setContactEmail] = useState("");

    // Step 2: Ownership Verification (NEW)
    const [ownershipMethod, setOwnershipMethod] = useState<'email' | 'dns' | 'meta' | null>(null);
    const [verificationToken, setVerificationToken] = useState("");

    // Step 3: Receipt Config (Was Step 2)
    const [activeMethods, setActiveMethods] = useState<string[]>([]);
    const [dkimSelector, setDkimSelector] = useState("");
    const [customIdentifier, setCustomIdentifier] = useState("");
    const [senderDomainOverride, setSenderDomainOverride] = useState("");
    const [stripeId, setStripeId] = useState("");
    const [paypalEmail, setPaypalEmail] = useState("");

    // Step 4: Compliance (Was Step 3)
    const [hasAgreedToCompliance, setHasAgreedToCompliance] = useState(false);
    const [hasAgreedToTerms, setHasAgreedToTerms] = useState(false);

    // Auto-Detect State
    const [isDetecting, setIsDetecting] = useState(false);
    const [detectedFile, setDetectedFile] = useState<string | null>(null);

    const supabase = createClient();

    // 1. Fetch User & Generate Token on Mount
    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();

            setCurrentUser(user);
            // Generate a random token for DNS/Meta verification
            setVerificationToken(crypto.randomUUID().replace(/-/g, '').substring(0, 24));
        };
        init();
    }, [isOpen, supabase.auth]);

    // 2. Auto-fill Name from Domain
    useEffect(() => {
        if (domain.length > 3 && !name) {
            try {
                const hostname = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('.')[0];
                setName(hostname.charAt(0).toUpperCase() + hostname.slice(1));
            } catch { }
        }
    }, [domain, name]);

    // 1. Clean the domain input first
    const cleanDomainForCheck = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].toLowerCase();

    // 2. Define the core brands that should NEVER be claimable via email
    const coreFreemails = ["gmail", "yahoo", "hotmail", "outlook", "live", "aol", "icloud"];

    // 3. Check exact match OR if it starts with "gmail.", "yahoo.", etc.
    const isFreemailDomain = 
        FREE_EMAIL_DOMAINS.includes(cleanDomainForCheck) || 
        coreFreemails.some(core => cleanDomainForCheck.startsWith(`${core}.`));

    // --- LOGIC: Check if Email Matches Domain ---
    const isEmailMatch = () => {
        if (!currentUser?.email || !domain) return false;
        try {
            const userDomain = currentUser.email.split('@')[1].toLowerCase();
            const bizDomain = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].toLowerCase();
            return userDomain === bizDomain;
        } catch {
            return false;
        }
    };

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

            // 2. Detect Payment Provider & Method
            let detectedMethod = 'domain';
            if (senderDomain.includes('stripe.com')) detectedMethod = 'stripe';
            else if (senderDomain.includes('paypal.com')) detectedMethod = 'paypal';

            if (!activeMethods.includes(detectedMethod)) {
                setActiveMethods(prev => [...prev, detectedMethod]);
            }

            // 3. Extract DKIM Selector
            let foundSelector = "";
            const extractSelector = (headerValue: string) => {
                const match = headerValue.match(/s=([^;]+)/);
                return match ? match[1].trim() : null;
            };

            const dkimHeaders = email.headers.filter(h => h.key.toLowerCase() === 'dkim-signature');

            for (const header of dkimHeaders) {
                const val = header.value as string;
                if (val.includes(`d=${senderDomain}`) || val.includes(`d=${detectedMethod === 'stripe' ? 'stripe.com' : 'paypal.com'}`)) {
                    const s = extractSelector(val);
                    if (s) {
                        foundSelector = s;
                        break;
                    }
                }
            }

            if (!foundSelector && dkimHeaders.length > 0) {
                const s = extractSelector(dkimHeaders[0].value as string);
                if (s) foundSelector = s;
            }

            if (foundSelector) setDkimSelector(foundSelector);

            // 4. Handle Overrides
            const businessDomainClean = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
            if (detectedMethod === 'domain' && senderDomain !== businessDomainClean && !senderDomain.includes(businessDomainClean)) {
                setSenderDomainOverride(senderDomain);
            }

        } catch (err: unknown) {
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
            if (!currentUser) throw new Error("You must be logged in.");

            let logoUrl = null;
            try {
                const urlStr = domain.startsWith('http') ? domain : `https://${domain}`;
                const hostname = new URL(urlStr).hostname;
                // Use Google's service to get a 128px icon
                logoUrl = `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`;
            } catch (e) {
                console.log("Could not generate favicon", e);
            }

            // Logic: Determine Receipt Sender Domain
            let primaryReceiptDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '');

            if (activeMethods.includes('domain')) {
                if (senderDomainOverride) primaryReceiptDomain = senderDomainOverride;
            } else if (activeMethods.includes('stripe')) {
                primaryReceiptDomain = "stripe.com";
            } else if (activeMethods.includes('paypal')) {
                primaryReceiptDomain = "paypal.com";
            }

            // --- OWNERSHIP STATUS LOGIC ---
            // If they chose 'email' and passed the check, they are Verified.
            // Otherwise, they are 'pending_verification'.
            const isInstantVerified = ownershipMethod === 'email' && isEmailMatch();
            const status = isInstantVerified ? 'active' : 'pending_verification';

            const slug = domain.toLowerCase().trim().replace(/^https?:\/\//, '').replace(/\/$/, '');

            const { data: businessData, error: businessError } = await supabase
                .from('businesses')
                .insert({
                    name,
                    domain,
                    slug,
                    logo: logoUrl,
                    description,
                    contact_email: contactEmail,
                    plan_tier: 'free',
                    created_by: currentUser.id,
                    receipt_sender_domain: primaryReceiptDomain,
                    dkim_selector: activeMethods.includes('domain') ? dkimSelector : null,
                    receipt_identifier_string: activeMethods.includes('domain') ? customIdentifier : null,
                    stripe_merchant_id: activeMethods.includes('stripe') ? stripeId : null,
                    paypal_merchant_email: activeMethods.includes('paypal') ? paypalEmail : null,
                    status: status,
                    is_verified: isInstantVerified,
                    verification_token: verificationToken,
                })
                .select()
                .single();

            if (businessError) throw businessError;

            const { error: adminError } = await supabase
                .from('business_admins')
                .insert({
                    business_id: businessData.id,
                    profile_id: currentUser.id,
                    role: 'owner',
                    status: 'active'
                });

            if (adminError) throw adminError;

            const { error: usageError } = await supabase
                .from('business_usage')
                .insert({
                    business_id: businessData.id,
                    emails_sent: 0,
                    email_limit: 100
                });

            if (usageError) console.error("Failed to init usage:", usageError);

            onClaimSuccess();
            onClose();

        } catch (err: unknown) {
            console.error(err);
            setError("Failed to create business.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <div onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />

            <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-8 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full">
                    <X className="w-5 h-5" />
                </button>

                <h2 className="text-2xl font-bold text-slate-900 mb-2">Claim Business</h2>

                {/* 4 STEPS PROGRESS BAR */}
                <div className="flex items-center gap-2 mb-6">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className={`h-2 flex-1 rounded-full transition-colors ${step >= i ? 'bg-indigo-600' : 'bg-slate-100'}`} />
                    ))}
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm font-bold rounded-lg border border-red-100">
                        {error}
                    </div>
                )}

                {/* --- STEP 1: BASICS --- */}
                {step === 1 && (
                    <div className="space-y-4">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Step 1/4: Business Details</p>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Website (Please insert full URL)</label>
                            <input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-indigo-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Business Name</label>
                            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-indigo-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Public Contact Email</label>
                            <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="support@company.com" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-indigo-500" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full h-20 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 focus:outline-none focus:border-indigo-500 resize-none" />
                        </div>
                        <button
                            onClick={() => setStep(2)}
                            disabled={!domain.trim() || !name.trim() || !contactEmail.trim() || !description.trim()}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            Next: Verify Ownership
                        </button>
                    </div>
                )}

                {/* --- STEP 2: OWNERSHIP VERIFICATION (NEW) --- */}
                {step === 2 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                        <div>
                            <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide">Step 2/4: Verify Ownership</p>
                            <h3 className="text-lg font-bold text-slate-900 mt-1">Prove this business is yours</h3>
                            <p className="text-sm text-slate-500">Prevent identity theft by verifying you control this domain.</p>
                        </div>

                        {/* 👇 1. SHOW THE WARNING IF IT'S A FREE DOMAIN */}
                        {isFreemailDomain && (
                            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 mb-4">
                                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="text-sm font-bold text-amber-900">Email Verification Disabled</h4>
                                    <p className="text-sm text-amber-800 mt-1">
                                        Because <strong>{domain}</strong> is a public email provider, email verification is disabled to prevent fraud. Please use <strong>DNS</strong> or <strong>HTML</strong> verification.
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="space-y-3">
                            {/* OPTION 1: EMAIL MATCH */}
                            <button
                                onClick={() => setOwnershipMethod('email')}
                                disabled={!isEmailMatch() || isFreemailDomain}
                                className={`w-full p-4 border-2 rounded-xl text-left transition-all relative ${ownershipMethod === 'email' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'
                                    } ${(!isEmailMatch() || isFreemailDomain) ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''}`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                                        <Mail className="w-6 h-6 text-indigo-600" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900 flex items-center gap-2">
                                            Domain Email Match
                                            {isEmailMatch() && !isFreemailDomain && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full uppercase tracking-wide">Instant</span>}
                                        </h4>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {isFreemailDomain
                                                ? "Disabled for public email providers."
                                                : <>Verify using your current login: <strong>{currentUser?.email}</strong></>
                                            }
                                        </p>
                                    </div>
                                </div>

                                {/* Show warning badge if disabled for mismatch */}
                                {!isEmailMatch() && !isFreemailDomain && (
                                    <div className="absolute top-2 right-2 text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded">
                                        Email doesn&apos;t match domain
                                    </div>
                                )}
                                {/* Show warning badge if disabled for Freemail */}
                                {isFreemailDomain && (
                                    <div className="absolute top-2 right-2 text-[10px] bg-amber-100 text-amber-700 px-2 py-1 rounded font-bold">
                                        Disabled
                                    </div>
                                )}
                            </button>

                            {/* OPTION 2: DNS TXT */}
                            <button
                                onClick={() => setOwnershipMethod('dns')}
                                className={`w-full p-4 border-2 rounded-xl text-left transition-all ${ownershipMethod === 'dns' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                                        <Globe className="w-6 h-6 text-slate-600" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900">DNS TXT Record</h4>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Add a text record to your domain&apos;s DNS settings.
                                        </p>
                                    </div>
                                </div>
                                {/* Verification Token Preview */}
                                {ownershipMethod === 'dns' && (
                                    <div className="mt-3 p-3 bg-white border border-slate-200 rounded-lg">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Add this Value:</p>
                                        <code className="text-xs font-mono text-slate-800 break-all select-all">
                                            validhub-site-verification={verificationToken}
                                        </code>
                                    </div>
                                )}
                            </button>

                            {/* OPTION 3: META TAG */}
                            <button
                                onClick={() => setOwnershipMethod('meta')}
                                className={`w-full p-4 border-2 rounded-xl text-left transition-all ${ownershipMethod === 'meta' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                                        <Code className="w-6 h-6 text-slate-600" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-900">HTML Meta Tag</h4>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Add a meta tag to your homepage <code>&lt;head&gt;</code>.
                                        </p>
                                    </div>
                                </div>
                                {ownershipMethod === 'meta' && (
                                    <div className="mt-3 p-3 bg-white border border-slate-200 rounded-lg">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Copy Code:</p>
                                        <code className="text-xs font-mono text-slate-800 break-all select-all">
                                            &lt;meta name=&quot;validhub-verify&quot; content=&quot;{verificationToken}&quot; /&gt;                                        </code>
                                    </div>
                                )}
                            </button>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button onClick={() => setStep(1)} className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl">Back</button>
                            <button
                                onClick={() => setStep(3)}
                                disabled={!ownershipMethod}
                                className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl disabled:opacity-50"
                            >
                                Next: Receipt Setup
                            </button>
                        </div>
                    </div>
                )}

                {/* --- STEP 3: RECEIPT CONFIG (WAS STEP 2) --- */}
                {step === 3 && (
                    <div className="space-y-5 animate-in fade-in slide-in-from-right-4">
                        <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide">Step 3/4: Receipt Configuration</p>

                        <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-blue-900">
                            <div className="flex items-start gap-3">
                                <ReceiptText className="w-6 h-6 shrink-0 text-blue-600" />
                                <div>
                                    <h3 className="font-bold text-lg mb-1">How customers verify</h3>
                                    <p className="text-sm opacity-90 leading-relaxed">
                                        ValidHub validates purchases via email receipts. Upload a sample receipt to auto-detect settings, or configure manually.
                                    </p>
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
                                    <div className="mx-auto max-w-sm mt-2 mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-left text-xs text-yellow-800 pointer-events-none">
                                        <span className="font-bold block mb-0.5">How to get a .eml file:</span> 
                                        In Gmail, open a past customer receipt, click the <b>3 vertical dots</b> (More) in the top right corner, and select <b>&quot;Download message&quot;</b>.
                                    </div>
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
                                        <input value={dkimSelector} onChange={(e) => setDkimSelector(e.target.value)} placeholder="e.g. google, k1" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:border-indigo-500 focus:outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Receipt Sender Domain (Optional)</label>
                                        <input value={senderDomainOverride} onChange={(e) => setSenderDomainOverride(e.target.value)} placeholder={domain || "example.com"} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:border-indigo-500 focus:outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Unique Identifier (Optional)</label>
                                        <input value={customIdentifier} onChange={(e) => setCustomIdentifier(e.target.value)} placeholder="e.g. Account: 12345" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:border-indigo-500 focus:outline-none" />
                                    </div>
                                </div>
                            )}

                            {activeMethods.includes('stripe') && (
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                                    <div className="flex items-center gap-2 mb-2">
                                        <CreditCard className="w-4 h-4 text-slate-500" />
                                        <label className="text-xs font-bold text-slate-700 uppercase">Stripe Settings</label>
                                    </div>
                                    <input value={stripeId} onChange={(e) => setStripeId(e.target.value)} placeholder="Merchant ID (starts with acct_)" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:border-indigo-500 focus:outline-none" />
                                </div>
                            )}

                            {activeMethods.includes('paypal') && (
                                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Mail className="w-4 h-4 text-slate-500" />
                                        <label className="text-xs font-bold text-slate-700 uppercase">PayPal Settings</label>
                                    </div>
                                    <input value={paypalEmail} onChange={(e) => setPaypalEmail(e.target.value)} placeholder="PayPal Business Email" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:border-indigo-500 focus:outline-none" />
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 pt-2 mt-4">
                            <button onClick={() => setStep(2)} className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl">Back</button>
                            <button onClick={() => setStep(4)} disabled={
                                activeMethods.length === 0 ||
                                (activeMethods.includes('domain') && !dkimSelector) ||
                                (activeMethods.includes('stripe') && !stripeId) ||
                                (activeMethods.includes('paypal') && !paypalEmail)
                            } className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl disabled:opacity-50">
                                Next: Compliance
                            </button>
                        </div>
                    </div>
                )}

                {/* --- STEP 4: COMPLIANCE (WAS STEP 3) --- */}
                {step === 4 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                        <p className="text-xs font-bold text-indigo-600 uppercase tracking-wide">Step 4/4: Compliance & Review</p>

                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
                            <div className="flex items-start gap-3">
                                <ShieldAlert className="w-6 h-6 shrink-0 text-amber-600" />
                                <div>
                                    <h3 className="font-bold text-lg mb-1">Compliance Required</h3>
                                    <p className="text-sm opacity-90 leading-relaxed">
                                        To maintain integrity and comply with international regulations (FTC, CMA), you must certify that your review collection practices are honest.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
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
                                        <li>I will not offer financial incentives in exchange for positive reviews.</li>
                                        <li>I will not gate reviews (preventing negative reviews from being posted).</li>
                                        <li>I understand that violating these rules will result in an immediate ban.</li>
                                    </ul>
                                </div>
                            </label>

                            <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={hasAgreedToTerms}
                                    onChange={(e) => setHasAgreedToTerms(e.target.checked)}
                                    className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                                />
                                <div className="text-sm text-slate-700">
                                    I have read and agree to the{" "}
                                    <a
                                        href="https://validhub.net/terms"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-indigo-600 hover:underline font-bold"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        Terms of Service
                                    </a>{" "}
                                    and{" "}
                                    <a
                                        href="https://validhub.net/privacy"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-indigo-600 hover:underline font-bold"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        Privacy Policy
                                    </a>
                                    .
                                </div>
                            </label>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button onClick={() => setStep(3)} className="flex-1 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl">Back</button>
                            <button
                                onClick={handleSubmit}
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