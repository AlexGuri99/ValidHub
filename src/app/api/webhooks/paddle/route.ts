import { NextRequest, NextResponse } from "next/server";
import { EventName } from "@paddle/paddle-node-sdk";
import { createClient } from "@supabase/supabase-js";
import { getPlanFromPriceId } from "@/config/plans";

export async function POST(req: NextRequest) {
  // 1. Debugging: Check variables individually
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl) {
      console.error("❌ Critical: NEXT_PUBLIC_SUPABASE_URL is missing");
      return NextResponse.json({ 
        error: "Missing Env Var", 
        detail: "NEXT_PUBLIC_SUPABASE_URL is undefined" 
      }, { status: 500 });
  }

  if (!serviceKey) {
      console.error("❌ Critical: SUPABASE_SERVICE_ROLE_KEY is missing");
      return NextResponse.json({ 
        error: "Missing Env Var", 
        detail: "SUPABASE_SERVICE_ROLE_KEY is undefined" 
      }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  // 2. Parse Body
  const body = await req.text();

  // 3. Signature Verification (Placeholder)
  try {
    if (process.env.NEXT_PUBLIC_PADDLE_ENV !== 'sandbox') {
       // logic placeholder
    }
  } catch (error) {
    console.error("Webhook verification failed:", error);
    return NextResponse.json({ error: "Invalid Signature" }, { status: 401 });
  }

  const eventData = JSON.parse(body);
  const eventType = eventData.event_type;

  console.log("🔔 Webhook received:", eventType);

  if (
    eventType === EventName.SubscriptionCreated || 
    eventType === EventName.SubscriptionUpdated ||
    eventType === EventName.SubscriptionCanceled
  ) {
    const subscription = eventData.data;
    
    // 👇 Extract User ID
    const userId = subscription.custom_data?.userId;
    const priceId = subscription.items[0]?.price?.id;
    const status = subscription.status;

    if (!userId) {
      console.error("❌ No User ID found in webhook metadata");
      await supabase.from('system_logs').insert({
        event: 'webhook_failed',
        message: 'No User ID in metadata'
      });
      return NextResponse.json({ ok: true }); 
    }

    // Map Price ID to Plan Name
    const { name: planTier } = getPlanFromPriceId(priceId);

    console.log(`Processing update for User: ${userId} -> Plan: ${planTier}`);

    // 4. Update 'subscriptions' table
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
        console.error("❌ Error updating subscriptions table:", subError);
        await supabase.from('system_logs').insert({
            event: 'db_write_failed',
            message: JSON.stringify(subError)
        });
    } else {
        await supabase.from('system_logs').insert({
            event: 'subscription_updated',
            message: `Updated ${userId} to ${planTier}`
        });
    }

    // 5. Update business table
    const { error: bizError } = await supabase
      .from("businesses")
      .update({ plan_tier: planTier })
      .eq("created_by", userId);

    if (bizError) console.error("❌ Error syncing business rows:", bizError);
    
    console.log("✅ Subscription synced successfully.");
  }

  return NextResponse.json({ ok: true });
}