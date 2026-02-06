import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { sendReviewInvite } from "@/utils/send-email";

export async function POST(req: Request) {
  try {
    // 1. Create Supabase Client
    const supabase = await createClient();

    // 2. Authenticate User
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      console.error("❌ Auth Error:", authError);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 3. Parse Request Body
    // We parse this early to make sure the data is actually arriving
    const body = await req.json();
    console.log("📩 Sending invite to:", body.customerEmail); 
    
    const { businessId, customerEmail, customerName } = body;

    // Validate inputs
    if (!businessId || !customerEmail || !customerName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 4. Check Usage Limits
    const { data: usage, error: usageError } = await supabase
      .from('business_usage')
      .select('emails_sent, email_limit')
      .eq('business_id', businessId)
      .single();

    // If table doesn't exist or row is missing, handle it gracefully
    if (usageError || !usage) {
      console.log("⚠️ No usage record found, creating one for:", businessId);
      const { error: insertError } = await supabase
        .from('business_usage')
        .insert({ business_id: businessId });
      
      if (insertError) {
        console.error("❌ Failed to create usage record:", insertError);
        return NextResponse.json({ error: "Database error: Could not init usage." }, { status: 500 });
      }
      
      // Return a temporary error asking them to try again (since the row just got created)
      return NextResponse.json({ error: "Initializing account, please try again." }, { status: 500 });
    }

    // Check if limit exceeded
    if (usage.emails_sent >= usage.email_limit) {
      return NextResponse.json(
        { error: "Monthly email limit reached. Please upgrade your plan." }, 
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

    // 6. Increment Usage Count
    const { error: updateError } = await supabase
      .from('business_usage')
      .update({ emails_sent: usage.emails_sent + 1 })
      .eq('business_id', businessId);

    if (updateError) {
      console.error("⚠️ Failed to update stats (Email was sent though):", updateError);
    }

    return NextResponse.json({ success: true });

  } catch (error: unknown) {
    // ✅ FIX: Changed 'any' to 'unknown' and added type check
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    console.error("🔥 API ROUTE CRASH:", error);
    
    return NextResponse.json(
      { error: "Internal Server Error", details: errorMessage }, 
      { status: 500 }
    );
  }
}