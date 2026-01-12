"use client";

import { useState } from "react";
import { updateEmail, updatePassword, deleteAccount } from "@/app/settings/actions";
import { createClient } from "@/utils/supabase/client";
import ActionModal, { ActionType } from "./ActionModal"; // Import the new modal

export default function SettingsButtons() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  
  // State for the Modal
  const [modalType, setModalType] = useState<ActionType>(null);
  
  const supabase = createClient();

  // 1. Unified Handler for Modal Submissions
  const handleModalSubmit = async (inputValue: string) => {
    setLoading(true);
    setMessage(null);

    let res;

    try {
      if (modalType === 'email') {
        res = await updateEmail(inputValue);
      } else if (modalType === 'password') {
        res = await updatePassword(inputValue);
      } else if (modalType === 'delete') {
        res = await deleteAccount();
        if (res.success) {
             // Redirect immediately on success since user is signed out
             window.location.href = "/";
             return;
        }
      }

      if (res?.error) {
        setMessage({ type: 'error', text: res.error });
      } else if (res?.success && typeof res.success === 'string') {
        setMessage({ type: 'success', text: res.success });
      }

    } catch (err) {
      setMessage({ type: 'error', text: "An unexpected error occurred." });
    } finally {
      setLoading(false);
      setModalType(null); // Close modal
    }
  };

  return (
    <div className="space-y-4">
      {/* Feedback Message */}
      {message && (
        <div className={`p-3 rounded-xl text-sm font-bold text-center animate-in fade-in slide-in-from-top-2 ${
          message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'
        }`}>
          {message.text}
        </div>
      )}

      {/* Buttons - Now they just open the modal */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button 
          onClick={() => setModalType('email')}
          className="flex-1 px-5 py-3 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-bold rounded-xl transition-all shadow-sm"
        >
          Change Email
        </button>
        <button 
          onClick={() => setModalType('password')}
          className="flex-1 px-5 py-3 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-bold rounded-xl transition-all shadow-sm"
        >
          Change Password
        </button>
      </div>
      
      <button 
        onClick={() => setModalType('delete')}
        className="w-full px-5 py-3 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        Delete Account
      </button>

      {/* The Modal Component */}
      <ActionModal 
        isOpen={!!modalType}
        type={modalType}
        onClose={() => setModalType(null)}
        onSubmit={handleModalSubmit}
        isLoading={loading}
      />
    </div>
  );
}