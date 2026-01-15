"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function createReview(
  businessId: string, 
  rating: number, 
  content: string, 
  isAnonymous: boolean,
  verificationType: 'gold' | 'silver' | 'none', // <--- NEW PARAMETER
  nullifierHash?: string 
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // 1. ZK/Nullifier Enforcement (Only for Gold)
  if (verificationType === 'gold' && nullifierHash) {
    const { error: insertError } = await supabase
      .from("nullifiers")
      .insert({
        nullifier_hash: nullifierHash,
        business_id: businessId
      });
      
    if (insertError) {
       if (insertError.code === '23505') {
           return { error: "This receipt has already been used to review this company." };
       }
       console.error("Nullifier Error:", insertError);
       return { error: "Verification system failed. Please try again." };
    }
  }

  // 2. Insert the Review
  const { error } = await supabase.from("reviews").insert({
    business_id: businessId,
    user_id: user.id,
    rating,
    content,
    is_anonymous: isAnonymous,
    verification_type: verificationType // <--- USE THE PASSED VALUE
  });

  if (error) {
    console.error("Review Insert Error:", error);
    return { error: error.message };
  }

  revalidatePath(`/company/${businessId}`);
  return { success: true };
}