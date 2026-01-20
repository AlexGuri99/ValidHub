import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ⚠️ IMPORTANT: We use "export function middleware" to satisfy Next.js requirements
export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  
  // Get hostname (e.g., "business.validhub.net" or "localhost:3000")
  let hostname = request.headers.get("host") || "";

  // Remove port if running locally (crucial for localhost testing)
  hostname = hostname.replace(":3000", ""); 

  // Check if we are on the "business" subdomain
  // Matches "business.validhub.net" or "business.localhost"
  if (hostname.startsWith("business.")) {
    
    // Case 1: Visiting the root "/"
    // We rewrite it to show the content of "/business"
    if (url.pathname === "/") {
        url.pathname = "/business";
        return NextResponse.rewrite(url);
    }

    // Case 2: Visiting any other path (e.g., "/dashboard")
    // We rewrite it to "/business/dashboard"
    // We check !startsWith("/business") to prevent infinite loops if it's already rewritten
    if (!url.pathname.startsWith("/business")) {
        url.pathname = `/business${url.pathname}`;
        return NextResponse.rewrite(url);
    }
  }

  // Allow all other requests to proceed as normal
  return NextResponse.next();
}

// Configure which paths the middleware runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * 1. /api/ routes
     * 2. /_next/ (Next.js internals)
     * 3. /_static (inside /public)
     * 4. all root files inside /public (e.g. /favicon.ico)
     */
    "/((?!api/|_next/|_static/|[\\w-]+\\.\\w+).*)",
  ],
};