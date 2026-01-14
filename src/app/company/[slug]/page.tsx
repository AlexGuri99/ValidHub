import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import { Afacad_Flux } from "next/font/google";
import WriteReviewButton from "@/components/WriteReviewButton";
import { BadgeCheck, Ghost } from "lucide-react";

const afacad = Afacad_Flux({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

// 1. Add 'size' to the props
const StarRating = ({ rating, size = "w-6 h-6" }: { rating: number, size?: string }) => {
  const score = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const fillAmount = Math.max(0, Math.min(1, score - (starIndex - 1)));

        return (
          // 2. Apply the dynamic size class here to the wrapper
          <div key={starIndex} className={`relative ${size}`}>

            {/* Background Star: Set to w-full h-full to fill the wrapper */}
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
              {/* FIX: Use `size` instead of `w-full h-full` to prevent shrinking */}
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

  const { data: company, error: companyError } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .single();

  if (companyError || !company) {
    notFound();
  }

  // UPDATED QUERY: 
  const { data: reviews } = await supabase
    .from("reviews")
    .select(`
        *, 
        profiles (username) 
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
      <div className="bg-white border-b border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 py-10 sm:px-8">
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">

            {/* Logo + Text Column */}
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

                {/* 1. Name + Badge */}
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  {company.name}
                  <div className="group relative flex items-center">
                    <BadgeCheck className="w-6 h-6 text-white fill-blue-500 cursor-help" />
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-max px-3 py-1.5 bg-slate-900 text-white text-xs rounded-md shadow-xl opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 pointer-events-none z-10">
                      Claimed and verified profile
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
                    </div>
                  </div>
                </h1>

                {/* 2. Link (Stacked below Name) */}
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
                {/* 3. Ratings (Stacked below Link) */}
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
            {/* Button Column */}
            <div className="flex flex-col gap-3 w-full md:w-auto">
              <WriteReviewButton
                businessId={company.id}
                businessName={company.name}
              />
            </div>
          </div>
        </div>
      </div>
      {/* CONTENT GRID */}
      <div className="max-w-7xl mx-auto px-6 py-3 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* LEFT COL: Reviews Stream */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between pb-6 border-b border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900">Reviews</h2>
            </div>

            <div className="space-y-6">
              {reviewList.length > 0 ? reviewList.map((review: any) => (
                <div key={review.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    {/* ... inside map((review) => ... */}

                    <div className="flex items-center gap-3">
                      {/* AVATAR CIRCLE */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-normal ${review.is_anonymous
                          ? "bg-slate-100 text-slate-400" // Ghost Style
                          : "bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600" // Normal Style
                        }`}>
                        {review.is_anonymous ? (
                          <Ghost className="w-6 h-6" /> // 
                        ) : (
                          review.profiles?.username ? review.profiles.username.charAt(0).toUpperCase() : "U"
                        )}
                      </div>

                      {/* NAME & DATE */}
                      <div>
                        <h4 className="font-bold text-slate-900 text-normal">
                          {review.is_anonymous
                            ? "Anonymous Reviewer"
                            : (review.profiles?.username || "Anonymous User")
                          }
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span>{new Date(review.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    {/* Reuse StarRating Component */}
                    <StarRating rating={review.rating} />
                  </div>

                  <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                    "{review.content}"
                  </p>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {review.verification_type === 'gold' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                          Blockchain Verified
                        </span>
                      )}
                      {review.verification_type === 'silver' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                          Verified Customer
                        </span>
                      )}
                      {review.verification_type === 'none' && (
                        <span className="text-xs text-slate-400 italic">Unverified</span>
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
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">About the company</h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                {company.description || "No description available."}
              </p>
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