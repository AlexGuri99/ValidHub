"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

// --- NEW HELPER: Cleans any input into a raw domain (e.g., "validhub.net") ---
function getCleanDomain(input: string): string {
  try {
    let urlString = input.trim().toLowerCase();
    // Add protocol if missing so URL parser works
    if (!/^https?:\/\//i.test(urlString)) {
        urlString = `https://${urlString}`;
    }
    const url = new URL(urlString);
    // Return hostname without 'www.'
    return url.hostname.replace(/^www\./, '');
  } catch {
    return input.trim().toLowerCase(); // Fallback if parsing fails
  }
}

// 1. Check Domain Status
export async function checkDomainStatus(domainInput: string) {
  const supabase = await createClient();

  // 👇 Clean the search input
  const cleanDomain = getCleanDomain(domainInput);

  const domainRegex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
  if (!domainRegex.test(cleanDomain)) {
       return { error: "Please enter a valid domain (e.g., business.com)" };
  }

  // 👇 Search the DB using the clean domain
  const { data, error } = await supabase
    .from("businesses")
    .select("name")
    .eq("domain", cleanDomain)
    .maybeSingle();

  if (error) {
    console.error("Domain check error:", error);
    return { error: "Could not verify domain. Please try again." };
  }

  if (data) {
    return { status: "claimed", businessName: data.name };
  } else {
    return { status: "available" };
  }
}

// 2. Create Business
export async function createBusiness(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const rawDomainInput = formData.get("domain") as string;
  // 👇 Clean the input before saving it
  const cleanDomain = getCleanDomain(rawDomainInput);

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  let logo = formData.get("logo") as string; 
  const stripeId = formData.get("stripe_merchant_id") as string;
  const paypalEmail = formData.get("paypal_merchant_email") as string;
  const dkimSelector = formData.get("dkim_selector") as string;

  // Auto-Fetch Favicon Logic
  if (!logo || logo.trim() === "") {
    try {
      logo = `https://www.google.com/s2/favicons?domain=${cleanDomain}&sz=128`;
    } catch (e) {
      console.warn("Could not generate favicon URL:", e);
      logo = ""; 
    }
  }

  // Insert Business
  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .insert({
      domain: cleanDomain, // 👇 Save the clean domain to the DB
      name,
      description,
      logo: logo || null,
      stripe_merchant_id: stripeId || null,
      paypal_merchant_email: paypalEmail || null,
      dkim_selector: dkimSelector || null,
      claimed_at: new Date().toISOString(),
      plan_tier: 'free'
    })
    .select()
    .single();

  if (businessError) {
    console.error("Create Business Error:", businessError);
    return { error: businessError.message };
  }

  // Link User as Admin
  const { error: linkError } = await supabase
    .from("business_admins")
    .insert({
      business_id: business.id,
      profile_id: user.id
    });

  if (linkError) {
    console.error("Link Admin Error:", linkError);
    return { error: "Business created but failed to link account." };
  }

  revalidatePath("/business");
  return { success: true };
}