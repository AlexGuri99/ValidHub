import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const config = {
  matcher: [
    /*
     * Match all paths except for:
     * 1. /api routes
     * 2. /_next (static files, CSS, JS, Images)
     * 3. /_static (inside /public)
     * 4. all root files inside /public (e.g. /favicon.ico, /robots.txt)
     */
    "/((?!api/|_next/|_static/|_vercel|[\\w-]+\\.\\w+).*)",
  ],
};

export default async function middleware(req: NextRequest) {
  const url = req.nextUrl;
  
  // Get hostname (e.g. 'validhub.net' or 'business.validhub.net')
  const hostname = req.headers.get("host") || "";

  // Define your domains (Adjust these if testing on localhost)
  // const currentHost = hostname.replace(".localhost:3000", ""); // For local testing
  // const currentHost = hostname.replace(".validhub.net", "");   // For production

  // --- SUBDOMAIN LOGIC ---
  // If the user visits "business.validhub.net"
  if (hostname.startsWith("business.")) {
    // Rewrite the URL to point to the `/business` folder in your 'app' directory
    url.pathname = `/business${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  // --- ROOT DOMAIN LOGIC ---
  // If the user visits "validhub.net", just let it pass through normal routing
  // (Next.js handles the folders in 'app' automatically)
  
  return NextResponse.next();
}