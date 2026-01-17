"use client";

import { useState, useEffect } from "react";
import { createReview } from "@/app/actions/createReview";
import { processEmailVerification } from "@/utils/zkIdentity";
import { checkReceiptStatus } from "@/app/actions/checkReceipt";
import { createClient } from "@/utils/supabase/client";

// 1. Define the Shape of the Business Object
export interface BusinessData {
  id: string;
  name: string;
  domain: string;
  // Verification Config Fields
  receipt_sender_domain: string | null;
  stripe_merchant_id: string | null;
  paypal_merchant_email: string | null;
  receipt_identifier_string: string | null;
}

interface WriteReviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    business: BusinessData; // <--- CHANGED: Accepts full object
}

export default function WriteReviewModal({ isOpen, onClose, business }: WriteReviewModalProps) {
    // Review Content State
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [content, setContent] = useState("");

    // Verification & Settings State
    const [verificationType, setVerificationType] = useState<"gold" | "silver" | null>(null);
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [isIncentivized, setIsIncentivized] = useState(false);
    const [verificationFile, setVerificationFile] = useState<File | null>(null);

    // UI State
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // NEW STATE for ZK
    const [currentUserEmail, setCurrentUserEmail] = useState<string>("");
    const [generatedNullifier, setGeneratedNullifier] = useState<string | undefined>(undefined);

    const supabase = createClient();

    // Fetch user email on mount
    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user?.email) setCurrentUserEmail(user.email);
        };
        getUser();
    }, []);

    // Handle File Processing (ZK Simulation + Server Check)
    const handleFileChange = async (file: File) => {
        setVerificationFile(file);
        setError(null);
        setGeneratedNullifier(undefined); // Reset nullifier

        if (verificationType === 'gold' && file) {
            setIsLoading(true); // Show loading state while processing

            // --- NEW: Construct the Verification Config ---
            // This tells the verifier what to look for based on the business's settings
            const config = {
                // Fallback: If receipt_sender_domain is null (old businesses), use the main domain
                expectedDomain: business.receipt_sender_domain || business.domain, 
                stripeId: business.stripe_merchant_id,
                paypalEmail: business.paypal_merchant_email,
                receiptIdentifier: business.receipt_identifier_string
            };

            // 1. Run the Client-Side Identity & Origin Match Logic
            try {
                // Pass the new 'config' object as the 4th argument
                const result = await processEmailVerification(
                    file, 
                    currentUserEmail, 
                    business.id, 
                    config
                );

                if (!result.isValid || !result.nullifier) {
                    throw new Error(result.error || "Verification failed");
                }

                // 2. Run Server-Side Uniqueness Check (Instant Block)
                const status = await checkReceiptStatus(result.nullifier);
                
                if (!status.available) {
                    // BLOCK THE USER HERE
                    throw new Error(status.error || "This receipt has already been used on another account.");
                }

                // Success
                setGeneratedNullifier(result.nullifier);
            } catch (err: any) {
                console.error(err);
                setError(err.message || "Verification failed");
                setVerificationFile(null); // Clear invalid file
                setGeneratedNullifier(undefined);
            } finally {
                setIsLoading(false);
            }
        }
    };

    if (!isOpen) return null;

    // --- VALIDATION LOGIC ---
    const isValid = 
        rating > 0 &&                                           // 1. Rating selected
        content.length >= 15 &&                                 // 2. Min 15 chars
        verificationType !== null &&                            // 3. Verification type chosen
        verificationFile !== null &&                            // 4. File uploaded
        isIncentivized === true &&                              // 5. Incentive disclosure marked
        // If Gold, require nullifier to be generated successfully
        (verificationType === 'gold' ? !!generatedNullifier : true);

    const handleSubmit = async () => {
        if (!isValid) return;

        setIsLoading(true);
        setError(null);

        // Determine the final verification type to send
        const finalVerificationType = verificationType || 'none';

        // UPDATE: Pass business.id
        const res = await createReview(
            business.id,
            rating,
            content,
            isAnonymous,
            finalVerificationType,
            generatedNullifier
        );

        if (res.error) {
            setError(res.error);
            setIsLoading(false);
        } else {
            // Reset & Close
            setRating(0);
            setContent("");
            setVerificationType(null);
            setVerificationFile(null);
            setGeneratedNullifier(undefined);
            setIsAnonymous(false);
            setIsIncentivized(false);
            setIsLoading(false);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div 
                onClick={onClose} 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
            />
            <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-slate-900">Review {business.name}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                {error && (
                    <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm font-bold rounded-xl border border-red-100 text-center">
                        {error}
                    </div>
                )}

                {/* 1. STAR RATING */}
                <h4 className="font-bold text-normal text-slate-900 mb-3 flex items-center gap-2">
                    Rating <span className="text-red-500">*</span>
                </h4>
                <div className="mb-5 flex flex-col items-center gap-1">
                    <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                onMouseEnter={() => setHoverRating(star)}
                                onMouseLeave={() => setHoverRating(0)}
                                className="focus:outline-none transition-transform hover:scale-110 active:scale-95"
                            >
                                <svg
                                    className={`w-8 h-8 transition-colors ${
                                        star <= (hoverRating || rating) ? "text-yellow-400 fill-current" : "text-slate-200 fill-current"
                                    }`}
                                    viewBox="0 0 20 20"
                                >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            </button>
                        ))}
                    </div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider h-4">
                        {hoverRating === 1 && "Terrible"}
                        {hoverRating === 5 && "Excellent"}
                    </p>
                </div>

                {/* 2. TEXT CONTENT */}
                <div className="mb-6">
                    <h4 className="font-bold text-normal text-slate-900 mb-3 flex items-center gap-2">
                        Description <span className="text-red-500">*</span>
                    </h4>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Share your honest experience (min 15 characters)..."
                        className="w-full h-24 bg-slate-50 border border-slate-200 text-slate-900 p-3 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-400 resize-none text-sm"
                    />
                    <div className={`text-right text-[12px] mt-1 ${content.length < 15 ? 'text-red-400' : 'text-slate-400'}`}>
                        {content.length}/15 required
                    </div>
                </div>

                <div className="h-px bg-slate-100 mb-6" />

                {/* 3. VERIFICATION LAYER */}
                <div className="mb-6">
                    <h4 className="font-bold text-normal text-slate-900 mb-3 flex items-center gap-2">
                        Verification Layer <span className="text-red-500">*</span>
                    </h4>

                    {/* Verification Tabs */}
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => { setVerificationType('gold'); setVerificationFile(null); setGeneratedNullifier(undefined); }}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${
                                verificationType === 'gold' 
                                ? 'bg-yellow-50 border-yellow-400 text-yellow-700 shadow-sm' 
                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                        >
                            Gold (ZK Email)
                        </button>
                        <button
                            onClick={() => { setVerificationType('silver'); setVerificationFile(null); setGeneratedNullifier(undefined); }}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all ${
                                verificationType === 'silver' 
                                ? 'bg-slate-100 border-slate-400 text-slate-800 shadow-sm' 
                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                            }`}
                        >
                            Silver (Receipt)
                        </button>
                    </div>

                    {/* GOLD: ZK Email */}
                    {verificationType === 'gold' && (
                        <div className="bg-yellow-50/50 border border-yellow-200 rounded-xl p-4 animate-in fade-in zoom-in-95 duration-200">
                            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                                <b>Privacy First:</b> Upload a .eml file. We verify locally that the receipt was sent to <b>{currentUserEmail}</b> without uploading the file.
                            </p>
                            <input 
                                type="file" 
                                accept=".eml"
                                onChange={(e) => {
                                    if (e.target.files?.[0]) handleFileChange(e.target.files[0]);
                                }}
                                className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-yellow-100 file:text-yellow-700 hover:file:bg-yellow-200 cursor-pointer"
                            />
                            {generatedNullifier && !isLoading && (
                                <div className="mt-2 text-[12px] text-green-600 font-bold flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                    Identity Verified & Receipt Locked
                                </div>
                            )}
                            {isLoading && (
                                <div className="mt-2 text-[12px] text-slate-500 font-bold animate-pulse">
                                    Verifying Signature...
                                </div>
                            )}
                        </div>
                    )}

                    {/* SILVER: AI Upload */}
                    {verificationType === 'silver' && (
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 animate-in fade-in zoom-in-95 duration-200 space-y-3">
                            <p className="text-xs text-slate-600">
                                Upload a photo/PDF of your invoice. Our AI extracts metadata to verify the purchase.
                            </p>
                            {/* File Upload Area */}
                            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-white transition-colors cursor-pointer relative group">
                                <input 
                                    type="file" 
                                    accept="image/*,application/pdf"
                                    onChange={(e) => setVerificationFile(e.target.files?.[0] || null)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="text-slate-400 group-hover:text-slate-500 transition-colors">
                                    {verificationFile ? (
                                        <div className="flex items-center justify-center gap-2 text-blue-600 font-bold text-xs">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                            {verificationFile.name}
                                        </div>
                                    ) : (
                                        <>
                                            <svg className="mx-auto h-8 w-8 mb-2 opacity-50" stroke="currentColor" fill="none" viewBox="0 0 48 48"><path d="M24 8v32m16-16H8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                            <span className="text-xs font-bold block">Click to Upload or Drag File</span>
                                            <span className="text-[10px] block mt-1">Supports PDF, PNG, JPG</span>
                                        </>
                                    )}
                                </div>
                            </div>
                            {/* Metadata Extraction Preview */}
                            <div className="grid grid-cols-3 gap-2 mt-2 opacity-50 pointer-events-none grayscale">
                                <div className="bg-white border border-slate-200 p-2 rounded text-center">
                                    <div className="text-[10px] text-slate-400 uppercase font-bold">Order ID</div>
                                    <div className="text-xs font-mono text-slate-300">Scanning...</div>
                                </div>
                                <div className="bg-white border border-slate-200 p-2 rounded text-center">
                                    <div className="text-[10px] text-slate-400 uppercase font-bold">Merchant</div>
                                    <div className="text-xs font-mono text-slate-300">Scanning...</div>
                                </div>
                                <div className="bg-white border border-slate-200 p-2 rounded text-center">
                                    <div className="text-[10px] text-slate-400 uppercase font-bold">Date</div>
                                    <div className="text-xs font-mono text-slate-300">Scanning...</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {verificationType && !verificationFile && !isLoading && (
                        <p className="text-[12px] text-red-500 mt-2 font-medium">Please upload a document to proceed.</p>
                    )}
                </div>

                {/* 4. TOGGLES */}
                <div className="space-y-4 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {/* Anonymity Toggle */}
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                Post Anonymously
                            </span>
                            <p className="text-[12px] text-slate-500">Hide your name from public view.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={isAnonymous}
                                onChange={(e) => setIsAnonymous(e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                    <div className="h-px bg-slate-200" />
                    {/* Incentive Disclosure */}
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                Incentivized Review <span className="text-red-500">*</span>
                            </span>
                            <p className="text-[12px] text-slate-500">I confirm I have disclosed any incentives.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={isIncentivized}
                                onChange={(e) => setIsIncentivized(e.target.checked)}
                                className="sr-only peer"
                            />
                            <div className={`w-10 h-5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600 ${isIncentivized ? 'bg-blue-600' : 'bg-red-200'}`}></div>
                        </label>
                    </div>
                </div>
                {/* 5. SUBMIT BUTTON */}
                <button
                    onClick={handleSubmit}
                    disabled={!isValid || isLoading}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading ? "Posting Review..." : "Submit Review"}
                </button>
            </div>
        </div>
    );
}