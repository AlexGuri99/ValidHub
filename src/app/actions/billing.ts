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

  } catch (error) {
    console.error("❌ Paddle Error (Update Link):", error);

    // Log detailed API errors if available
    if (error && typeof error === 'object' && 'errors' in error) {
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
    // 1. Tell Paddle to cancel at the END of the term, not immediately
    await paddle.subscriptions.cancel(subscriptionId, {
      effectiveFrom: 'next_billing_period' // <--- THIS IS THE CRUCIAL LINE
    });

    const supabase = await createClient(); // Your server-side Supabase client

    // 2. Optimistically update your local database so the UI updates instantly
    // (This avoids waiting for the webhook to fire)
    await supabase
      .from("businesses")
      .update({ plan_status: "canceled" })
      .eq("paddle_subscription_id", subscriptionId);

    await supabase
      .from("subscriptions")
      .update({ status: "canceled" })
      .eq("paddle_subscription_id", subscriptionId);

    return { success: true };
  } catch (error) {
    console.error("Error canceling subscription:", error);
    return { success: false, error: "Failed to cancel subscription" };
  }
}

// 1. Fetch History (Fixed & Debugging Enabled)
export async function getSubscriptionTransactions(subscriptionId: string): Promise<TransactionItem[]> {
  console.log(`🔍 Finding transactions for Sub ID: ${subscriptionId}`);

  try {
    // Attempt request WITHOUT 'orderBy' to reduce potential format errors
    const transactionCollection = paddle.transactions.list({
      subscriptionId: [subscriptionId],
      perPage: 20,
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

  } catch (error) {
    console.error("❌ Error fetching transactions:", error);

    // 👇 THIS IS CRITICAL: Log the hidden 'errors' array to see exactly what is wrong
    if (error && typeof error === 'object' && 'errors' in error) {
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
    const paymentInfo = { brand: null, last4: null };

    // 1. Try to get ID from Subscription
    // 1. Try to get ID from Subscription safely
    const sub = subscription as unknown as Record<string, unknown>;
    const rawPmId = sub.paymentMethodId || sub.payment_method_id;

    // Safely force TypeScript to recognize this as a string
    const pmId = typeof rawPmId === 'string' ? rawPmId : undefined;

    // 2. FALLBACK: Check the latest Transaction
    // We do this if ID is missing OR if we just want to confirm details
    if (!paymentInfo.brand) {
      try {
        const transactions = await paddle.transactions.list({
          subscriptionId: [subscriptionId],
          perPage: 1,
          status: ['completed', 'billed'],
        });

        for await (const txn of transactions) {
          const payments = txn.payments;
          if (payments && payments.length > 0) {
            const payment = payments[0];

            // ⚡️ KEY FIX: Grab details HERE directly. 
            // Don't wait to look up the ID later.
            if (payment.methodDetails?.card) {
              // @ts-expect-error - bypassing strict Paddle typing
              paymentInfo.brand = payment.methodDetails.card.type;
              // @ts-expect-error - bypassing strict Paddle typing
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
        // @ts-expect-error - bypassing strict Paddle typing
        if (method.type === 'card' || method.type === 'credit_card') {
          // @ts-expect-error - bypassing strict Paddle typing
          paymentInfo.brand = method.card?.type;
          // @ts-expect-error - bypassing strict Paddle typing
          paymentInfo.last4 = method.card?.last4;
        } else if (method.type === 'paypal') {
          // @ts-expect-error - bypassing strict Paddle typing
          paymentInfo.brand = 'paypal';
        }
      } catch (error) {
        // Silently fail here, as we likely already have info or the ID is invalid
        console.warn("Could not fetch stored payment method (using fallback instead)", error);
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

export async function upgradeSubscription(subscriptionId: string, newPriceId: string) {
  try {
    console.log(`⬆️ Upgrading Sub: ${subscriptionId} to Price: ${newPriceId}`);

    // Update the subscription in Paddle
    const updatedSub = await paddle.subscriptions.update(subscriptionId, {
      items: [
        {
          priceId: newPriceId,
          quantity: 1
        }
      ],
      // This tells Paddle to charge the prorated difference immediately
      prorationBillingMode: 'prorated_immediately' 
    });

    return { success: true, status: updatedSub.status };
  } catch (error) {
    console.error("❌ Failed to upgrade subscription:", error);
    if (error && typeof error === 'object' && 'errors' in error) {
      console.error("🕵️‍♂️ PADDLE ERROR:", JSON.stringify(error.errors, null, 2));
    }
    return { success: false, error: "Upgrade failed. Please contact support." };
  }
}