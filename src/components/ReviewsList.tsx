"use client";

import { useState, useRef, useEffect } from "react";
import { BadgeCheck, Ghost, CornerDownRight, ChevronDown, Filter } from "lucide-react";

// Helper: Consistent Date Formatter (dd-MMM-yyyy)
// This prevents hydration errors by ensuring the output is exactly the same on server & client.
const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  
  // Use UTC to avoid timezone mismatches between Server (UTC) and Client (Local)
  const day = date.getUTCDate();
  const month = date.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
  const year = date.getUTCFullYear();
  
  return `${day}-${month}-${year}`;
};

// Helper Star Component
const StarRating = ({ rating, size = "w-4 h-4" }: { rating: number, size?: string }) => {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          className={`${size} ${i <= rating ? "text-yellow-400 fill-current" : "text-slate-200 fill-current"}`}
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
};

interface ReviewsListProps {
  reviews: any[];
  companyName: string;
}

type SortOption = 'newest' | 'oldest' | 'rating_high' | 'rating_low';

export default function ReviewsList({ reviews: initialReviews, companyName }: ReviewsListProps) {
  const [sort, setSort] = useState<SortOption>('newest');
  const [isFilterOpen, setIsFilterOpen] = useState(false); // Fix: Controlled state for dropdown
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown if clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setIsFilterOpen(false);
        }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sort Logic
  const sortedReviews = [...initialReviews].sort((a, b) => {
    switch (sort) {
      case 'newest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'oldest':
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'rating_high':
        return b.rating - a.rating;
      case 'rating_low':
        return a.rating - b.rating;
      default:
        return 0;
    }
  });

  const sortLabel = {
      newest: "Newest",
      oldest: "Oldest",
      rating_high: "Highest Rating",
      rating_low: "Lowest Rating"
  };

  return (
    <div className="lg:col-span-2 space-y-6">
      
      {/* HEADER WITH FILTER */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900">Reviews</h2>
        
        {/* Filter Dropdown (Fixed with Click Handler) */}
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
                <Filter className="w-4 h-4 text-slate-400" />
                <span className="hidden sm:inline">Sort by:</span>
                <span className="text-indigo-600">{sortLabel[sort]}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isFilterOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                    <button onClick={() => { setSort('newest'); setIsFilterOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 text-slate-700">Newest First</button>
                    <button onClick={() => { setSort('oldest'); setIsFilterOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 text-slate-700">Oldest First</button>
                    <div className="h-px bg-slate-100 my-1"></div>
                    <button onClick={() => { setSort('rating_high'); setIsFilterOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 text-slate-700">Highest Rating</button>
                    <button onClick={() => { setSort('rating_low'); setIsFilterOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 text-slate-700">Lowest Rating</button>
                </div>
            )}
        </div>
      </div>

      {/* REVIEW LIST */}
      <div className="space-y-6">
        {sortedReviews.length > 0 ? sortedReviews.map((review: any) => (
          <div key={review.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                {/* AVATAR */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-normal ${review.is_anonymous
                  ? "bg-slate-100 text-slate-800" 
                  : "bg-gradient-to-br from-slate-200 to-slate-200 text-slate-800" 
                  }`}>
                  {review.is_anonymous ? (
                    <Ghost className="w-5 h-5" />
                  ) : (
                    review.profiles?.username ? review.profiles.username.charAt(0).toUpperCase() : "U"
                  )}
                </div>
                
                {/* NAME & INFO */}
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 text-normal">
                      {review.is_anonymous
                        ? "Anonymous Reviewer"
                        : (review.profiles?.username || "Anonymous User")
                      }
                    </h4>
                    {/* Review Count Badge */}
                    <span className="flex items-center gap-1 text-[12px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">
                      <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      {review.profiles?.reviews?.length ?? review.author_historical_review_count ?? 0} reviews
                    </span>
                  </div>
                  
                  {/* FIX 1: CREATION DATE */}
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                    <span>{formatDate(review.created_at)}</span>
                  </div>
                </div>
              </div>
              
              <StarRating rating={review.rating} />
            </div>

            <p className="text-slate-600 leading-relaxed text-sm md:text-base">
              {review.content}
            </p>

            {/* REPLY SECTION */}
            {review.reply_content && (
                <div className="mt-4 ml-4 md:ml-8 pl-4 border-l-2 border-indigo-100">
                    <div className="flex items-center gap-2 mb-1">
                        <CornerDownRight className="w-4 h-4 text-indigo-400" />
                        <span className="text-xs font-bold text-slate-900">{companyName} replied:</span>
                        
                        {/* FIX 2: REPLY DATE */}
                        <span className="text-xs text-slate-400">• {formatDate(review.replied_at)}</span>
                    </div>
                    <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg rounded-tl-none break-words whitespace-pre-wrap">
                        {review.reply_content}
                    </p>
                </div>
            )}

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {review.verification_type === 'gold' && (
                  <div className="group relative flex items-center">
                    <span className="cursor-help inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-yellow-100 text-yellow-700 text-xs font-bold border border-yellow-200">
                        <BadgeCheck className="w-3 h-3" />
                        Zero-Knowledge Verified
                    </span>
                  </div>
                )}
                {review.verification_type === 'silver' && (
                  <div className="group relative flex items-center">
                    <span className="cursor-help inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-100 text-purple-700 text-xs font-bold border border-purple-200">
                      Receipt Validated with AI
                    </span>
                  </div>
                )}
              </div>
              {review.blockchain_hash && (
                <div className="text-[10px] text-slate-300 font-mono flex items-center gap-1 cursor-pointer hover:text-blue-500 transition-colors">
                  Tx: {review.blockchain_hash.substring(0, 8)}...
                </div>
              )}
            </div>
          </div>
        )) : (
          <div className="p-8 text-center bg-slate-100 rounded-2xl border border-slate-200 border-dashed">
            <p className="text-slate-500">No reviews found matching your filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}