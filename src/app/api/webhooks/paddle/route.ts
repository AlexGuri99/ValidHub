import { NextRequest, NextResponse } from "next/server";
import { EventName } from "@paddle/paddle-node-sdk";
import { createClient } from "@supabase/supabase-js";
import { getPlanFromPriceId } from "@/config/plans";

export async function POST(req: NextRequest) {
  // 1. Environment Check
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error("❌ Critical: Missing Supabase Env Vars");
    return NextResponse.json({ 
      status: "Error", 
      message: "Missing Supabase Environment Variables" 
    }, { status: 500 });
  }

  // 2. Initialize Supabase (Admin Mode - Bypasses RLS if using Service Key)
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  const body = await req.text();
  const eventData = JSON.parse(body);
  const eventType = eventData.event_type;

  console.log("🔔 Webhook received:", eventType);

  // 3. Handle Subscription Events
  if (
    eventType === EventName.SubscriptionCreated || 
    eventType === EventName.SubscriptionUpdated ||
    eventType === EventName.SubscriptionCanceled
  ) {
    const subscription = eventData.data;
    const userId = subscription.custom_data?.userId;
    const priceId = subscription.items[0]?.price?.id;
    const status = subscription.status;

    // A. Validate User ID
    if (!userId) {
      console.error("❌ No User ID found in webhook metadata");
      return NextResponse.json({ 
        status: "Error", 
        message: "No User ID found in metadata (custom_data.userId is missing)" 
      }, { status: 400 });
    }

    // B. Validate Plan Mapping
    let planTier = "free"; 
    try {
        const plan = getPlanFromPriceId(priceId);
        if (plan) planTier = plan.name;
    } catch (error) {
        console.error("❌ Plan Mapping Failed:", error);
        return NextResponse.json({ 
            status: "Error", 
            message: `Plan Mapping Failed for Price ID: ${priceId}`,
            error: String(error)
        }, { status: 400 });
    }

    if (!planTier) {
         return NextResponse.json({ 
            status: "Error", 
            message: `Unknown Price ID: ${priceId}. Please update src/config/plans.ts` 
        }, { status: 400 });
    }

    console.log(`Processing update for User: ${userId} -> Plan: ${planTier}`);

    // C. Perform DB Write (Return error to Paddle if this fails!)
    const { error: subError } = await supabase
      .from("subscriptions")
      .upsert({
        profile_id: userId,
        paddle_subscription_id: subscription.id,
        plan_tier: planTier,
        plan_status: status,
        current_period_end: subscription.current_billing_period?.ends_at,
        updated_at: new Date().toISOString()
      }, { onConflict: 'profile_id' });

    if (subError) {
      console.error("❌ DB Write Failed:", subError);
      return NextResponse.json({ 
        status: "DB Error", 
        message: "Failed to upsert subscription", 
        details: subError.message 
      }, { status: 500 });
    }

    // D. Update Business Table (Secondary)
    const { error: bizError } = await supabase
      .from("businesses")
      .update({ plan_tier: planTier })
      .eq("created_by", userId);

    if (bizError) {
        console.warn("⚠️ Business Table Update Failed (Non-critical):", bizError);
    }

    // Success!
    return NextResponse.json({ 
      status: "Success", 
      message: `Updated User ${userId} to ${planTier}` 
    }, { status: 200 });
  }

  // Return OK for ignored events (like payout.created)
  return NextResponse.json({ ok: true });
}