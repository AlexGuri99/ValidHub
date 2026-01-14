"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

// Update the function signature to accept isAnonymous
export async function createReview(
  businessId: string, 
  rating: number, 
  content: string, 
  isAnonymous: boolean
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase.from("reviews").insert({
    business_id: businessId,
    user_id: user.id,
    rating,
    content,
    is_anonymous: isAnonymous,
    verification_type: 'none'
  });

  if (error) return { error: error.message };

  revalidatePath(`/company/${businessId}`);
  return { success: true };
}