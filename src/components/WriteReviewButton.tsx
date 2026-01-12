"use client";

import { useState } from "react";
import WriteReviewModal from "./WriteReviewModal";

interface Props {
  businessId: string;
  businessName: string;
}

export default function WriteReviewButton({ businessId, businessName }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
      >
         Write a Review
      </button>

      <WriteReviewModal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        businessId={businessId}
        businessName={businessName}
      />
    </>
  );
}