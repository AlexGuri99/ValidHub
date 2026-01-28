"use server";

import { createClient } from "@/utils/supabase/server";
import { Paddle, Environment } from "@paddle/paddle-node-sdk";

export interface TransactionItem {
  id: string;
  date: string;
  amount: string;
  currency: string;
  status: string;
  invoiceId: string | null;
}

const paddle = new Paddle(process.env.PADDLE_API_KEY!, {
  environment: process.env.NEXT_PUBLIC_PADDLE_ENV === 'sandbox' 
    ? Environment.sandbox 
    : Environment.production
});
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

// ... keep your imports and interfaces ...

// 1. Fetch History (Fixed & Debugging Enabled)
export async function getSubscriptionTransactions(subscriptionId: string): Promise<TransactionItem[]> {
  console.log(`🔍 Finding transactions for Sub ID: ${subscriptionId}`);

  try {
    // Attempt request WITHOUT 'orderBy' to reduce potential format errors
    const transactionCollection = paddle.transactions.list({
      subscriptionId: [subscriptionId], 
      perPage: 20,
      // orderBy: 'created_at=DESC' // ❌ Commenting this out to fix "Invalid Request"
    });

    const transactions: TransactionItem[] = [];

    for await (const txn of transactionCollection) {
      transactions.push({
        id: txn.id,
        date: txn.createdAt,
        amount: txn.details?.totals?.total || "0",
        currency: txn.currencyCode,
        status: txn.status,
        invoiceId: txn.invoiceId || null,
      });

      if (transactions.length >= 20) break;
    }

    console.log(`✅ Total Transactions Found: ${transactions.length}`);
    return transactions;

  } catch (error: any) {
    console.error("❌ Error fetching transactions:", error);
    
    // 👇 THIS IS CRITICAL: Log the hidden 'errors' array to see exactly what is wrong
    if (error && error.errors) {
      console.error("🕵️‍♂️ DETAILED PADDLE ERROR:", JSON.stringify(error.errors, null, 2));
    }
    
    return [];
  }
}

// 2. Generate PDF Link (On Demand)
// FIX C: Accept 'transactionId' and use 'paddle.transactions.getInvoicePdf'
export async function getInvoicePdf(transactionId: string) {
  try {
    const pdf = await paddle.transactions.getInvoicePDF(transactionId);
    return { url: pdf.url };
  } catch (error) {
    console.error("Error fetching PDF:", error);
    return { url: null };
  }
}

/* 3. Get Subscription Details */
export async function getSubscriptionDetails(subscriptionId: string) {
  try {
    const subscription = await paddle.subscriptions.get(subscriptionId);
    
    // Check Root Cycle (Standard) OR First Item's Price Cycle (Fallback)
    const interval = subscription.billingCycle?.interval || 
                     subscription.items[0]?.price?.billingCycle?.interval;

    return { 
      interval: interval,
      // 👇 NEW: specific dates from Paddle
      nextPaymentDate: subscription.nextBilledAt || subscription.currentBillingPeriod?.endsAt, 
      startDate: subscription.startedAt || subscription.createdAt
    };
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return { interval: null, nextPaymentDate: null, startDate: null };
  }
}