"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function replyToReview(reviewId: string, content: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // 1. Fetch review to check ownership AND if a reply already exists
  const { data: review } = await supabase
    .from('reviews')
    .select('business_id, reply_content') // <--- Request reply_content too
    .eq('id', reviewId)
    .single();

  if (!review) return { error: "Review not found" };

  // 🔒 STRICT CHECK: Prevent double replies
  if (review.reply_content) {
      return { error: "You have already replied to this review. Editing is not allowed." };
  }

  // 2. Verify admin permissions
  const { data: admin } = await supabase
    .from('business_admins')
    .select('id')
    .eq('business_id', review.business_id)
    .eq('profile_id', user.id)
    .single();

  if (!admin) return { error: "You do not have permission to reply to this review." };

  // 3. Save the reply
  const { error } = await supabase
    .from('reviews')
    .update({
      reply_content: content,
      replied_at: new Date().toISOString()
    })
    .eq('id', reviewId);

  if (error) return { error: error.message };

  revalidatePath(`/company`);
  return { success: true };
}