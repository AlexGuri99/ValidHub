"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { MessageSquare, Reply, Star, Loader2 } from "lucide-react";
import { replyToReview } from "@/app/actions/replyToReview";

interface Props {
    businessId: string;
}

// Helper: Consistent Date Formatter
const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const day = date.getUTCDate();
  const month = date.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
  const year = date.getUTCFullYear();
  
  return `${day}-${month}-${year}`;
};

export default function ReviewsManager({ businessId }: Props) {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Reply State
    const [replyingTo, setReplyingTo] = useState<string | null>(null);
    const [replyText, setReplyText] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const supabase = createClient();

    const fetchReviews = async () => {
        const { data } = await supabase
            .from('reviews')
            .select(`
                *,
                profiles ( username )
            `)
            .eq('business_id', businessId)
            .order('created_at', { ascending: false });
        
        if (data) {
            setReviews(data);

            // 👇 LOGIC: Identify unviewed reviews and mark them as read in DB
            const unviewedIds = data.filter((r: any) => !r.viewed).map((r: any) => r.id);
            
            if (unviewedIds.length > 0) {
                // We fire this update silently. The UI still shows "NEW" because 
                // we set the state with the original data where viewed=false.
                // Next time they refresh, the badge will be gone.
                await supabase
                    .from('reviews')
                    .update({ viewed: true })
                    .in('id', unviewedIds);
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchReviews();
    }, [businessId]);

    const handleSubmitReply = async (reviewId: string) => {
        if (!replyText.trim()) return;
        setIsSubmitting(true);

        const res = await replyToReview(reviewId, replyText);
        
        if (res.success) {
            setReplyText("");
            setReplyingTo(null);
            fetchReviews();
        } else {
            alert(res.error);
        }
        setIsSubmitting(false);
    };

    if (loading) return <div className="p-8 text-center text-slate-400">Loading reviews...</div>;

    return (
        <div className="w-full space-y-6 animate-in fade-in zoom-in-95 duration-300">
            <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-900 mb-2">Manage Reviews</h2>
                <p className="text-slate-500">Respond to your customers to build trust.</p>
            </div>

            {reviews.length === 0 ? (
                <div className="p-12 bg-white border border-slate-200 rounded-2xl text-center text-slate-400">
                    <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No reviews yet.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {reviews.map((review) => (
                        <div key={review.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                            
                            {/* 👇 NEW BADGE */}
                            {!review.viewed && (
                                <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl shadow-sm z-10 pointer-events-none">
                                    NEW
                                </div>
                            )}
                            
                            {/* Review Header */}
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500">
                                        {review.is_anonymous ? 'A' : (review.profiles?.username?.[0].toUpperCase() || 'U')}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-slate-900">
                                                {review.is_anonymous ? "Anonymous User" : review.profiles?.username || "User"}
                                            </span>
                                            {/* Verification Badge */}
                                            {review.verification_type === 'gold' && (
                                                <span className="text-[10px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded border border-yellow-200 font-bold">Gold</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1 mt-0.5">
                                            <div className="flex text-yellow-400">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} className={`w-3 h-3 ${i < review.rating ? "fill-current" : "text-slate-200"}`} />
                                                ))}
                                            </div>
                                            <span className="text-xs text-slate-400 ml-2">
                                                {formatDate(review.created_at)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Content */}
                            <p className="text-slate-700 mb-6 leading-relaxed">
                                {review.content}
                            </p>

                            {/* Reply Section */}
                            {review.reply_content ? (
                                // EXISTING REPLY
                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 ml-4 md:ml-8 relative">
                                    <div className="absolute top-4 left-0 -ml-4 md:-ml-8 w-4 md:w-8 h-8 border-l-2 border-b-2 border-slate-200 rounded-bl-xl"></div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-bold rounded uppercase tracking-wider">
                                            Your Reply
                                        </div>
                                        <span className="text-xs text-slate-400">
                                            {formatDate(review.replied_at)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-600 break-words whitespace-pre-wrap">
                                        {review.reply_content}
                                    </p>
                                </div>
                            ) : (
                                // REPLY ACTION
                                <>
                                    {replyingTo === review.id ? (
                                        <div className="ml-4 md:ml-8 mt-4 animate-in fade-in slide-in-from-top-2">
                                            <textarea 
                                                value={replyText}
                                                onChange={(e) => setReplyText(e.target.value)}
                                                placeholder="Write a professional response..."
                                                className="w-full p-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-3 text-sm min-h-[100px]"
                                                autoFocus
                                            />
                                            <div className="flex gap-3">
                                                <button 
                                                    onClick={() => handleSubmitReply(review.id)}
                                                    disabled={isSubmitting || !replyText}
                                                    className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-500 disabled:opacity-50 flex items-center gap-2"
                                                >
                                                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin"/> : <Reply className="w-4 h-4" />}
                                                    Post Reply
                                                </button>
                                                <button 
                                                    onClick={() => setReplyingTo(null)}
                                                    className="px-4 py-2 text-slate-500 text-sm font-bold hover:text-slate-700"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button 
                                            onClick={() => {
                                                setReplyingTo(review.id);
                                                setReplyText("");
                                            }}
                                            className="text-sm font-bold text-indigo-600 hover:text-indigo-500 flex items-center gap-2 mt-4"
                                        >
                                            <Reply className="w-4 h-4" />
                                            Reply to customer
                                        </button>
                                    )}
                                </>
                            )}

                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}