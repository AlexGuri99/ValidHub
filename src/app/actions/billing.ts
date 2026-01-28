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
/**
 * 1. Get a secure link from Paddle to update payment method
 * (Updated to use SDK + Error Logging)
 */
export async function getUpdatePaymentUrl(subscriptionId: string) {
  try {
    // 🔍 Log what we are asking for
    console.log(`🔗 Generating Update Link for: ${subscriptionId}`);

    // Use the SDK method instead of manual fetch
    const transaction = await paddle.subscriptions.getPaymentMethodChangeTransaction(subscriptionId);
    
    // The SDK returns the transaction object directly
    if (transaction && transaction.checkout && transaction.checkout.url) {
        console.log("   ✅ Link generated:", transaction.checkout.url);
        return transaction.checkout.url;
    }

    console.error("   ❌ Transaction created but no URL found:", transaction);
    return null;

  } catch (error: any) {
    console.error("❌ Paddle Error (Update Link):", error);
    
    // Log detailed API errors if available
    if (error && error.errors) {
       console.error("🕵️‍♂️ DETAILED ERROR:", JSON.stringify(error.errors, null, 2));
    }
    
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

/* 3. Get Subscription Details (Optimized) */
export async function getSubscriptionDetails(subscriptionId: string) {
  try {
    const subscription = await paddle.subscriptions.get(subscriptionId);
    let paymentInfo = { brand: null, last4: null };

    // 1. Try to get ID from Subscription
    const sub = subscription as any;
    let pmId = sub.paymentMethodId || sub.payment_method_id;

    // 2. FALLBACK: Check the latest Transaction
    // We do this if ID is missing OR if we just want to confirm details
    if (!paymentInfo.brand) {
        try {
            const transactions = await paddle.transactions.list({
                subscriptionId: [subscriptionId],
                perPage: 1, 
                status: ['completed', 'billed'], 
            });
            
            // @ts-ignore 
            for await (const txn of transactions) {
                // @ts-ignore
                const payments = txn.payments; 
                if (payments && payments.length > 0) {
                   const payment = payments[0];

                   // ⚡️ KEY FIX: Grab details HERE directly. 
                   // Don't wait to look up the ID later.
                   if (payment.methodDetails?.card) {
                       // @ts-ignore
                       paymentInfo.brand = payment.methodDetails.card.type;
                       // @ts-ignore
                       paymentInfo.last4 = payment.methodDetails.card.last4;
                   }
                   
                   // If we found the info, stop looking
                   if (paymentInfo.brand) break;
                }
            }
        } catch (err) {
            console.log("Fallback transaction check failed", err);
        }
    }

    // 3. Only fetch from API if we have an ID but NO details yet
    // (This avoids the 404 error you saw)
    if (pmId && !paymentInfo.brand && subscription.customerId) {
        try {
            const method = await paddle.paymentMethods.get(subscription.customerId, pmId);
            // @ts-ignore
            if (method.type === 'card' || method.type === 'credit_card') {
                // @ts-ignore
                paymentInfo.brand = method.card?.type; 
                // @ts-ignore
                paymentInfo.last4 = method.card?.last4;
            } else if (method.type === 'paypal') {
                 // @ts-ignore
                paymentInfo.brand = 'paypal';
            }
        } catch (e) {
            // Silently fail here, as we likely already have info or the ID is invalid
            console.warn("Could not fetch stored payment method (using fallback instead)");
        }
    }

    const interval = subscription.billingCycle?.interval || 
                     subscription.items[0]?.price?.billingCycle?.interval;

    return { 
      interval,
      nextPaymentDate: subscription.nextBilledAt || subscription.currentBillingPeriod?.endsAt, 
      startDate: subscription.startedAt || subscription.createdAt,
      paymentInfo 
    };
  } catch (error) {
    console.error("Error fetching subscription:", error);
    return { interval: null, nextPaymentDate: null, startDate: null, paymentInfo: null };
  }
}