import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getPlanFromPriceId } from "@/config/plans";

export async function POST(req: NextRequest) {
  // 1. HARDCODE THE VARIABLES (Bypassing Hostinger Env Issues)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vgtvvlogdhbclbtjbiko.supabase.co"; // Your URL
  
  // 👇 PASTE YOUR LONG "service_role" KEY INSIDE THESE QUOTES
  const serviceKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZndHZ2bG9nZGhiY2xidGpiaWtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODEzNzY3MSwiZXhwIjoyMDgzNzEzNjcxfQ.yDJ6jg7Dac4zl8o8FEQ4TfDufxow0VI056fX7uyYvx0"; 

  if (!serviceKey || serviceKey === "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZndHZ2bG9nZGhiY2xidGpiaWtvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODEzNzY3MSwiZXhwIjoyMDgzNzEzNjcxfQ.yDJ6jg7Dac4zl8o8FEQ4TfDufxow0VI056fX7uyYvx0") {
    return NextResponse.json({ 
      status: "Error", 
      message: "You forgot to paste the Service Key in the code!" 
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

  // 3. Logic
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
      return NextResponse.json({ status: "Error", message: "No User ID in custom_data" }, { status: 400 });
    }

    // Plan Mapping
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

    return NextResponse.json({ 
      status: "Success", 
      message: `Updated User ${userId} to ${planTier}` 
    }, { status: 200 });
  }

  return NextResponse.json({ ok: true });
}