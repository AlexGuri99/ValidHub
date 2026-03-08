export const PADDLE_PRICES = {
  monthly: {
    Lite: "pri_01kk72ryx8xavzk966w7g6scb6", 
    Pro: "pri_01kk72w9thms93b7bz82js305b",
    //Advanced: "pri_01kfxcpf8byccex25x8g99p8fc",
  },
  yearly: {
    Lite: "pri_01kk72t4czgcsmwt5ts0cwm7h7",
    Pro: "pri_01kk72x2091df367a7n6vw0yfw",
    //Advanced: "pri_01kfxct08g0037qx40d1pt1qap",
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