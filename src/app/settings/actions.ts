"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateEmail(newEmail: string) {
  const supabase = await createClient();
  
  const { error } = await supabase.auth.updateUser({ email: newEmail });

  if (error) return { error: error.message };
  
  // Usually requires email confirmation
  return { success: "Confirmation link sent to your new email." };
}

export async function updatePassword(password: string) {
  const supabase = await createClient();
  
  const { error } = await supabase.auth.updateUser({ password });

  if (error) return { error: error.message };

  return { success: "Password updated successfully." };
}

export async function deleteAccount() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "User not found." };
  }

  // 1. Calculate the user's final review count
  const { count } = await supabase
    .from('reviews')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  const finalCount = count || 0;

  // 2. Anonymize reviews AND save the historical count
  // This "freezes" their reputation on the review itself
  const { error: updateError } = await supabase
    .from('reviews')
    .update({ 
      is_anonymous: true,
      author_historical_review_count: finalCount 
    })
    .eq('user_id', user.id);

  if (updateError) {
    console.error("Error anonymizing reviews:", updateError);
  }

  // 3. Delete the User
  const { error } = await supabase.rpc('delete_user');
  if (error) {
    console.error("Delete Account Error:", error);
    return { error: "Failed to delete account. Please try again." };
  }
  await supabase.auth.signOut();
  return { success: true };
}