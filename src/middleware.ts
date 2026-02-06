import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  // 1. Run Supabase Auth Helper first (updates session cookies)
  const response = await updateSession(request);

  const url = request.nextUrl;
  const hostname = request.headers.get("host") || "";

  // 2. Handle Subdomains (e.g. business.localhost:3000)
  if (hostname.startsWith("business.")) {
    
    // 🚨 SAFETY NET: If they try to access /auth on the subdomain, kick them to main site
    if (url.pathname.startsWith("/auth")) {
      // Remove "business." from the hostname
      const mainDomain = hostname.replace("business.", ""); 
      const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
      
      // Redirect to: http://localhost:3000/auth/login...
      return NextResponse.redirect(new URL(`${protocol}://${mainDomain}${url.pathname}${url.search}`));
    }

    // Normal rewrite for other business pages
    url.pathname = `/business${url.pathname}`;
    return NextResponse.rewrite(url);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images/ (public images)
     */
    "/((?!_next/static|_next/image|favicon.ico|api|auth|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};