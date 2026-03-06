import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

export async function OPTIONS() {
  return new NextResponse(null, { headers: corsHeaders });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  const { businessId } = await params;

  // 1. Fetch Business Info AND Widget Settings
  const { data: bizData, error: bizError } = await supabase
    .from('businesses')
    .select('name, slug, logo, overall_rating, total_reviews_count, gold_reviews_count, widget_settings')
    .eq('id', businessId)
    .single();

  if (bizError || !bizData) {
    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders });
  }

  // 2. Determine which reviews to fetch for the Carousel
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let reviewsList: any[] = [];
  const featuredIds = bizData.widget_settings?.featured_review_ids || [];

  if (featuredIds.length > 0) {
    // Fetch specifically chosen reviews
    const { data: selectedReviews } = await supabase
      .from('reviews')
      .select('id, rating, content, created_at, is_anonymous, profiles(username)')
      .in('id', featuredIds);
    if (selectedReviews) reviewsList = selectedReviews;
  } else {
    // Fallback: Fetch top 5 recent reviews
    const { data: recentReviews } = await supabase
      .from('reviews')
      .select('id, rating, content, created_at, is_anonymous, profiles(username)')
      .eq('business_id', businessId)
      .order('rating', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(5);
    if (recentReviews) reviewsList = recentReviews;
  }

  // 3. Send formatted payload
  return NextResponse.json({
    name: bizData.name,
    slug: bizData.slug,
    logo: bizData.logo,
    overall_rating: Number(bizData.overall_rating || 0).toFixed(1),
    total_reviews_count: bizData.total_reviews_count || 0,
    gold_reviews_count: bizData.gold_reviews_count || 0,
    reviews: reviewsList.map(r => ({
      rating: r.rating,
      content: r.content,
      // Format date beautifully
      date: new Date(r.created_at).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', year: 'numeric' }),
      author: r.is_anonymous ? 'Anonymous Verified Buyer' : (r.profiles?.username || 'Verified Buyer')
    }))
  }, { headers: corsHeaders });
}