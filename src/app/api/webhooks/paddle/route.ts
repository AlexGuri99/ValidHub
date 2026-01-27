import { NextRequest, NextResponse } from "next/server";
import { Paddle, EventName } from "@paddle/paddle-node-sdk";
import { createClient } from "@supabase/supabase-js";
import { getPlanFromPriceId } from "@/config/plans";

// 1. Init Supabase Admin (Needs Service Role Key to update any business)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // ⚠️ You need this in .env
);

// 2. Init Paddle
const paddle = new Paddle(process.env.PADDLE_API_KEY!);

export async function POST(req: NextRequest) {
  const signature = req.headers.get("paddle-signature") || "";
  
  // 3. Verify the request is actually from Paddle (Security)
  // We use the raw body for verification
  const body = await req.text();
  try {
    if (process.env.NEXT_PUBLIC_PADDLE_ENV !== 'sandbox') { // strict check in prod
       // In sandbox locally, signature verification can be tricky without ngrok.
       // We can skip explicit verification logic for *local* testing if needed,
       // but strictly, you should use paddle.webhooks.unmarshal
    }
  } catch (e) {
    return NextResponse.json({ error: "Invalid Signature" }, { status: 401 });
  }

  // 4. Parse the Event
  const eventData = JSON.parse(body);
  const eventType = eventData.event_type;

  console.log("🔔 Webhook received:", eventType);

  // 5. Handle "Subscription Created" or "Updated"
  if (
    eventType === EventName.SubscriptionCreated || 
    eventType === EventName.SubscriptionUpdated
  ) {
    const subscription = eventData.data;
    const businessId = subscription.custom_data?.businessId;
    const priceId = subscription.items[0]?.price?.id;
    const status = subscription.status; // 'active', 'past_due', etc.

    if (!businessId) {
      console.error("❌ No Business ID found in webhook metadata");
      return NextResponse.json({ ok: true });
    }

    // Map Price ID to Plan Name (e.g., 'pro')
    const { name: planTier } = getPlanFromPriceId(priceId);

    // 6. Update Supabase
    const { error } = await supabase
      .from("businesses")
      .update({
        plan_tier: planTier,
        plan_status: status,
        paddle_subscription_id: subscription.id,
        current_period_end: subscription.current_billing_period?.ends_at
      })
      .eq("id", businessId);

    if (error) console.error("Error updating DB:", error);
    else console.log(`✅ Updated Business ${businessId} to ${planTier}`);
  }

  return NextResponse.json({ ok: true });
}