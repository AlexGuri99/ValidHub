import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import { Afacad_Flux } from "next/font/google";
import WriteReviewButton from "@/components/WriteReviewButton";
import { BadgeCheck, Ghost, Mail, CornerDownRight } from "lucide-react";

const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

// 1. StarRating Component with 'size' fix
const StarRating = ({ rating, size = "w-6 h-6" }: { rating: number, size?: string }) => {
  const score = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const fillAmount = Math.max(0, Math.min(1, score - (starIndex - 1)));

        return (
          <div key={starIndex} className={`relative ${size}`}>
            {/* Background Star */}
            <svg
              className="w-full h-full text-slate-200 absolute top-0 left-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>

            {/* Foreground Star (The Filled Part) */}
            <div
              className="absolute top-0 left-0 h-full overflow-hidden"
              style={{ width: `${fillAmount * 100}%` }}
            >
              <svg
                className={`${size} text-yellow-400`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  // 1. Get Current User
  const { data: { user } } = await supabase.auth.getUser();

  const { data: company, error: companyError } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .single();

  if (companyError || !company) {
    notFound();
  }

  // 2. Check if User has ALREADY reviewed this company
  let hasReviewed = false;
  if (user) {
    const { count } = await supabase
      .from("reviews")
      .select("id", { count: 'exact', head: true })
      .eq("business_id", company.id)
      .eq("user_id", user.id);
    hasReviewed = (count || 0) > 0;
  }

  // 3. Fetch Reviews
  const { data: reviews } = await supabase
    .from("reviews")
    .select(`
      *, 
      author_historical_review_count,
      profiles (
          username,
          reviews (id) 
      ) 
  `)
    .eq("business_id", company.id)
    .order("created_at", { ascending: false });

  const reviewList = reviews || [];
  const reviewCount = reviewList.length;

  return (
    <main className={`${afacad.className} min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-200`}>
      <HeaderWrapper />
      <div className="h-24"></div>
      {/* HERO SECTION */}
      <div className="max-w-7xl mx-auto bg-white border border-slate-200 shadow-sm relative overflow-hidden rounded-2xl mt-6">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 blur-[100px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 py-8 sm:px-8">
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
            <div className="flex items-center gap-6">
              {/* Logo Box */}
              <div className="w-24 h-24 bg-white border border-slate-200 rounded-2xl shadow-lg flex items-center justify-center overflow-hidden p-2 relative z-10 flex-shrink-0">
                {company.logo ? (
                  <img src={company.logo} alt={`${company.name} Logo`} className="w-full h-full object-contain" />
                ) : (
                  <div className="text-3xl font-bold text-slate-300">{company.name.charAt(0)}</div>
                )}
              </div>
              {/* Text Info - VERTICAL STACK */}
              <div className="flex flex-col gap-1">
                {/* Name + Badge */}
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  {company.name}
                  <div className="group relative flex items-center">
                    <BadgeCheck className="w-6 h-6 text-white fill-blue-500 cursor-help" />
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-md shadow-xl opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 pointer-events-none z-10">
                      Claimed and verified profile
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
                    </div>
                  </div>
                </h1>
                {/* Link */}
                <a
                  href={`https://${company.domain}`}
                  target="_blank"
                  className="hover:text-blue-600 transition-colors flex items-center gap-1.5 font-medium text-slate-500 text-sm"
                >
                  {company.domain}
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
                {/* Ratings */}
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center justify-center w-12 h-12 bg-slate-900 text-white font-bold text-lg rounded-lg">
                    {Number(company.overall_rating || 0).toFixed(1)}
                  </div>
                  <div>
                    <StarRating rating={Number(company.overall_rating) || 0} />
                    <p className="text-sm text-slate-500 font-medium mt-0.5">{reviewCount} verified reviews</p>
                  </div>
                </div>

              </div>
            </div>
            {/* Write Review Button Column */}
            <div className="flex flex-col gap-3 w-full md:w-auto">
              <WriteReviewButton
                business={company}
                hasReviewed={hasReviewed}
              />
            </div>
          </div>
        </div>
      </div>
      {/* CONTENT GRID */}
      <div className="max-w-7xl mx-auto px-6 py-8 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* LEFT COL: Reviews Stream */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900">Reviews</h2>
            </div>
            <div className="space-y-6">
              {reviewList.length > 0 ? reviewList.map((review: any) => (
                <div key={review.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      {/* AVATAR: HANDLES GHOST OR INITIALS */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-normal ${review.is_anonymous
                        ? "bg-slate-100 text-slate-800" // Ghost Style
                        : "bg-gradient-to-br from-slate-200 to-slate-200 text-slate-800" // Normal Style
                        }`}>
                        {review.is_anonymous ? (
                          <Ghost className="w-5 h-5" />
                        ) : (
                          review.profiles?.username ? review.profiles.username.charAt(0).toUpperCase() : "U"
                        )}
                      </div>
                      {/* NAME & DATE */}
                      <div>
                        {/* 1. Wrap Name + Badge in a flex container so they sit side-by-side */}
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-normal">
                            {review.is_anonymous
                              ? "Anonymous Reviewer"
                              : (review.profiles?.username || "Anonymous User")
                            }
                          </h4>
                          {/* 2. Add the Badge here */}
                          <span className="flex items-center gap-1 text-[12px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">
                            <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            {/* Ensure you defined 'userTotalReviews' above in the map function */}
                            {review.profiles?.reviews?.length ??
                              review.author_historical_review_count ??
                              0} reviews
                          </span>
                        </div>
                        {/* Date remains below */}
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          <span>{new Date(review.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <StarRating rating={review.rating} />
                  </div>
                  <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                    {review.content}
                  </p>
                  {/* 👇 NEW: DISPLAY BUSINESS REPLY */}
                  {review.reply_content && (
                    <div className="mt-4 ml-4 md:ml-8 pl-4 border-l-2 border-indigo-100">
                      <div className="flex items-center gap-2 mb-1">
                        <CornerDownRight className="w-4 h-4 text-indigo-400" />
                        <span className="text-xs font-bold text-slate-900">{company.name} replied:</span>
                        <span className="text-xs text-slate-400">• {new Date(review.replied_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg rounded-tl-none">
                        {review.reply_content}
                      </p>
                    </div>
                  )}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {review.verification_type === 'gold' && (
                        <div className="group relative flex items-center">
                          <span className="cursor-help inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-yellow-100 text-yellow-700 text-xs font-bold border border-yellow-200">
                            Zero-Knowledge Verified
                          </span>
                          {/* Tooltip */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 px-3 py-2 bg-slate-900 text-white text-[12px] leading-tight text-center rounded-md shadow-xl opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 pointer-events-none z-10">
                            Cryptographically proven purchase authenticity that keeps your identity and data completely private.
                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
                          </div>
                        </div>
                      )}
                      {review.verification_type === 'silver' && (
                        <div className="group relative flex items-center">
                          <span className="cursor-help inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-100 text-purple-700 text-xs font-bold border border-purple-200">
                            Receipt Validated with AI
                          </span>
                          {/* Tooltip */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 px-3 py-2 bg-slate-900 text-white text-[12px] leading-tight text-center rounded-md shadow-xl opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 pointer-events-none z-10">
                            Purchase verified by analyzing an uploaded invoice or receipt using AI Forensic Analysis.
                            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
                          </div>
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
                  <p className="text-slate-500">No reviews yet. Be the first to review {company.name}!</p>
                </div>
              )}
            </div>
          </div>
          {/* RIGHT COL: Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
              <h3 className="text-normal font-bold text-slate-400 uppercase tracking-wider mb-4">About the company</h3>
              <p className="text-slate-600 text-normal leading-relaxed mb-6">
                {company.description || "No description available."}
              </p>
              {company.contact_email && (
                <div className="mb-6 pb-6 border-b border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Contact Info</h4>
                  <a
                    href={`mailto:${company.contact_email}`}
                    className="flex items-center gap-2 text-indigo-600 font-medium hover:underline text-sm"
                  >
                    <Mail className="w-4 h-4" />
                    {company.contact_email}
                  </a>
                </div>
              )}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <a href={`https://${company.domain}`} target="_blank" className="block w-full text-center py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-sm font-bold rounded-lg border border-slate-200 transition-colors">
                  Visit Website
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}