"use client";

import { useState } from 'react';
import Image from 'next/image';
import AuthModal from './AuthModal';

interface HeaderProps {
    activeTab: string;
    onTabChange: (tabName: string) => void;
}

export default function BusinessHeader({ activeTab, onTabChange }: HeaderProps) {
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"login" | "register">("login");

    const openAuth = (mode: "login" | "register") => {
        setAuthMode(mode);
        setIsAuthOpen(true);
    };

    const tabs = [
        { name: 'Features', href: '#' },
        { name: 'Resources', href: '#' },
        { name: 'Pricing', href: '#' },
        { name: 'Company', href: '#' },
    ];

    return (
        <>
            <header className="fixed top-6 left-0 right-0 z-50 px-4 sm:px-8">
                <div className="max-w-7xl mx-auto bg-slate-900/95 backdrop-blur-xl border border-white/10 shadow-2xl rounded-2xl px-8 py-4 flex items-center justify-between">
                    {/* LEFT: Logo - Business Edition */}
                    <div className="flex items-center space-x-3 min-w-max">
                        {/* Logo Image Container */}
                        <div className="relative h-12 w-12 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg shadow-lg shadow-indigo-500/20 overflow-hidden">
                            <Image
                                src="/validhub2.svg"
                                alt="ValidHub Business Logo"
                                fill
                                className="object-cover"
                            />
                        </div>
                        {/* Text & Badge */}
                        <div>
                            <span className="text-3xl font-bold text-white tracking-tight">ValidHub</span>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white px-1.5 py-0.5 rounded">Business</span>
                            </div>
                        </div>
                    </div>

                    {/* CENTER: Business Tabs */}
                    <nav className="hidden md:flex items-center space-x-1 absolute left-1/2 transform -translate-x-1/2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.name}
                                onClick={() => onTabChange(tab.name)}
                                className={`px-4 py-2 text-normal font-medium rounded-lg transition-all ${activeTab === tab.name
                                        ? "bg-white text-black shadow-md"
                                        : "text-gray-300 hover:text-white hover:bg-white/10"
                                    }`}
                            >
                                {tab.name}
                            </button>
                        ))}
                    </nav>

                    {/* RIGHT: B2B Actions */}
                    <div className="flex items-center space-x-4">
                        <button 
                            onClick={() => openAuth('login')}
                            className="px-5 py-2 text-normal font-bold text-white hover:text-indigo-300 transition-all"
                        >
                            Sign In
                        </button>
                        <button className="px-5 py-2 text-normal font-bold text-white bg-indigo-600 border border-indigo-500/50 rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 transition-all active:scale-95">
                            Book a Demo
                        </button>
                    </div>
                </div>
            </header>

            {/* Business Auth Modal */}
            <AuthModal 
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
                initialMode={authMode}
                isBusiness={true} // Triggers business logic
            />
        </>
    );
}