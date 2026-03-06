/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { Lock, Check, ShieldCheck, LayoutTemplate, Code, Settings } from "lucide-react";
import Link from "next/link";
import WidgetConfigModal from "../WidgetConfigModal";

interface Props {
    business: {
        id: string;
        name: string;
        domain: string;
        slug: string;
        plan_tier: string;
        overall_rating: number;
        total_reviews_count: number;
        gold_reviews_count: number;
    };
}

export default function WidgetsView({ business }: Props) {
    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [widgetTheme, setWidgetTheme] = useState<'light' | 'dark'>('light');
    const [accentColor, setAccentColor] = useState('#4F46E5');

    // In production, use your real domain
    const SERVER_URL = typeof window !== 'undefined' ? window.location.origin + "/api" : "https://validhub.net/api";

    const hasAccess = (requiredTier: string) => {
        const tiers = ['free', 'lite', 'pro', 'advanced'];
        return tiers.indexOf(business.plan_tier) >= tiers.indexOf(requiredTier);
    };

    const handleCopy = (id: string, text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    // --- HELPER: Render Dynamic Stars with Fractional Fill ---
    const renderStars = (rating: number, size: string = "w-4 h-4") => {
        return (
            <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => {
                    const fillAmount = Math.max(0, Math.min(1, rating - (i - 1))) * 100;
                    return (
                        <div key={i} className={`relative ${size}`}>
                            {/* Background Star (Empty) */}
                            <svg className="w-full h-full text-slate-200 fill-current absolute inset-0" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            {/* Foreground Star (Filled & Clipped) */}
                            <div className="absolute top-0 left-0 h-full overflow-hidden" style={{ width: `${fillAmount}%` }}>
                                <svg className={`text-yellow-400 fill-current ${size}`} viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    // --- 1. STATIC BADGE CODE GENERATOR ---
    const generateBadgeCode = (type: 'minimal-free' | 'minimal-lite' | 'dark-lite') => {
        return `<a href="https://validhub.net/company/${business.slug}" target="_blank" rel="noopener">
  <img src="${SERVER_URL}/badges/${business.id}/${type}.svg" alt="${business.name} Verified Reviews" />
</a>`;
    };

    // --- 2. LIVE WIDGET CODE GENERATOR ---
    const generateWidgetCode = (type: 'mini' | 'carousel') => {
        // 👇 Add this missing line to define isDev
        const isDev = process.env.NODE_ENV === "development";

        // Use local script for dev, production URL for live
        const scriptSrc = isDev ? "http://localhost:3000/widgets.js" : "https://validhub.net/widgets.js";

        return `<div id="validhub-widget-${type}" 
  data-id="${business.id}" 
  data-theme="${widgetTheme}"
  ${type === 'mini' ? `data-color="${accentColor}"` : ''}>
</div>
<script src="${scriptSrc}" async></script>`;
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 pb-20">

            {/* --- SECTION 1: STATIC BADGES --- */}
            <section>
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-black-500" />
                    Verified Badges
                    <span className="text-xs font-normal text-slate-500 ml-2">(HTML Images)</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* 1. FREE BADGE (Basic) */}
                    <div className="border border-slate-200 rounded-xl p-6 flex flex-col gap-6 bg-white shadow-sm">
                        <div className="h-32 flex items-center justify-center bg-slate-50 rounded-lg border border-slate-100">
                            {/* Visual */}
                            <div className="flex items-center gap-3 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm">
                                <img src="/validhub2.svg" alt="VH" className="w-8 h-8 rounded object-contain" />
                                <div className="text-left">
                                    <div className="text-sm text-black font-bold">ValidHub Verified</div>
                                    <div className="flex items-center gap-1 text-[12px] font-bold text-slate-500">
                                        <span className="text-black">{business.overall_rating.toFixed(1)} Rated</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="w-full">
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-xs font-bold text-slate-900 uppercase">Basic Strip</p>
                                <span className="text-[12px] font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">Free</span>
                            </div>
                            <button
                                onClick={() => handleCopy('badge-free', generateBadgeCode('minimal-free'))}
                                className="text-xs flex items-center justify-center gap-2 w-full py-2.5 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
                            >
                                {copiedId === 'badge-free' ? <Check className="w-3 h-3" /> : <Code className="w-3 h-3" />}
                                {copiedId === 'badge-free' ? "Copied!" : "Copy Code"}
                            </button>
                        </div>
                    </div>

                    {/* 2. LITE BADGE (Detailed) */}
                    <div className="border border-slate-200 rounded-xl p-6 flex flex-col gap-6 bg-white relative overflow-hidden shadow-sm">
                        {!hasAccess('lite') && (
                            <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center text-center p-4 backdrop-blur-[0.1px]">
                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mb-2">
                                    <Lock className="w-5 h-5 text-slate-400" />
                                </div>
                                <p className="text-normal font-bold text-black-500 mb-2">Strip Widget</p>
                                <p className="text-normal font-bold text-slate-500 mb-2">Available on Lite Plan</p>
                                <Link href="/pricing" className="text-[14px] font-bold text-indigo-600 hover:underline">Upgrade to Unlock</Link>
                            </div>
                        )}
                        <div className="h-32 flex items-center justify-center bg-slate-50 rounded-lg border border-slate-100">
                            {/* Visual */}
                            <div className="flex items-center gap-3 px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm">
                                <img src="/validhub2.svg" alt="VH" className="w-8 h-8 rounded object-contain" />
                                <div className="text-left">
                                    <div className="text-sm text-black font-bold">ValidHub Verified</div>
                                    <div className="text-xs text-black font-bold">{business.overall_rating.toFixed(1)} Rated</div>
                                    <div className="flex items-center gap-1 text-[12px] font-bold text-slate-500">
                                        <span className="text-black">{business.total_reviews_count} Reviews</span>
                                        {renderStars(business.overall_rating)}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="w-full">
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-xs font-bold text-slate-900 uppercase">Light Detailed Strip</p>
                                <span className="text-[12px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Lite</span>
                            </div>
                            <button
                                disabled={!hasAccess('lite')}
                                onClick={() => handleCopy('badge-lite', generateBadgeCode('minimal-lite'))}
                                className="text-xs flex items-center justify-center gap-2 w-full py-2.5 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
                            >
                                {copiedId === 'badge-lite' ? <Check className="w-3 h-3" /> : <Code className="w-3 h-3" />}
                                {copiedId === 'badge-lite' ? "Copied!" : "Copy Code"}
                            </button>
                        </div>
                    </div>

                    {/* 3. LITE BADGE (Dark) */}
                    <div className="border border-slate-200 rounded-xl p-6 flex flex-col gap-6 bg-white relative overflow-hidden shadow-sm">
                        {!hasAccess('lite') && (
                            <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center text-center p-4 backdrop-blur-[0.1px]">
                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mb-2">
                                    <Lock className="w-5 h-5 text-slate-400" />
                                </div>
                                <p className="text-normal font-bold text-black-500 mb-2">Strip Widget</p>
                                <p className="text-normal font-bold text-slate-500 mb-2">Available on Lite Plan</p>
                                <Link href="/pricing" className="text-[14px] font-bold text-indigo-600 hover:underline">Upgrade to Unlock</Link>
                            </div>
                        )}
                        <div className="h-32 flex items-center justify-center bg-slate-50 rounded-lg border border-slate-100">
                            {/* Visual: Dark Mode */}
                            <div className="flex items-center gap-3 px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg shadow-sm">
                                <img src="/validhub2.svg" alt="VH" className="w-8 h-8 rounded object-contain" />
                                <div className="text-left">
                                    <div className="text-sm text-white font-bold">ValidHub Verified</div>
                                    <div className="text-xs text-white font-bold">{business.overall_rating.toFixed(1)} Rated</div>
                                    <div className="flex items-center gap-1 text-[12px] font-bold text-slate-400">
                                        <span className="text-white">{business.total_reviews_count} Reviews</span>
                                        {renderStars(business.overall_rating)}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="w-full">
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-xs font-bold text-slate-900 uppercase">Dark Detailed Strip</p>
                                <span className="text-[12px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Lite</span>
                            </div>
                            <button
                                disabled={!hasAccess('lite')}
                                onClick={() => handleCopy('badge-dark', generateBadgeCode('dark-lite'))}
                                className="text-xs flex items-center justify-center gap-2 w-full py-2.5 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
                            >
                                {copiedId === 'badge-dark' ? <Check className="w-3 h-3" /> : <Code className="w-3 h-3" />}
                                {copiedId === 'badge-dark' ? "Copied!" : "Copy Code"}
                            </button>
                        </div>
                    </div>

                </div>
            </section>

            {/* --- SECTION 2: LIVE WIDGETS (Pro & Advanced) --- */}
            <section className="relative">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <LayoutTemplate className="w-5 h-5 text-black-500" />
                        Live Javascript Widgets
                        <span className="hidden sm:inline text-xs font-normal text-slate-500 ml-2">(Auto-updates, SEO Friendly)</span>
                    </h3>
                    {hasAccess('pro') && (
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                                <button onClick={() => setWidgetTheme('light')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${widgetTheme === 'light' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>Light</button>
                                <button onClick={() => setWidgetTheme('dark')} className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${widgetTheme === 'dark' ? 'bg-slate-800 shadow-sm text-white' : 'text-slate-500 hover:text-slate-700'}`}>Dark</button>
                            </div>
                            <div className="relative group">
                                <input
                                    type="color"
                                    value={accentColor}
                                    onChange={(e) => setAccentColor(e.target.value)}
                                    className="w-8 h-8 rounded cursor-pointer border-none p-0 overflow-hidden"
                                    title="Widget Accent Color"
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* WIDGET 1: Mini Score */}
                    <div className="space-y-4 relative">
                        {/* LOCK OVERLAY FOR PRO */}
                        {!hasAccess('pro') && (
                            <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center text-center p-4 backdrop-blur-[1px] rounded-xl border border-slate-200">
                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mb-2">
                                    <Lock className="w-5 h-5 text-slate-400" />
                                </div>
                                <p className="text-normal font-bold text-black-500 mb-2">Mini Score Widget</p>
                                <p className="text-normal font-bold text-slate-500 mb-2">Available on Pro Plan</p>
                                <Link href="/pricing" className="text-[14px] font-bold text-indigo-600 hover:underline">Upgrade to Unlock</Link>
                            </div>
                        )}

                        <div className={`p-6 border rounded-xl shadow-sm ${widgetTheme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
                            <div className="flex justify-between items-center mb-4">
                                <p className="text-xs font-bold text-slate-400 uppercase">Preview: Mini Score</p>
                                <span className="text-[12px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">Pro</span>
                            </div>
                            <div className={`p-4 rounded-lg border flex items-center justify-between ${widgetTheme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-3">
                                        <img src="/validhub2.svg" alt="VH" className="w-12 h-12 rounded object-contain" />
                                    </div>
                                    <div>
                                        <div className="text-normal font-bold">Excellent</div>
                                        {renderStars(business.overall_rating)}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-lg font-bold">{business.overall_rating.toFixed(1)}</div>
                                    <div className="text-[14px] opacity-60 font-bold">{business.total_reviews_count} reviews</div>
                                    <div className="text-[12px] opacity-40 font-bold">{business.gold_reviews_count} Gold verified</div>
                                </div>
                            </div>
                        </div>

                        <button
                            disabled={!hasAccess('pro')}
                            onClick={() => handleCopy('mini', generateWidgetCode('mini'))}
                            className="text-sm font-bold flex items-center justify-center gap-2 w-full py-3 bg-white border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {copiedId === 'mini' ? <Check className="w-4 h-4 text-green-600" /> : <Code className="w-4 h-4" />}
                            {copiedId === 'mini' ? "Copied!" : "Copy Code"}
                        </button>
                    </div>

                    {/* WIDGET 2: Carousel */}
                    <div className="space-y-4 relative">
                        {/* LOCK OVERLAY FOR PRO */}
                        {!hasAccess('pro') && (
                            <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center text-center p-4 backdrop-blur-[1px] rounded-xl border border-slate-200">
                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mb-2">
                                    <Lock className="w-5 h-5 text-slate-400" />
                                </div>
                                <p className="text-normal font-bold text-black-500 mb-2">Carousel Widget</p>
                                <p className="text-normal font-bold text-slate-500 mb-2">Available on Pro Plan</p>
                                <Link href="/pricing" className="text-[14px] font-bold text-indigo-600 hover:underline">Upgrade to Unlock</Link>
                            </div>
                        )}

                        <div className={`p-6 border rounded-xl shadow-sm ${widgetTheme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'}`}>
                            <div className="flex justify-between items-center mb-4">
                                <p className="text-xs font-bold text-slate-400 uppercase">Preview: Review Carousel</p>
                                <span className="text-[12px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">Pro</span>
                            </div>

                            <div className={`p-4 rounded-lg border relative ${widgetTheme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'}`}>
                                {/* Config Button (Pro Feature) */}
                                <div className="absolute top-2 right-2">
                                    <button
                                        onClick={() => hasAccess('pro') ? setIsConfigOpen(true) : null}
                                        className={`text-[10px] flex items-center gap-1 px-2 py-1 rounded transition-colors ${hasAccess('pro') ? 'bg-slate-200/50 hover:bg-slate-200 text-slate-600 cursor-pointer' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                                        title="Configure reviews"
                                    >
                                        <Settings className="w-3 h-3" /> Config
                                    </button>
                                </div>

                                <div className="flex justify-between items-center mb-3">
                                    <img src="/validhub2.svg" alt="VH" className="w-10 h-10 rounded object-contain" />
                                    <span className="font-bold text-normal">Recent Reviews</span>
                                    <div className="flex items-center gap-1 opacity-60">
                                        <span className="font-bold text-sm">{business.overall_rating.toFixed(1)} Rated</span>
                                    </div>
                                </div>
                                <div className="p-3 rounded bg-black/5 border border-black/5 mb-2">
                                    <div className="flex justify-between items-start mb-1">
                                        {renderStars(business.overall_rating)}
                                        <span className="text-[9px] opacity-40">2 days ago</span>
                                    </div>
                                    <p className="text-xs italic opacity-80 line-clamp-2">&quot;Great service! The verification gave me peace of mind.&quot;</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <div className="w-4 h-4 bg-slate-300 rounded-full"></div>
                                        <p className="text-[10px] font-bold opacity-60">Alice M.</p>
                                    </div>
                                </div>
                                <div className="flex justify-center gap-1 mt-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-current opacity-40"></div>
                                    <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                                    <div className="w-1.5 h-1.5 rounded-full bg-current opacity-40"></div>
                                </div>
                            </div>
                        </div>

                        <button
                            disabled={!hasAccess('pro')}
                            onClick={() => handleCopy('carousel', generateWidgetCode('carousel'))}
                            className="text-sm font-bold flex items-center justify-center gap-2 w-full py-3 bg-white border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {copiedId === 'carousel' ? <Check className="w-4 h-4 text-green-600" /> : <Code className="w-4 h-4" />}
                            {copiedId === 'carousel' ? "Copied!" : "Copy Code"}
                        </button>
                    </div>

                </div>
            </section>

            {/* 👇 ADD THIS HERE 👇 */}
            <WidgetConfigModal
                isOpen={isConfigOpen}
                onClose={() => setIsConfigOpen(false)}
                businessId={business.id}
            />

        </div>
    );
}