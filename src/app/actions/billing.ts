"use server";

// We use the server client just for auth checks if needed later
import { createClient } from "@/utils/supabase/server";

const PADDLE_API_KEY = process.env.PADDLE_API_KEY;
const PADDLE_API_URL = process.env.NEXT_PUBLIC_PADDLE_ENV === 'sandbox' 
  ? "https://sandbox-api.paddle.com" 
  : "https://api.paddle.com";

/**
 * 1. Get a secure link from Paddle to update payment method
 */
export async function getUpdatePaymentUrl(subscriptionId: string) {
  // Security Note: In a production app, you should check here if the 
  // current user actually owns this subscriptionId via Supabase.
  
  try {
    const response = await fetch(`${PADDLE_API_URL}/subscriptions/${subscriptionId}/update-payment-method-transaction`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${PADDLE_API_KEY}`,
        "Content-Type": "application/json",
      },
    });
    
    const data = await response.json();
    return data.data?.checkout?.url; 
  } catch (error) {
    console.error("Paddle Error:", error);
    return null;
  }
}

/**
 * 2. Cancel a subscription (effective at end of billing period)
 */
export async function cancelSubscription(subscriptionId: string) {
  try {
    const response = await fetch(`${PADDLE_API_URL}/subscriptions/${subscriptionId}/cancel`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${PADDLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ effective_from: "next_billing_period" })
    });
    
    if (!response.ok) {
        const err = await response.json();
        console.error("Paddle Cancel Error:", err);
        return { error: "Failed to cancel subscription." };
    }

    return { success: true };
  } catch (error) {
    return { error: "Network error connecting to billing provider." };
  }
}