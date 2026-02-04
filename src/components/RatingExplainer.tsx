"use client";

import { useState, useEffect } from "react";
import { HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function RatingExplainer() {
  const [isOpen, setIsOpen] = useState(false);
  const [starStep, setStarStep] = useState(0);

  // Animation Loop: Fills stars 1 to 5, then resets
  useEffect(() => {
    if (!isOpen) {
      setStarStep(0);
      return;
    }

    const interval = setInterval(() => {
      setStarStep((prev) => (prev >= 5 ? 0 : prev + 1));
    }, 400); // Speed of filling

    return () => clearInterval(interval);
  }, [isOpen]);

  return (
    <div className="relative flex justify-center md:justify-end mt-2">
      <button
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        // Accessible click toggle for mobile
        onClick={() => setIsOpen(!isOpen)}
        className="text-xs text-slate-400 underline decoration-slate-300 underline-offset-2 hover:text-blue-600 transition-colors flex items-center gap-1.5 cursor-help"
      >
        <HelpCircle className="w-3 h-3" />
        How does the rating work?
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full right-0 mt-3 w-64 bg-white border border-slate-200 shadow-xl rounded-xl p-5 z-50 pointer-events-none"
          >
            {/* The Arrow tip */}
            <div className="absolute -top-1.5 right-8 w-3 h-3 bg-white border-t border-l border-slate-200 transform rotate-45"></div>

            {/* Stars Animation */}
            <div className="flex justify-center gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="relative w-5 h-5">
                  {/* Background Star (Empty) */}
                  <svg className="w-full h-full text-slate-200 fill-current absolute inset-0" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  {/* Foreground Star (Filled - Animated) */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{
                      opacity: i <= starStep ? 1 : 0,
                      scale: i <= starStep ? 1.2 : 0.8 // Pop effect
                    }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 text-yellow-400"
                  >
                    <svg className="w-full h-full fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </motion.div>
                </div>
              ))}
            </div>

            <div className="text-center">
              <p className="text-sm text-slate-800 font-bold mb-1">Weighted Verification</p>
              <p className="text-[13px] text-slate-500 leading-relaxed">
                Every review is verified. Gold (ZK) proofs carry <strong>100% weight</strong>, while Silver (AI) analysis carries <strong>75% weight</strong>.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}