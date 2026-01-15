"use server";

import { createClient } from "@/utils/supabase/server";

export async function checkReceiptStatus(nullifierHash: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("nullifiers")
    .select("nullifier_hash") 
    .eq("nullifier_hash", nullifierHash)
    .maybeSingle();

  if (error) {
    console.error("Nullifier Check Error:", error);
    return { available: false, error: "System error checking receipt." };
  }
  // If data exists, the receipt is taken.
  if (data) {
    return { available: false, error: "This receipt has already been used." };
  }
  return { available: true };
}