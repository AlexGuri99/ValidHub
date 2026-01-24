import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, svg, etc)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

export default function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") || "";

  // 🛑 CRITICAL SAFETY CHECK:
  // Ensure we never rewrite build files or assets, even if the matcher misses them.
  // This prevents the "Big Logo / 404 CSS" issue.
  if (url.pathname.startsWith('/_next') || url.pathname.includes('.')) {
    return NextResponse.next();
  }

  // --- SUBDOMAIN LOGIC ---
  if (hostname.startsWith("business.")) {
    // Only rewrite if we aren't already on the correct path to avoid loops
    if (!url.pathname.startsWith('/business')) {
        url.pathname = `/business${url.pathname}`;
        return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}