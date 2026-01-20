"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function createReview(
  businessId: string, 
  rating: number, 
  content: string, 
  isAnonymous: boolean,
  verificationType: 'gold' | 'silver' | 'none',
  nullifierHash?: string 
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // ... (Keep the Nullifier Logic for Gold Reviews) ...
  if (verificationType === 'gold' && nullifierHash) {
     // ... keep existing check ...
  }

  // Insert the Review
  const { error } = await supabase.from("reviews").insert({
    business_id: businessId,
    user_id: user.id,
    rating,
    content,
    is_anonymous: isAnonymous,
    verification_type: verificationType
  });

  if (error) {
    console.error("Review Insert Error:", error);
    return { error: error.message };
  }

  revalidatePath(`/company`); 
  return { success: true };
}