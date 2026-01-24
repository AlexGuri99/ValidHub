"use client";

import { useState, useEffect } from "react";
import { login, signup } from "@/app/auth/actions";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode: "login" | "register";
  isBusiness?: boolean;
}

export default function AuthModal({ isOpen, onClose, initialMode, isBusiness = false }: AuthModalProps) {
  const [mode, setMode] = useState(initialMode);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMsg(null);
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    }
  }, [isOpen, initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);
    
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    formData.append("redirectUrl", `${origin}/auth/callback`);

    // Determine the role for this specific modal instance
    const role = isBusiness ? 'business' : 'consumer';

    try {
      if (mode === "login") {
        // --- UPDATED: Pass the expected role to login ---
        const res = await login(formData, role);
        
        if (res?.error) {
          setErrorMsg(res.error);
        } else {
          onClose();
          window.location.reload();
        }
      } else {
        // Registration Logic
        if (password !== confirmPassword) {
          setErrorMsg("Passwords do not match");
          setIsLoading(false);
          return;
        }
        if (password.length < 6) {
          setErrorMsg("Password must be at least 6 characters");
          setIsLoading(false);
          return;
        }
        
        // --- Pass the role to signup ---
        const res = await signup(formData, role);
        
        if (res?.error) {
          setErrorMsg(res.error);
        } else {
          onClose();
          window.location.reload();
        }
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      <div className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-8 overflow-hidden animate-in fade-in zoom-in-95">
        
        {/* Decorative Line */}
        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
            isBusiness ? "from-indigo-500 to-purple-500" : "from-blue-500 to-indigo-500"
        }`} />

        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-white">
            {mode === "login" 
                ? (isBusiness ? "Business Login" : "Welcome Back")
                : (isBusiness ? "Create Business Account" : "Create Account")
            }
          </h2>
          <p className="text-sm text-gray-400 mt-2">
            {mode === "login" 
              ? "Enter your credentials to access your account." 
              : (isBusiness 
                  ? "Claim your company profile and manage reviews." 
                  : "Join the first immutable review platform.")
            }
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-bold text-center">
            {errorMsg}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>

          {/* --- NEW SECTION: Verification Tip --- */}
          {isBusiness && mode === "register" && (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 flex gap-3 items-start animate-in fade-in slide-in-from-top-2">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-green-400 shrink-0 mt-0.5">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div className="text-xs text-green-200/80 leading-relaxed">
                <span className="font-bold text-green-400 block mb-0.5">Faster Verification</span>
                Use an email matching your website domain (e.g. <span className="font-mono text-green-300">john@example.com</span>) to get verified instantly.
              </div>
            </div>
          )}
          
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                {isBusiness ? "Work Email" : "Email"}
            </label>
            <input 
              type="email" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isBusiness ? "name@company.com" : "you@example.com"}
              className="w-full bg-black/40 border border-white/10 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-black/40 border border-white/10 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-600"
            />
          </div>

          {mode === "register" && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Confirm Password</label>
              <input 
                type="password" 
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/40 border border-white/10 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-gray-600"
              />
            </div>
          )}

          <button 
            disabled={isLoading}
            className={`w-full text-white py-3.5 rounded-xl font-bold shadow-lg transition-all active:scale-95 mt-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                isBusiness 
                ? "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/20" 
                : "bg-blue-600 hover:bg-blue-500 shadow-blue-600/20"
            }`}
          >
            {isLoading ? "Processing..." : (mode === "login" ? "Sign In" : "Get Started")}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button onClick={() => setMode("register")} className="text-blue-400 hover:text-blue-300 font-bold transition-colors">
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button onClick={() => setMode("login")} className="text-blue-400 hover:text-blue-300 font-bold transition-colors">
                Log in
              </button>
            </>
          )}
        </div>
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}