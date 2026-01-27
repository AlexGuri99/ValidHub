export const PADDLE_PRICES = {
  monthly: {
    Lite: "pri_01kfx532y8c53nqgpsz8cr811q", 
    Pro: "pri_01kfxckr1ss0pcs1gj484br2p7",
    Advanced: "pri_01kfxcpf8byccex25x8g99p8fc",
  },
  yearly: {
    Lite: "pri_01kfxcgj9sp1gjgmqyf8ach9xz",
    Pro: "pri_01kfxcvr0zty21g64ad448w0n7",
    Advanced: "pri_01kfxct08g0037qx40d1pt1qap",
  }
};

// Helper to find plan name by ID
export function getPlanFromPriceId(priceId: string) {
  for (const [plan, id] of Object.entries(PADDLE_PRICES.monthly)) {
    if (id === priceId) return { name: plan.toLowerCase(), interval: 'month' };
  }
  for (const [plan, id] of Object.entries(PADDLE_PRICES.yearly)) {
    if (id === priceId) return { name: plan.toLowerCase(), interval: 'year' };
  }
  return { name: 'free', interval: 'month' };
}