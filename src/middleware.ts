import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ✅ FIXED: Using named export 'middleware'
export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  
  // Get hostname (e.g. "business.validhub.net")
  let hostname = request.headers.get("host") || "";
  hostname = hostname.replace(":3000", ""); // Clean port for localhost

  // 1. REDIRECT: validhub.net/business -> business.validhub.net
  if (url.pathname.startsWith("/business") && !hostname.startsWith("business.")) {
    const newHost = hostname === "localhost" ? "business.localhost:3000" : "business.validhub.net";
    // Strip "/business" from path
    const newPath = url.pathname.replace(/^\/business/, "") || "/";
    return NextResponse.redirect(new URL(newPath, `http://${newHost}`));
  }

  // 2. REWRITE: business.validhub.net -> show content of /business folder
  if (hostname.startsWith("business.")) {
    // If root "/", show "/business"
    if (url.pathname === "/") {
        url.pathname = "/business";
        return NextResponse.rewrite(url);
    }
    // For other paths, ensure they map to /business folder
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