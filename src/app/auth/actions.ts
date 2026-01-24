"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

// UPDATE: Accept 'expectedRole' to enforce portal restrictions
export async function login(formData: FormData, expectedRole: 'consumer' | 'business' = 'consumer') {
  const supabase = await createClient();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  // 1. Attempt basic authentication (checks email/password validity)
  const { data: { user }, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !user) {
    return { error: "Invalid login credentials" };
  }

  // 2. Fetch the user's profile to check their role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  // 3. Enforce Role Restriction
  // If no profile exists OR the role doesn't match the portal we are on...
  if (!profile || profile.role !== expectedRole) {
    // ...Sign them out immediately
    await supabase.auth.signOut();
    
    // ...Return specific error to mimic "Account doesn't exist"
    return { error: "Account does not exist." };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

// ... (Keep signup and other functions as they were) ...
export async function signup(formData: FormData, role: 'consumer' | 'business' = 'consumer') {
  const supabase = await createClient();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const redirectUrl = formData.get("redirectUrl") as string;
  
  const emailPrefix = email.split("@")[0].replace(/[^a-zA-Z0-9]/g, ""); 
  const randomSuffix = Math.floor(1000 + Math.random() * 9000); 
  const generatedUsername = `${emailPrefix}${randomSuffix}`;

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectUrl,
      data: {
        username: generatedUsername,
        avatar_url: "",
        role: role, 
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true };
}