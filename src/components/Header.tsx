"use client";

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import AuthModal from './AuthModal';

interface HeaderProps {
    activeTab: string;
    onTabChange: (tabName: string) => void;
}

export default function Header({ activeTab, onTabChange }: HeaderProps) {
    // 1. Add state for the modal
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"login" | "register">("login");

    const openAuth = (mode: "login" | "register") => {
        setAuthMode(mode);
        setIsAuthOpen(true);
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
                    
                    {/* LEFT: Logo (Now Clickable) */}
                    <Link href="/" className="flex items-center space-x-3 min-w-max hover:opacity-80 transition-opacity">
                        <div className="relative h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <span className="text-white font-bold text-xl">VH</span>
                        </div>
                        <div>
                            <span className="text-2xl font-bold text-white tracking-tight">ValidHub</span>
                            <p className="text-xs text-gray-400">Unbiased & Verified Reviews</p>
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
                                        className="px-4 py-2 text-sm font-medium rounded-lg transition-all text-gray-300 hover:text-white hover:bg-white/10"
                                    >
                                        {tab.name}
                                    </Link>
                                );
                            }
                            return (
                                <button
                                    key={tab.name}
                                    onClick={() => onTabChange(tab.name)}
                                    className={`px-4 py-2 text-normal font-medium rounded-lg transition-all ${
                                        activeTab === tab.name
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
                    <div className="flex items-center space-x-4">
                        {/* 2. Connect Login Button */}
                        <button 
                            onClick={() => openAuth('login')}
                            className="px-5 py-2 text-normal font-bold text-white hover:text-blue-400 transition-all"
                        >
                            Log in
                        </button>
                        {/* 3. Connect Register Button */}
                        <button 
                            onClick={() => openAuth('register')}
                            className="px-5 py-2 text-normal font-bold text-white bg-blue-600 border border-blue-500/50 rounded-xl shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-all active:scale-95"
                        >
                            Get Started
                        </button>
                    </div>
                </div>
            </header>

            {/* 4. Render the Modal outside the header container */}
            <AuthModal 
                isOpen={isAuthOpen} 
                onClose={() => setIsAuthOpen(false)} 
                initialMode={authMode} 
            />
        </>
    );
}