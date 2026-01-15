"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function createReview(
  businessId: string, 
  rating: number, 
  content: string, 
  isAnonymous: boolean,
  nullifierHash?: string 
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // 1. ZK/Nullifier Enforcement
  if (nullifierHash) {
    // Attempt to insert the lock immediately into 'nullifiers'
    // If it fails (duplicate), we know it's already used.
    const { error: insertError } = await supabase
      .from("nullifiers") // <--- CORRECT TABLE NAME
      .insert({
        nullifier_hash: nullifierHash,
        business_id: businessId
      });
      
    // Check specifically for duplicate key violation (Code 23505 in Postgres)
    if (insertError) {
       if (insertError.code === '23505') {
           return { error: "This receipt has already been used to review this company." };
       }
       console.error("Nullifier Error:", insertError);
       // CRITICAL: Stop here if we can't verify uniqueness
       return { error: "Verification system failed. Please try again." };
    }
  }

  // 2. Insert the Review (Only happens if Step 1 succeeded)
  const { error } = await supabase.from("reviews").insert({
    business_id: businessId,
    user_id: user.id,
    rating,
    content,
    is_anonymous: isAnonymous,
    verification_type: nullifierHash ? 'gold' : 'none' 
  });

  if (error) {
    console.error("Review Insert Error:", error);
    return { error: error.message };
  }

  revalidatePath(`/company/${businessId}`);
  return { success: true };
}