"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function createReview(businessId: string, rating: number, content: string) {
  const supabase = await createClient();

  // 1. Check Authentication
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: "You must be logged in to post a review." };
  }

  // 2. Validate Input
  if (!content || content.trim().length < 10) {
    return { error: "Review must be at least 10 characters long." };
  }
  if (rating < 1 || rating > 5) {
    return { error: "Please select a valid rating (1-5 stars)." };
  }

  // 3. Insert into Database
  const { error } = await supabase
    .from("reviews")
    .insert({
      business_id: businessId,
      user_id: user.id,
      rating: rating,
      content: content.trim(),
      // status: 'active' // Ensure your DB defaults this to 'active' or 'pending'
    });

  if (error) {
    console.error("Review Insert Error:", error);
    return { error: "Failed to post review. Please try again." };
  }

  // 4. Update the UI
  revalidatePath(`/company/[slug]`); // This refreshes the company page
  return { success: true };
}