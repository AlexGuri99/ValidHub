"use client";

import { useState, useEffect } from "react";

export type ActionType = "email" | "password" | "delete" | null;

interface ActionModalProps {
  isOpen: boolean;
  type: ActionType;
  onClose: () => void;
  onSubmit: (value: string) => Promise<void>;
  isLoading: boolean;
}

export default function ActionModal({ isOpen, type, onClose, onSubmit, isLoading }: ActionModalProps) {
  const [inputValue, setInputValue] = useState("");
  const [confirmValue, setConfirmValue] = useState(""); // New State for confirmation
  const [error, setError] = useState<string | null>(null); // Local validation error

  // Reset inputs when modal opens
  useEffect(() => {
    if (isOpen) {
      setInputValue("");
      setConfirmValue("");
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen || !type) return null;

  // Configuration based on type
  const config = {
    email: {
      title: "Update Email Address",
      description: "Enter your new email address. You will receive a confirmation link.",
      placeholder: "new@example.com",
      inputType: "email",
      buttonText: "Update Email",
      buttonColor: "bg-blue-600 hover:bg-blue-500",
      showInput: true,
      showConfirm: false // Flag for second input
    },
    password: {
      title: "Change Password",
      description: "Enter a new secure password (minimum 6 characters).",
      placeholder: "New password",
      inputType: "password",
      buttonText: "Update Password",
      buttonColor: "bg-blue-600 hover:bg-blue-500",
      showInput: true,
      showConfirm: true // Flag for second input
    },
    delete: {
      title: "Delete Account",
      description: "Are you sure? This action is permanent and cannot be undone. All your data will be lost.",
      placeholder: "",
      inputType: "text",
      buttonText: "Yes, Delete My Account",
      buttonColor: "bg-red-600 hover:bg-red-500",
      showInput: false,
      showConfirm: false
    }
  }[type];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 1. Password Confirmation Check
    if (type === 'password') {
        if (inputValue !== confirmValue) {
            setError("Passwords do not match.");
            return;
        }
        if (inputValue.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }
    }

    onSubmit(inputValue);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={!isLoading ? onClose : undefined}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        <h3 className={`text-xl font-bold mb-2 ${type === 'delete' ? 'text-red-600' : 'text-slate-900'}`}>
            {config.title}
        </h3>
        
        <p className="text-sm text-slate-500 mb-6">
            {config.description}
        </p>

        {/* Local Validation Error */}
        {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm font-bold rounded-xl border border-red-100 text-center">
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {config.showInput && (
            <input
              type={config.inputType}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={config.placeholder}
              required
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-4 py-3 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-400"
              autoFocus
            />
          )}

          {/* CONFIRM PASSWORD INPUT */}
          {config.showConfirm && (
            <input
              type="password"
              value={confirmValue}
              onChange={(e) => setConfirmValue(e.target.value)}
              placeholder="Confirm new password"
              required
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-4 py-3 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-slate-400"
            />
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className={`flex-1 px-4 py-3 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${config.buttonColor}`}
            >
              {isLoading ? "Processing..." : config.buttonText}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}