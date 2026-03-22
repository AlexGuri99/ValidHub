import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  
  // 'next' is the path we want to send them to after they are logged in
  const next = searchParams.get("next") ?? "/"; 

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error) {
      // SUCCESS: Redirect them to the homepage
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // ERROR: If something goes wrong, send them to a login error page
  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}