import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js"; 
import { createClient as createAuthClient } from "@/utils/supabase/server"; // 👈 New Import
import { sendReviewInvite } from "@/utils/send-email";

export async function POST(req: Request) {
  try {
    // --- 1. AUTHENTICATION (Use Cookie Client) ---
    // This reads the browser cookies to verify the user is logged in
    const supabaseAuth = await createAuthClient();
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
    
    if (authError || !user) {
      console.error("❌ Auth Error:", authError);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // --- 2. DATABASE ACCESS (Use Admin Client) ---
    // This uses the Service Role Key to bypass RLS permissions for writing logs/usage
    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 3. Parse Request Body
    const body = await req.json();
    console.log("📩 Sending invite to:", body.customerEmail); 
    
    const { businessId, customerEmail, customerName } = body;

    // Validate inputs
    if (!businessId || !customerEmail || !customerName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // DUPLICATE CHECK (Using Admin Client)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: recentInvite } = await supabaseAdmin
      .from('invite_logs')
      .select('sent_at')
      .eq('business_id', businessId)
      .eq('customer_email', customerEmail)
      .gte('sent_at', thirtyDaysAgo.toISOString())
      .maybeSingle();

    if (recentInvite) {
      console.log("⚠️ Skipping invite: User invited recently.");
      return NextResponse.json({ success: false, skipped: true, message: "User was invited in the last 30 days." });
    }

    // 4. Check Usage Limits (Using Admin Client)
    const { data: usage, error: usageError } = await supabaseAdmin
      .from('business_usage')
      .select('emails_sent, email_limit')
      .eq('business_id', businessId)
      .single();

    // If table doesn't exist or row is missing, handle it gracefully
    if (usageError || !usage) {
      console.log("⚠️ No usage record found, creating one for:", businessId);
      const { error: insertError } = await supabaseAdmin
        .from('business_usage')
        .insert({ business_id: businessId });
      
      if (insertError) {
        console.error("❌ Failed to create usage record:", insertError);
        return NextResponse.json({ error: "Database error: Could not init usage." }, { status: 500 });
      }
      
      return NextResponse.json({ error: "Initializing account, please try again." }, { status: 500 });
    }

    // Check if limit exceeded
    if (usage.emails_sent >= usage.email_limit) {
      return NextResponse.json(
        { error: "Monthly email limit reached, consider upgrading your plan." }, 
        { status: 402 }
      );
    }

    // 5. Send Email via ZeptoMail
    console.log("🚀 Calling ZeptoMail...");
    const emailResult = await sendReviewInvite(customerEmail, customerName);

    if (!emailResult.success) {
      console.error("❌ ZeptoMail Failed:", emailResult.error);
      return NextResponse.json({ error: "Failed to send email", details: emailResult.error }, { status: 500 });
    }

    // HISTORY LOG (Using Admin Client)
    await supabaseAdmin.from('invite_logs').insert({
      business_id: businessId,
      customer_email: customerEmail,
      customer_name: customerName,
      status: 'sent'
    });

    // 6. Increment Usage Count (Using Admin Client)
    const { error: updateError } = await supabaseAdmin
      .from('business_usage')
      .update({ emails_sent: usage.emails_sent + 1 })
      .eq('business_id', businessId);

    if (updateError) {
      console.error("⚠️ Failed to update stats (Email was sent though):", updateError);
    }

    return NextResponse.json({ success: true });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    console.error("🔥 API ROUTE CRASH:", error);
    
    return NextResponse.json(
      { error: "Internal Server Error", details: errorMessage }, 
      { status: 500 }
    );
  }
}