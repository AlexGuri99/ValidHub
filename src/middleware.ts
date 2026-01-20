import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  
  // Get hostname (e.g., "business.validhub.net" or "validhub.net")
  let hostname = request.headers.get("host") || "";
  hostname = hostname.replace(":3000", ""); // Remove port for localhost

  // -----------------------------------------------------------------
  // 1. REDIRECT: validhub.net/business -> business.validhub.net
  // -----------------------------------------------------------------
  if (url.pathname.startsWith("/business") && !hostname.startsWith("business.")) {
    // Determine the new host (localhost vs production)
    const newHost = hostname === "localhost" 
      ? "business.localhost:3000"
      : "business.validhub.net";
      
    // Strip "/business" from the path so we land on root of subdomain
    // e.g. /business/dashboard -> business.validhub.net/dashboard
    const newPath = url.pathname.replace(/^\/business/, "") || "/";
    
    return NextResponse.redirect(new URL(newPath, `http://${newHost}`)); // Use https in prod if needed
  }

  // -----------------------------------------------------------------
  // 2. REWRITE: business.validhub.net -> Show content of /business folder
  // -----------------------------------------------------------------
  if (hostname.startsWith("business.")) {
    
    // If root "/", show "/business"
    if (url.pathname === "/") {
        url.pathname = "/business";
        return NextResponse.rewrite(url);
    }

    // If path doesn't already start with /business, rewrite it to include it
    if (!url.pathname.startsWith("/business")) {
        url.pathname = `/business${url.pathname}`;
        return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/|_next/|_static/|[\\w-]+\\.\\w+).*)",
  ],
};