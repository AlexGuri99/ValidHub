import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getPlanFromPriceId } from "@/config/plans";

export async function POST(req: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error("❌ Critical: Missing Supabase Env Vars in Hostinger");
    return NextResponse.json({ 
      status: "Error", 
      message: "Server is missing Environment Variables. Check Hostinger Dashboard." 
    }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  const body = await req.text();
  const eventData = JSON.parse(body);
  const eventType = eventData.event_type;

  console.log("🔔 Webhook received:", eventType);

  if (
    eventType === 'subscription.created' || 
    eventType === 'subscription.updated' ||
    eventType === 'subscription.canceled'
  ) {
    const subscription = eventData.data;
    const userId = subscription.custom_data?.userId;
    const priceId = subscription.items[0]?.price?.id;
    const status = subscription.status;

    if (!userId) {
      return NextResponse.json({ status: "Error", message: "No User ID" }, { status: 400 });
    }

    let planTier = "free"; 
    try {
        const plan = getPlanFromPriceId(priceId);
        if (plan) planTier = plan.name;
    } catch (e) {
        console.error("Plan Error", e);
    }

    // DB Write
    const { error: subError } = await supabase
      .from("subscriptions")
      .upsert({
        profile_id: userId,
        paddle_subscription_id: subscription.id,
        plan_tier: planTier,
        status: status,
        current_period_end: subscription.current_billing_period?.ends_at
      }, { onConflict: 'profile_id' });

    if (subError) {
      return NextResponse.json({ 
        status: "DB Error", 
        message: subError.message,
        details: subError
      }, { status: 500 });
    }

    // Sync Business Table
    await supabase
      .from("businesses")
      .update({ 
        plan_tier: planTier,
        paddle_subscription_id: subscription.id,
        plan_status: status })
      .eq("created_by", userId);

    return NextResponse.json({ 
      status: "Success", 
      message: `User ${userId} updated to ${planTier}` 
    }, { status: 200 });
  }

  return NextResponse.json({ ok: true });
}