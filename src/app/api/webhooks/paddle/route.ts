import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getPlanFromPriceId } from "@/config/plans";

export async function POST(req: NextRequest) {
  // 1. Environment Check
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ 
      status: "Error", 
      message: "Missing Supabase Env Vars" 
    }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  // 2. Parse Body
  const body = await req.text();
  const eventData = JSON.parse(body);
  const eventType = eventData.event_type;

  console.log("🔔 Webhook received:", eventType);

  // 3. Logic: Use raw strings to avoid Enum issues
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
      return NextResponse.json({ 
        status: "Error", 
        message: "No User ID in custom_data" 
      }, { status: 400 });
    }

    // Plan Mapping
    let planTier = "free"; 
    try {
        const plan = getPlanFromPriceId(priceId);
        if (plan) planTier = plan.name;
    } catch (e) {
        console.error("Plan Error", e);
    }

    if (!planTier) {
        return NextResponse.json({ 
            status: "Error", 
            message: `Unknown Price ID: ${priceId}` 
        }, { status: 400 });
    }

    // DB Write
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
      return NextResponse.json({ 
        status: "DB Error", 
        message: subError.message,
        details: subError
      }, { status: 500 });
    }

    // Business Table Sync
    await supabase
      .from("businesses")
      .update({ plan_tier: planTier })
      .eq("created_by", userId);

    // ✅ SUCCESS RESPONSE
    return NextResponse.json({ 
      status: "Success", 
      message: `Updated User ${userId} to ${planTier}` 
    }, { status: 200 });
  }

  // ⚠️ IF WE REACH HERE, THE EVENT WAS IGNORED
  return NextResponse.json({ 
    status: "Ignored", 
    message: `Event type '${eventType}' is not handled` 
  }, { status: 200 });
}