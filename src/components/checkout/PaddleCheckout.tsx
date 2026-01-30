"use client";

import { useEffect, useState } from "react";
import { initializePaddle, Paddle } from "@paddle/paddle-js";
import { useRouter } from "next/navigation";

interface Props {
  priceId: string;
  email?: string;
  userId?: string;
}

export default function PaddleCheckout({ priceId, email, userId }: Props) {
  const [paddle, setPaddle] = useState<Paddle>();
  const router = useRouter();

  useEffect(() => {
    initializePaddle({ 
      environment: process.env.NEXT_PUBLIC_PADDLE_ENV === 'production' ? 'production' : 'sandbox',
      token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN!,
      eventCallback: (data) => {
        // 👈 LISTEN FOR SUCCESS EVENT
        if (data.name === "checkout.completed") {
            // Force redirect to dashboard with success flag
            window.location.href = "/dashboard"; 
        }
      }
    }).then((paddleInstance) => {
      if (paddleInstance) {
        setPaddle(paddleInstance);
      }
    });
  }, []);

  useEffect(() => {
    if (paddle && priceId) {
      paddle.Checkout.open({
        settings: {
          displayMode: "inline", // THIS IS KEY: Embeds it instead of popup
          theme: "light",
          locale: "en",
          frameTarget: "checkout-container", // The ID of the div to render into
          frameInitialHeight: 450,
          frameStyle: "width: 100%; min-width: 312px; background-color: transparent; border: none;",
        },
        items: [{ priceId, quantity: 1 }],
        customer: {
          email: email || "",
        },
        customData: {
          userId: userId, // Pass metadata for webhook matching
        },
      });
    }
  }, [paddle, priceId, email, userId]);

  return (
    <div className="w-full min-h-[400px]">
      {/* Paddle will inject the iframe into this div */}
      <div id="checkout-container" className="checkout-container"></div>
    </div>
  );
}