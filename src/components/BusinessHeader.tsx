"use client";

import { useState } from 'react';
import Image from 'next/image';
import AuthModal from './AuthModal';
import { User } from '@supabase/supabase-js';

interface HeaderProps {
    activeTab: string;
    onTabChange: (tabName: string) => void;
    user: User | null;
}

export default function BusinessHeader({ activeTab, onTabChange, user }: HeaderProps) {
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"login" | "register">("login");

    const isDev = process.env.NODE_ENV === "development";
    const businessHost = isDev ? "http://business.localhost:3000" : "https://business.validhub.net";

    const openAuth = (mode: "login" | "register") => {
        setAuthMode(mode);
        setIsAuthOpen(true);
    };

    const tabs = [
        { name: 'Company', href: '#company' },
        { name: 'Pricing', href: '#pricing' },
        { name: 'Resources', href: '#' },
    ];

    const handleNavClick = (name: string, href: string) => {
    onTabChange(name);

    // Handle Scroll
    if (href.startsWith('#')) {
        if (href === '#') {
            // Scroll to top if it's just Home
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            // Remove the '#' and find the element by ID (e.g. "pricing")
            const element = document.getElementById(href.substring(1));
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }
};

    return (
        <>
            <header className="fixed top-6 left-0 right-0 z-[100] px-4 sm:px-8">
                <div className="max-w-7xl mx-auto bg-slate-900/95 backdrop-blur-xl border border-white/10 shadow-xl rounded-2xl px-8 py-4 flex items-center justify-between">
                    
                    {/* LEFT: Logo */}
                    <a 
                        href={businessHost} 
                        className="flex items-center space-x-3 min-w-max hover:opacity-90 transition-opacity"
                    >
                        <div className="relative h-12 w-12 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg shadow-lg shadow-indigo-500/20 overflow-hidden">
                            <Image
                                src="/validhub2.svg"
                                alt="ValidHub Business Logo"
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div>
                            <span className="text-3xl font-bold text-white tracking-tight">ValidHub</span>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white px-1.5 py-0.5 rounded">Business</span>
                            </div>
                        </div>
                    </a>

                    {/* CENTER: Navigation (HIDDEN IF LOGGED IN) */}
                    {!user && (
                        <nav className="hidden md:flex items-center space-x-1 absolute left-1/2 transform -translate-x-1/2">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.name}
                                    onClick={() => handleNavClick(tab.name, tab.href)}
                                    className={`px-4 py-2 text-normal font-medium rounded-lg transition-all ${activeTab === tab.name
                                            ? "bg-white text-black shadow-md"
                                            : "text-gray-300 hover:text-white hover:bg-white/10"
                                        }`}
                                >
                                    {tab.name}
                                </button>
                            ))}
                        </nav>
                    )}

                    {/* RIGHT: Actions or User Profile */}
                    <div className="flex items-center space-x-4">
                        {user ? (
                            // LOGGED IN VIEW
                            <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-xl border border-white/10">
                                <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                                    {user.email?.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-indigo-300 font-bold uppercase tracking-wider">Business Account</span>
                                    <span className="text-sm font-bold text-white leading-none">{user.email?.split('@')[0]}</span>
                                </div>
                            </div>
                        ) : (
                            // GUEST VIEW
                            <>
                                <button 
                                    onClick={() => openAuth('login')}
                                    className="px-5 py-2 text-normal font-bold text-white hover:text-indigo-300 transition-all"
                                >
                                    Sign In
                                </button>
                                <button className="px-5 py-2 text-normal font-bold text-white bg-indigo-600 border border-indigo-500/50 rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 transition-all active:scale-95">
                                    Watch a Demo
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <AuthModal 
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
                initialMode={authMode}
                isBusiness={true}
            />
        </>
    );
}