"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { createClient } from "@/utils/supabase/client";
import { X, Loader2, CheckCircle, Save } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  businessId: string;
}

interface Review {
  id: string;
  rating: number;
  content: string; // or 'text' depending on your schema
  created_at: string;
  profiles: { username: string } | null;
}

export default function WidgetConfigModal({ isOpen, onClose, businessId }: Props) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [mounted, setMounted] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen, businessId]);

  const fetchData = async () => {
    setIsLoading(true);
    
    // 1. Fetch all reviews for this business
    const { data: reviewsData } = await supabase
      .from('reviews')
      .select('id, rating, content, created_at, profiles(username)')
      .eq('business_id', businessId)
      .order('rating', { ascending: false }) // Show best first
      .order('created_at', { ascending: false });

    // 2. Fetch current settings to see what's already selected
    const { data: businessData } = await supabase
      .from('businesses')
      .select('widget_settings')
      .eq('id', businessId)
      .single();

    if (reviewsData) setReviews(reviewsData as unknown as Review[]);
    
    // Load saved selection if it exists
    const savedIds = businessData?.widget_settings?.featured_review_ids || [];
    setSelectedIds(savedIds);
    
    setIsLoading(false);
  };

  const toggleReview = (reviewId: string) => {
    if (selectedIds.includes(reviewId)) {
      setSelectedIds(prev => prev.filter(id => id !== reviewId));
    } else {
      if (selectedIds.length >= 5) {
        alert("You can only select up to 5 reviews for the carousel.");
        return;
      }
      setSelectedIds(prev => [...prev, reviewId]);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    // Save to the new JSONB column
    const { error } = await supabase
      .from('businesses')
      .update({
        widget_settings: { featured_review_ids: selectedIds }
      })
      .eq('id', businessId);

    setIsSaving(false);
    if (!error) {
      onClose();
    } else {
      alert("Failed to save settings.");
    }
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />

      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white z-10">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Configure Carousel</h3>
            <p className="text-xs text-slate-500">Select up to 5 reviews to display ({selectedIds.length}/5)</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mb-2" />
              <p className="text-sm">Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              No reviews found for your business yet.
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => {
                const isSelected = selectedIds.includes(review.id);
                return (
                  <div 
                    key={review.id}
                    onClick={() => toggleReview(review.id)}
                    className={`group relative p-4 rounded-xl border-2 transition-all cursor-pointer select-none ${
                      isSelected 
                        ? "bg-indigo-50 border-indigo-500 shadow-md" 
                        : "bg-white border-transparent shadow-sm hover:border-slate-300"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Rating & Date */}
                        <div className="flex items-center gap-2 mb-1">
                          <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <svg key={i} className={`w-3 h-3 ${i < review.rating ? "fill-current" : "text-slate-200 fill-current"}`} viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        
                        {/* Text */}
                        <p className="text-sm text-slate-700 font-medium line-clamp-2 leading-relaxed">
                          &quot;{review.content}&quot;
                        </p>
                        
                        {/* Author */}
                        <p className="text-xs text-slate-500 mt-2 font-bold">
                          - {review.profiles?.username || "Anonymous"}
                        </p>
                      </div>

                      {/* Checkbox Visual */}
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected 
                          ? "bg-indigo-600 border-indigo-600 text-white" 
                          : "border-slate-300 group-hover:border-slate-400"
                      }`}>
                        {isSelected && <CheckCircle className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-white z-10 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2 active:scale-95 disabled:opacity-70"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}