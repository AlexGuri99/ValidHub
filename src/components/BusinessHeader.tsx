"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AuthModal from './AuthModal';
import { createClient } from '@/utils/supabase/client';
import { User } from '@supabase/supabase-js';
import Image from 'next/image';
import { Settings, LogOut, Bell, LayoutDashboard, Star } from "lucide-react";

interface HeaderProps {
    activeTab?: string;
    onTabChange?: (tabName: string) => void;
    user: User | null;
}

export default function BusinessHeader({ activeTab, onTabChange, user }: HeaderProps) {
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"login" | "register">("login");
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const pathname = usePathname();
    const supabase = createClient();

    const openAuth = (mode: "login" | "register") => {
        setAuthMode(mode);
        setIsAuthOpen(true);
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        window.location.href = "/";
    };

    const getUserName = () => {
        if (!user || !user.email) return "User";
        return user.email.split('@')[0];
    };

    // Navigation Logic
    const isDev = process.env.NODE_ENV === "development";
    const businessHost = isDev ? "http://business.localhost:3000" : "https://business.validhub.net";
    const dashboardUrl = `${businessHost}/dashboard`;

    // Only show these tabs on the landing page, not inside the dashboard app
    const showTabs = pathname === '/' || pathname === '/business';

    const tabs = [
        { name: 'Company', href: '#company' },
        { name: 'Pricing', href: '#pricing' },
        { name: 'Resources', href: '#' },
    ];

    const handleNavClick = (name: string, href: string) => {
        if (onTabChange) onTabChange(name);
        if (href.startsWith('#')) {
            const element = document.getElementById(href.substring(1));
            if (element) element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Logo Click Handler (Forces reload if already on business home)
    const handleLogoClick = (e: React.MouseEvent) => {
        if (pathname === '/' || pathname === '/business') {
            e.preventDefault();
            window.location.href = businessHost;
        }
    };

    return (
        <>
            <header className="fixed top-6 left-0 right-0 z-[100] px-4 sm:px-8">
                <div className="max-w-7xl mx-auto bg-slate-900/95 backdrop-blur-xl border border-white/10 shadow-xl rounded-2xl px-8 py-4 flex items-center justify-between">
                    
                    {/* LEFT: Logo */}
                    <a 
                        href={businessHost} 
                        onClick={handleLogoClick}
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

                    {/* CENTER: Navigation (Only for Landing Page & Guests) */}
                    {!user && showTabs && (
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
                            <div className="flex items-center gap-4">
                                {/* If we are on the landing page, show "Go to Dashboard" */}
                                {showTabs ? (
                                    <a 
                                        href={dashboardUrl}
                                        className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-white text-slate-900 font-bold rounded-xl hover:bg-indigo-50 transition-all shadow-lg text-sm"
                                    >
                                        <LayoutDashboard className="w-4 h-4" />
                                        Dashboard
                                    </a>
                                ) : null}

                                <div className="relative">
                                    {/* User Menu Button */}
                                    <button 
                                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                                        className="flex items-center gap-3 bg-white/10 hover:bg-white/20 pl-2 pr-4 py-1.5 rounded-xl border border-white/10 transition-all"
                                    >
                                        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                                            {user.email?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex flex-col items-start">
                                            <span className="text-[12px] text-indigo-300 font-bold uppercase tracking-wider">Account</span>
                                            <span className="text-sm font-bold text-white leading-none max-w-[80px] truncate">{user.email?.split('@')[0]}</span>
                                        </div>
                                    </button>

                                    {/* Dropdown Menu */}
                                    {isMenuOpen && (
                                        <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-white/10 rounded-xl shadow-2xl py-2 animate-in fade-in slide-in-from-top-2 overflow-hidden z-50">
                                            <div className="px-4 py-3 border-b border-white/10 mb-2">
                                                <p className="text-xs text-slate-400 uppercase tracking-wider font-bold mb-0.5">Signed in as</p>
                                                <p className="text-sm font-bold text-white truncate">{user.email}</p>
                                            </div>

                                            <a href={dashboardUrl} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors">
                                                <LayoutDashboard className="w-4 h-4" /> Dashboard
                                            </a>
                                            
                                            {/* Note: In production, these should link to actual pages */}
                                            <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors text-left">
                                                <Settings className="w-4 h-4" /> Settings
                                            </button>

                                            <div className="my-1 h-px bg-white/5 mx-2" />

                                            <button 
                                                onClick={handleSignOut}
                                                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left"
                                            >
                                                <LogOut className="w-4 h-4" /> Sign out
                                            </button>
                                        </div>
                                    )}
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
                                <button 
                                    onClick={() => openAuth('register')}
                                    className="px-5 py-2 text-normal font-bold text-white bg-indigo-600 border border-indigo-500/50 rounded-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 transition-all active:scale-95"
                                >
                                    Get Started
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