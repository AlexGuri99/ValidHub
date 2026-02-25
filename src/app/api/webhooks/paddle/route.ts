import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getPlanFromPriceId } from "@/config/plans";

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      console.error("❌ Critical: Missing Supabase Env Vars in Hostinger");
      return NextResponse.json({ status: "Error", message: "Missing Env Vars" }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    const body = await req.text();
    const eventData = JSON.parse(body);
    const eventType = eventData.event_type;

    console.log(`🔔 Webhook received: ${eventType}`);

    if (
      eventType === 'subscription.created' || 
      eventType === 'subscription.updated' ||
      eventType === 'subscription.canceled'
    ) {
      const subscription = eventData.data;
      const userId = subscription.custom_data?.userId;
      const priceId = subscription.items[0]?.price?.id;
      
      if (!userId) {
        console.error("❌ Webhook error: No User ID in custom_data");
        return NextResponse.json({ status: "Error", message: "No User ID" }, { status: 400 });
      }

      let planTier = "free"; 
      try {
        const plan = getPlanFromPriceId(priceId);
        if (plan) planTier = plan.name;
      } catch (e) {
        console.error("Plan parsing error", e);
      }

      // 👇 FIX 1: Detect scheduled cancellations!
      // Even if Paddle says it's "active", if there's a scheduled cancel, we mark it as canceled.
      let finalStatus = subscription.status;
      if (subscription.scheduled_change?.action === 'cancel') {
         finalStatus = "canceled";
      }

      // 👇 FIX 2: Crash-proof Database Updates
      // We explicitly check if it exists first, avoiding strict constraint crashes from 'upsert'
      const { data: existingSub } = await supabase
         .from("subscriptions")
         .select("id")
         .eq("profile_id", userId)
         .maybeSingle();

      if (existingSub) {
         await supabase.from("subscriptions").update({
            paddle_subscription_id: subscription.id,
            plan_tier: planTier,
            status: finalStatus,
            current_period_end: subscription.current_billing_period?.ends_at
         }).eq("profile_id", userId);
      } else {
         await supabase.from("subscriptions").insert({
            profile_id: userId,
            paddle_subscription_id: subscription.id,
            plan_tier: planTier,
            status: finalStatus,
            current_period_end: subscription.current_billing_period?.ends_at
         });
      }

      // Sync Business Table
      await supabase
        .from("businesses")
        .update({ 
          plan_tier: planTier,
          paddle_subscription_id: subscription.id,
          plan_status: finalStatus 
        })
        .eq("created_by", userId);

      console.log(`✅ User ${userId} successfully updated to ${planTier} (${finalStatus})`);
      return NextResponse.json({ status: "Success" }, { status: 200 });
    }

    return NextResponse.json({ ok: true });
    
  } catch (error: unknown) {
    // 👇 FIX 3: Catch-all to prevent silent 503 crashes
    console.error("🔥 Webhook Crash:", error);
    
    // Safely extract the error message
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    
    return NextResponse.json({ status: "Crash", error: errorMessage }, { status: 500 });
  }
}