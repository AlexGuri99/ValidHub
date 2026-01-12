"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AuthModal from './AuthModal';
import { createClient } from '@/utils/supabase/client';
import { User } from '@supabase/supabase-js';
import Image from 'next/image';

interface HeaderProps {
    activeTab: string;
    onTabChange: (tabName: string) => void;
}

export default function Header({ activeTab, onTabChange }: HeaderProps) {
    // Auth & UI State
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"login" | "register">("login");
    const [user, setUser] = useState<User | null>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const supabase = createClient();

    // Check for user session on mount
    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        checkUser();
    }, []);

    const openAuth = (mode: "login" | "register") => {
        setAuthMode(mode);
        setIsAuthOpen(true);
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        window.location.reload();
    };

    // Helper to get username from email (e.g. test@gmail.com -> test)
    const getUserName = () => {
        if (!user || !user.email) return "User";
        return user.email.split('@')[0];
    };

    const tabs = [
        { name: 'Review', href: '#' },
        { name: 'Blog', href: '#' },
        { name: 'For Businesses', href: '/business' },
    ];

    return (
        <>
            <header className="fixed top-6 left-0 right-0 z-50 px-4 sm:px-8">
                <div className="max-w-7xl mx-auto bg-black/60 backdrop-blur-xl border border-white/10 shadow-xl rounded-2xl px-8 py-4 flex items-center justify-between">
                    {/* LEFT: Logo */}
                    <Link href="/" className="flex items-center space-x-3 min-w-max hover:opacity-80 transition-opacity">
                        <div className="relative h-12 w-12 rounded-lg shadow-lg shadow-blue-500/20 overflow-hidden">
                            <Image
                                src="/validhub2.svg" 
                                alt="ValidHub Logo"
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div>
                            <span className="text-3xl font-bold text-white tracking-tight">ValidHub</span>
                            <p className="text-xs text-gray-300">Unbiased & Verified Reviews</p>
                        </div>
                    </Link>
                    {/* CENTER: Navigation */}
                    <nav className="hidden md:flex items-center space-x-1 absolute left-1/2 transform -translate-x-1/2">
                        {tabs.map((tab) => {
                            if (tab.name === 'For Businesses') {
                                return (
                                    <Link
                                        key={tab.name}
                                        href={tab.href}
                                        className="px-4 py-2 text-normal font-medium rounded-lg transition-all text-gray-300 hover:text-white hover:bg-white/10"
                                    >
                                        {tab.name}
                                    </Link>
                                );
                            }
                            return (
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
                            );
                        })}
                    </nav>
                    {/* RIGHT: Actions */}
                    <div className="flex items-center gap-4">
                        {user ? (
                            // --- LOGGED IN STATE ---
                            <div className="flex items-center gap-4">
                                <span className="hidden sm:block text-normal font-bold text-white">
                                    {getUserName()}
                                </span>

                                <div className="relative">
                                    {/* Hamburger Button */}
                                    <button
                                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                                        className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors border border-white/10"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                                        </svg>
                                    </button>

                                    {/* Dropdown Menu */}
                                    {isMenuOpen && (
                                        <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-white/10 rounded-xl shadow-2xl py-2 animate-in fade-in slide-in-from-top-2 overflow-hidden z-50">
                                            <div className="px-4 py-2 border-b border-white/10 mb-2">
                                                <p className="text-sm text-slate-400">Signed in as</p>
                                                <p className="text-sm font-bold text-white truncate">{user.email}</p>
                                            </div>
                                            <Link href="/reviews" className="block px-4 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors">
                                                My reviews
                                            </Link>
                                            <Link href="/settings" className="block px-4 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition-colors">
                                                Settings
                                            </Link>
                                            <button
                                                onClick={handleSignOut}
                                                className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                                            >
                                                Sign out
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            // --- LOGGED OUT STATE ---
                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={() => openAuth('login')}
                                    className="px-5 py-2 text-normal font-bold text-white hover:text-blue-400 transition-all"
                                >
                                    Log in
                                </button>
                                <button
                                    onClick={() => openAuth('register')}
                                    className="px-5 py-2 text-normal font-bold text-white bg-blue-600 border border-blue-500/50 rounded-xl shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all active:scale-95"
                                >
                                    Get Started
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>
            <AuthModal
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
                initialMode={authMode}
            />
        </>
    );
}