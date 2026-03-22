import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/"; 

  // Determine the correct base URL
  // Priority: Environment Variable > Production Domain > Localhost
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL 
    ? process.env.NEXT_PUBLIC_SITE_URL 
    : (process.env.NODE_ENV === "production" ? "https://validhub.net" : "http://localhost:3000");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error) {
      // SUCCESS: Redirect using the fixed baseUrl
      return NextResponse.redirect(`${baseUrl}${next}`);
    }
  }

  // ERROR: Redirect to an error page on the correct domain
  return NextResponse.redirect(`${baseUrl}/auth/auth-code-error`);
}