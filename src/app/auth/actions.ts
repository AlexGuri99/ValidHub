"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function login(formData: FormData) {
  const supabase = await createClient();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function signup(formData: FormData) {
  const supabase = await createClient();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  
  // CHANGED: Auto-generate username from email + random suffix
  // e.g. "john" + "5821" = "john5821"
  const emailPrefix = email.split("@")[0].replace(/[^a-zA-Z0-9]/g, ""); // Remove special chars
  const randomSuffix = Math.floor(1000 + Math.random() * 9000); // 4-digit random
  const generatedUsername = `${emailPrefix}${randomSuffix}`;

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username: generatedUsername, // Pass the generated username to DB
        avatar_url: "", 
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true };
}