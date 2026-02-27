import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// We use the standard supabase client here because this is a public API route 
// that doesn't need to read user cookies/auth sessions.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string; type: string }> }
) {
  // Await params for Next.js 15 compatibility
  const { businessId, type } = await params;
  
  // 👇 Strip the .svg extension so it matches our conditions
  const cleanType = type.replace('.svg', '');

  // 1. Fetch live business stats
  const { data: business, error } = await supabase
    .from('businesses')
    .select('name, overall_rating, total_reviews_count')
    .eq('id', businessId)
    .single();

  if (error || !business) {
    // If business doesn't exist, return a 404
    return new NextResponse('Business not found', { status: 404 });
  }

  // Fallbacks if data is missing
  const rating = Number(business.overall_rating || 0).toFixed(1);
  const count = business.total_reviews_count || 0;

  let svg = '';

  // 2. Generate the appropriate SVG based on the requested type
  if (cleanType === 'minimal-free') {
    svg = generateMinimalFree(rating);
  } else if (cleanType === 'minimal-lite') {
    svg = generateLite(rating, count, 'light');
  } else if (cleanType === 'dark-lite') {
    svg = generateLite(rating, count, 'dark');
  } else {
    return new NextResponse('Invalid badge type', { status: 400 });
  }

  // 3. Return the SVG as an image file
  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      // Aggressive caching: Cache for 1 hour, but allow background revalidation for up to 1 day
      // This prevents your database from being hammered if a user puts this on a high-traffic site!
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}

// ==========================================
// SVG GENERATION HELPERS
// ==========================================

function getStars(rating: number) {
  let starsHtml = '';
  for (let i = 1; i <= 5; i++) {
    // Fill with yellow if earned, otherwise light gray
    const fill = i <= Math.round(rating) ? '#facc15' : '#e2e8f0';
    starsHtml += `<svg x="${(i - 1) * 16}" y="0" width="14" height="14" viewBox="0 0 20 20"><path fill="${fill}" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>`;
  }
  return starsHtml;
}

function generateMinimalFree(rating: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="50" viewBox="0 0 200 50">
    <defs>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Afacad+Flux:wght@600;700&amp;display=swap');
        .text-main { font-family: 'Afacad Flux', sans-serif; font-size: 13px; font-weight: 700; fill: #0f172a; }
        .text-sub { font-family: 'Afacad Flux', sans-serif; font-size: 11px; font-weight: 600; fill: #475569; }
      </style>
    </defs>
    <rect width="200" height="50" rx="8" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <text x="16" y="22" class="text-main">ValidHub Verified</text>
    <text x="16" y="38" class="text-sub">${rating} Rated</text>
    <g transform="translate(85, 28)">
        ${getStars(Number(rating))}
    </g>
  </svg>`;
}

function generateLite(rating: string, count: number, theme: 'light'|'dark') {
  const bg = theme === 'dark' ? '#0f172a' : '#ffffff';
  const textMainColor = theme === 'dark' ? '#ffffff' : '#0f172a';
  const textSubColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const border = theme === 'dark' ? '#1e293b' : '#e2e8f0';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="70" viewBox="0 0 240 70">
    <defs>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Afacad+Flux:wght@600;700&amp;display=swap');
        .text-main { font-family: 'Afacad Flux', sans-serif; font-size: 14px; font-weight: 700; fill: ${textMainColor}; }
        .text-sub { font-family: 'Afacad Flux', sans-serif; font-size: 11px; font-weight: 600; fill: ${textSubColor}; }
      </style>
    </defs>
    <rect width="240" height="70" rx="12" fill="${bg}" stroke="${border}" stroke-width="2"/>
    
    <g transform="translate(16, 15)">
        <rect width="40" height="40" rx="8" fill="#4f46e5" />
        <path transform="translate(8, 8) scale(1)" d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-3zm-2 14l-4-4 1.41-1.41L10 13.17l6.59-6.59L18 8l-8 8z" fill="#ffffff"/>
    </g>

    <text x="68" y="26" class="text-main">ValidHub Verified</text>
    <text x="68" y="44" class="text-main">${rating} Rated</text>
    
    <g transform="translate(130, 34)">
        ${getStars(Number(rating))}
    </g>
    
    <text x="68" y="58" class="text-sub">${count} Verified Reviews</text>
  </svg>`;
}