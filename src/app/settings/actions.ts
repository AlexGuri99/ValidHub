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

  // 1. Call the Postgres function we just created
  const { error } = await supabase.rpc('delete_user');

  if (error) {
    console.error("Delete Account Error:", error);
    return { error: "Failed to delete account. Please try again." };
  }

  // 2. Clear the session locally since the user is gone
  await supabase.auth.signOut();
  
  return { success: true };
}