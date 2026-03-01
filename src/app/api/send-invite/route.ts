import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js"; 
import { createClient as createAuthClient } from "@/utils/supabase/server"; 
import { sendReviewInvite } from "@/utils/send-email";

export async function POST(req: Request) {
  try {
    // --- 1. AUTHENTICATION ---
    const supabaseAuth = await createAuthClient();
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
    
    if (authError || !user) {
      console.error("❌ Auth Error:", authError);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // --- 2. SETUP ADMIN CLIENT ---
    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // 3. Parse & Sanitize Input
    const body = await req.json();
    const { businessId, customerName } = body;
    
    // FORCE LOWERCASE & TRIM to prevent case-sensitive duplicates
    const customerEmail = body.customerEmail?.toLowerCase().trim();

    // Validate inputs
    if (!businessId || !customerEmail || !customerName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // --- ROBUST DUPLICATE CHECK START ---
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // We use count() instead of maybeSingle() to handle cases where multiple logs already exist
    const { count } = await supabaseAdmin
      .from('invite_logs')
      .select('*', { count: 'exact', head: true }) // head: true = fast count, no data fetch
      .eq('business_id', businessId)
      .eq('customer_email', customerEmail)
      .eq('status', 'sent') // Only check successful sends
      .gte('sent_at', thirtyDaysAgo.toISOString());

    if (count && count > 0) {
      console.log(`⚠️ Skipping ${customerEmail}: Already sent ${count} times recently.`);
      return NextResponse.json({ 
        success: false, 
        skipped: true, 
        message: "User invited in last 30 days." 
      });
    }
    // --- ROBUST DUPLICATE CHECK END ---

    // --- 4. FETCH BUSINESS DATA & CALCULATE DYNAMIC LIMITS ---
    // We fetch this first so we know what tier they are on!
    const { data: bizData } = await supabaseAdmin
      .from('businesses')
      .select('name, plan_tier, invite_subject, invite_body')
      .eq('id', businessId)
      .single();

    if (!bizData) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    // Determine limits dynamically based on the tier
    const tier = bizData.plan_tier?.toLowerCase() || 'free';
    let monthlyLimit = 100;
    let dailyLimit = 10;

    if (tier === 'pro') {
      monthlyLimit = 1000;
      dailyLimit = 200;
    } else if (tier === 'lite') {
      monthlyLimit = 500;
      dailyLimit = 50;
    } else if (tier === 'advanced') {
      monthlyLimit = 3000;
      dailyLimit = 500;
    }

    // --- 5. CHECK USAGE & AUTOMATIC MONTHLY RESET ---
    const { data: usage, error: usageError } = await supabaseAdmin
      .from('business_usage')
      .select('emails_sent, month_start') // We grab month_start instead of email_limit
      .eq('business_id', businessId)
      .single();

    if (usageError || !usage) {
      const { error: insertError } = await supabaseAdmin
        .from('business_usage')
        .insert({ business_id: businessId });
      
      if (insertError) {
        return NextResponse.json({ error: "Database error: Could not init usage." }, { status: 500 });
      }
      return NextResponse.json({ error: "Initializing account, please try again." }, { status: 500 });
    }

    // THE MONTHLY RESET LOGIC
    const currentMonth = new Date().toISOString().slice(0, 7); // e.g., "2026-03"
    const dbMonth = usage.month_start ? usage.month_start.slice(0, 7) : "";

    // If it's a new calendar month, reset the counter to 0
    if (dbMonth !== currentMonth) {
        usage.emails_sent = 0; // Reset locally
        await supabaseAdmin
            .from('business_usage')
            .update({ 
                emails_sent: 0, 
                month_start: new Date().toISOString() 
            })
            .eq('business_id', businessId);
    }

    // --- DAILY LIMIT LOGIC ---
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0); 

    const { count: todayCount, error: countError } = await supabaseAdmin
      .from('invite_logs')
      .select('*', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .eq('status', 'sent')
      .gte('sent_at', startOfDay.toISOString());

    if (!countError && todayCount !== null && todayCount >= dailyLimit) {
        return NextResponse.json({ 
            error: `Daily limit reached (${dailyLimit}/day).`,
            dailyLimitReached: true 
        }, { status: 429 });
    }

    // --- MONTHLY LIMIT LOGIC ---
    if (usage.emails_sent >= monthlyLimit) {
      return NextResponse.json(
        { error: "Monthly email limit reached. Please upgrade your plan." }, 
        { status: 402 }
      );
    }

    // Prepare Template Strings
    const subject = bizData.invite_subject || "How was your experience with {{company_name}}?";
    const bodyText = bizData.invite_body || "Thank you for your recent purchase. We would love to hear your feedback.\n\nPlease take a moment to rate your experience with {{company_name}}.";

    // 5. Send Email via ZeptoMail
    console.log("🚀 Calling ZeptoMail for:", customerEmail);
    const emailResult = await sendReviewInvite(
        customerEmail, 
        customerName, 
        bizData?.name || "Us", 
        subject, 
        bodyText
    );

    if (!emailResult.success) {
      console.error("❌ ZeptoMail Failed:", emailResult.error);
      return NextResponse.json({ error: "Failed to send email", details: emailResult.error }, { status: 500 });
    }

    // 6. Log the Success
    await supabaseAdmin.from('invite_logs').insert({
      business_id: businessId,
      customer_email: customerEmail, // Storing sanitized email
      customer_name: customerName,
      status: 'sent'
    });

    // 7. Increment Usage
    await supabaseAdmin
      .from('business_usage')
      .update({ emails_sent: usage.emails_sent + 1 })
      .eq('business_id', businessId);

    return NextResponse.json({ success: true });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("🔥 API ROUTE CRASH:", error);
    return NextResponse.json({ error: "Internal Server Error", details: errorMessage }, { status: 500 });
  }
}