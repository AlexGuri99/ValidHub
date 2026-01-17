"use client";

import { useState } from "react";
import WriteReviewModal, { BusinessData } from "./WriteReviewModal"; // Import BusinessData type
import AuthModal from "./AuthModal";
import { createClient } from "@/utils/supabase/client";

interface WriteReviewButtonProps {
  business: BusinessData; // <--- CHANGED: Accepts full business object
  hasReviewed: boolean;
}

export default function WriteReviewButton({ 
  business, 
  hasReviewed 
}: WriteReviewButtonProps) {
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const supabase = createClient();

  const handleClick = async () => {
    if (hasReviewed) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    setIsReviewOpen(true);
  };

  return (
    <>
      <button
        onClick={handleClick}
        disabled={hasReviewed}
        className={`
          flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/10 transition-all active:scale-95
          ${hasReviewed 
            ? "bg-slate-200 text-slate-500 cursor-not-allowed border border-slate-300 shadow-none" 
            : "bg-blue-600 hover:bg-blue-500 text-white hover:shadow-blue-500/25"
          }
        `}
      >
        {hasReviewed ? (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Review Submitted
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Write a Review
          </>
        )}
      </button>

      <WriteReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        business={business} // <--- PASS FULL OBJECT
      />
      
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        initialMode="login"
      />
    </>
  );
}