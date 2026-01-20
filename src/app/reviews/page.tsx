import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import Link from "next/link";
import { Afacad_Flux } from "next/font/google";

const afacad = Afacad_Flux({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
});

export default async function UserReviewsPage() {
    const supabase = await createClient();

    // 1. Get Current User
    const { data: { user }, error } = await supabase.auth.getUser();

    // If there is an error (e.g. invalid token) OR no user, we redirect
    if (error || !user) {
        redirect("/");
    }

    // 2. Fetch User's Reviews with Company Name
    const { data: reviews } = await supabase
        .from("reviews")
        .select(`
      *,
      businesses (
        name,
        slug
      )
    `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    const reviewList = reviews || [];

    return (
        <main className={`${afacad.className} min-h-screen bg-slate-50 text-slate-900`}>
            <HeaderWrapper />

            <div className="pt-32 pb-20 max-w-7xl mx-auto px-6 sm:px-8">

                {/* Header Section */}
                <div className="mb-10">
                    <h1 className="text-3xl font-bold text-slate-900">My Reviews</h1>
                    <div className="flex items-center gap-2 mt-2 text-slate-500">
                        <span className="font-mono text-xs bg-slate-200 px-2 py-0.5 rounded text-slate-600">
                            {user.email}
                        </span>
                        <span>•</span>
                        <span className="font-bold text-blue-600">{reviewList.length} reviews total</span>
                    </div>
                </div>

                {/* Reviews Table Card */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">ID</th>
                                    <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Company</th>
                                    <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs w-1/3">Description</th>
                                    <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs">Rating</th>
                                    <th className="px-6 py-4 font-bold text-slate-500 uppercase tracking-wider text-xs text-right">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {reviewList.length > 0 ? (
                                    reviewList.map((review: any) => (
                                        <tr key={review.id} className="hover:bg-slate-50/50 transition-colors">
                                            {/* ID (Truncated) */}
                                            <td className="px-6 py-4 font-mono text-xs text-slate-400">
                                                #{review.id.substring(0, 6)}
                                            </td>

                                            {/* Company Name (Link) */}
                                            <td className="px-6 py-4">
                                                <Link
                                                    href={`/company/${review.businesses?.slug}`}
                                                    className="font-bold text-slate-900 hover:text-blue-600 transition-colors"
                                                >
                                                    {review.businesses?.name || "Unknown Company"}
                                                </Link>
                                            </td>

                                            {/* Description (Truncated) */}
                                            <td className="px-6 py-4 text-slate-600">
                                                <p className="line-clamp-2 max-w-md" title={review.content}>
                                                    {review.content}
                                                </p>
                                            </td>

                                            {/* Rating */}
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-1">
                                                    <span className="font-bold text-slate-900">{review.rating}</span>
                                                    <svg className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                                </div>
                                            </td>

                                            {/* Date */}
                                            <td className="px-6 py-4 text-right text-slate-500 whitespace-nowrap">
                                                {new Date(review.created_at).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                            You haven't written any reviews yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    );
}