import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import { Afacad_Flux } from "next/font/google";
import WriteReviewButton from "@/components/WriteReviewButton";
import ReviewsList from "@/components/ReviewsList";
import RatingExplainer from "@/components/RatingExplainer";
import { BadgeCheck, Mail } from "lucide-react";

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

export default async function CompanyPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const supabase = await createClient();

  // Pagination Math (10 per page)
  const currentPage = Number(resolvedSearchParams?.page) || 1;
  const reviewsPerPage = 10;
  const from = (currentPage - 1) * reviewsPerPage;
  const to = from + reviewsPerPage - 1;

  // 1. Get Current User
  const { data: { user } } = await supabase.auth.getUser();

  const { data: company, error: companyError } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .single();

  if (companyError || !company || company.status !== 'active') {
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

  // 3. Fetch Reviews (with range and count)
  const { data: reviews, count: totalReviewsCount } = await supabase
    .from("reviews")
    .select(`
      *, 
      author_historical_review_count,
      profiles (
          username,
          reviews (id) 
      ) 
    `, { count: 'exact' }) // <-- We ask Supabase for the total count here
    .eq("business_id", company.id)
    .order("created_at", { ascending: false })
    .range(from, to); // <-- This limits it to 10 per page

  const reviewList = reviews || [];
  const totalPages = Math.ceil((totalReviewsCount || 0) / reviewsPerPage);

  return (
    <main className={`${afacad.className} min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-200`}>
      <HeaderWrapper />
      <div className="h-24"></div>
      {/* HERO SECTION */}
      {/* 1. Wrapper: Relative positioning context, but NO overflow-hidden */}
      <div className="max-w-7xl mx-auto mt-6 relative isolate z-50">
        
        {/* 2. Background Layer: This handles the border, shadow, and clips the blue blob */}
        <div className="absolute inset-0 bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden -z-10">
             <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 blur-[100px] pointer-events-none" />
        </div>

        {/* 3. Content Layer: Sits on top, allows tooltips to overflow freely */}
        <div className="px-6 py-8 sm:px-8">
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
                  href={`${company.domain}`}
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
                    <p className="text-sm text-slate-500 font-medium mt-0.5">
                      {company.total_reviews_count} verified reviews
                    </p>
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
              {/* Added the explainer here */}
              <RatingExplainer />
            </div>
          </div>
        </div>
      </div>
      {/* CONTENT GRID */}
      <div className="max-w-7xl mx-auto px-6 py-8 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* LEFT COL: Reviews Stream */}
          {/* LEFT COL: Reviews Stream */}
          <div className="lg:col-span-2 space-y-8">
            <ReviewsList reviews={reviewList} companyName={company.name} />
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-6 border-t border-slate-200">
                <a
                  href={currentPage > 1 ? `/company/${slug}?page=${currentPage - 1}` : '#'}
                  className={`px-4 py-2 text-sm font-bold rounded-lg border ${
                    currentPage === 1
                      ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed pointer-events-none'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  ← Previous
                </a>
                <span className="text-sm font-medium text-slate-500">
                  Page {currentPage} of {totalPages}
                </span>
                <a
                  href={currentPage < totalPages ? `/company/${slug}?page=${currentPage + 1}` : '#'}
                  className={`px-4 py-2 text-sm font-bold rounded-lg border ${
                    currentPage === totalPages
                      ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed pointer-events-none'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Next →
                </a>
              </div>
            )}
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
                    className="flex items-center gap-2 text-blue-600 font-medium hover:underline text-sm"
                  >
                    <Mail className="w-4 h-4" />
                    {company.contact_email}
                  </a>
                </div>
              )}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <a href={`${company.domain}`} target="_blank" className="block w-full text-center py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-sm font-bold rounded-lg border border-slate-200 transition-colors">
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