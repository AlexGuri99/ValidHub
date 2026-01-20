import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default function middleware(request: NextRequest) {
  const url = request.nextUrl;
  
  // Get hostname (e.g., "business.validhub.net" or "localhost:3000")
  let hostname = request.headers.get("host") || "";

  // Remove port if running locally
  hostname = hostname.replace(":3000", ""); 

  // Check if we are on the "business" subdomain
  if (hostname.startsWith("business.")) {
    
    // Prevent infinite loops: only rewrite if we aren't already there
    if (!url.pathname.startsWith("/business")) {
        url.pathname = `/business${url.pathname}`;
        return NextResponse.rewrite(url);
    }
  }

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