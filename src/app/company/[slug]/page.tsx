import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import { Afacad_Flux } from "next/font/google";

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
            
            {/* Foreground Star: Also set to w-full h-full */}
            <div 
                className="absolute top-0 left-0 h-full overflow-hidden" 
                style={{ width: `${fillAmount * 100}%` }}
            >
                <svg
                className="w-full h-full text-yellow-400"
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

  const { data: reviews } = await supabase
    .from("reviews")
    .select(`*, profiles (full_name)`)
    .eq("business_id", company.id)
    .eq("status", "active")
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
            
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-white border border-slate-200 rounded-2xl shadow-lg flex items-center justify-center overflow-hidden p-2 relative z-10">
                 {company.logo ? (
                     <img src={company.logo} alt={`${company.name} Logo`} className="w-full h-full object-contain"/>
                 ) : (
                     <div className="text-3xl font-bold text-slate-300">{company.name.charAt(0)}</div>
                 )}
              </div>

              <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  {company.name}
                  <div className="group relative">
                    <svg className="w-6 h-6 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                        <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.498 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 01-1.307-3.498A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.491 4.491 0 013.497-1.307zm4.45 6.75l3.25 3.25a.75.75 0 11-1.1 1.1l-2.7-2.7-1.2 1.2a.75.75 0 11-1.1-1.1l1.75-1.75a.75.75 0 011.1 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </h1>
                
                <div className="flex items-center gap-3 mt-1 text-slate-600">
                    <a href={`https://${company.domain}`} target="_blank" className="hover:text-blue-600 transition-colors flex items-center gap-1 font-medium">
                        {company.domain}
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    </a>
                </div>

                <div className="flex items-center gap-3 mt-4">
                   <div className="flex items-center justify-center w-12 h-12 bg-slate-900 text-white font-bold text-lg rounded-lg">
                      {Number(company.overall_rating || 0).toFixed(1)}
                   </div>
                   <div>
                      {/* USE THE NEW COMPONENT HERE */}
                      <StarRating rating={Number(company.overall_rating) || 0} />
                      <p className="text-xs text-slate-500 font-medium mt-0.5">{reviewCount} verified reviews</p>
                   </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 w-full md:w-auto">
                <button className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex items-center justify-center gap-2">
                    Write a Review
                </button>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT GRID */}
      <div className="max-w-7xl mx-auto px-6 py-12 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* LEFT COL: Reviews Stream */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between pb-6 border-b border-slate-200">
               <h2 className="text-xl font-bold text-slate-900">Reviews</h2>
            </div>

            <div className="space-y-6">
                {reviewList.length > 0 ? reviewList.map((review: any) => (
                    <div key={review.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-slate-600 font-bold text-sm">
                                    {review.profiles?.full_name ? review.profiles.full_name.charAt(0).toUpperCase() : "U"}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-900 text-sm">
                                        {review.profiles?.full_name || "Anonymous User"}
                                    </h4>
                                    <div className="flex items-center gap-2 text-xs text-slate-400">
                                        <span>{new Date(review.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                            {/* USE IT FOR INDIVIDUAL REVIEWS TOO */}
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