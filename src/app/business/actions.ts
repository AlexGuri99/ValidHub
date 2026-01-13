"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

// 1. Check Domain Status
export async function checkDomainStatus(domainInput: string) {
  const supabase = await createClient();

  let rootDomain: string;

  try {
    let urlString = domainInput.trim();
    if (!/^https?:\/\//i.test(urlString)) {
        urlString = `https://${urlString}`;
    }

    const url = new URL(urlString);
    const hostname = url.hostname.toLowerCase();
    const domainRegex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
    
    if (!domainRegex.test(hostname)) {
         return { error: "Please enter a valid domain (e.g., business.com)" };
    }

    rootDomain = hostname.replace(/^www\./, '');

  } catch (e) {
    return { error: "Invalid URL format." };
  }

  const dbFormattedDomain = `https://${rootDomain}/`;

  const { data, error } = await supabase
    .from("businesses")
    .select("name")
    .eq("domain", dbFormattedDomain)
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

  // Get Current User
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // Extract Data
  const domainInput = formData.get("domain") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  let logo = formData.get("logo") as string; // We might modify this
  const stripeId = formData.get("stripe_merchant_id") as string;
  const paypalEmail = formData.get("paypal_merchant_email") as string;
  const dkimSelector = formData.get("dkim_selector") as string;

  // --- NEW: Auto-Fetch Favicon Logic ---
  if (!logo || logo.trim() === "") {
    try {
      // 1. Extract hostname (e.g. https://google.com/foo -> google.com)
      // Ensure protocol exists for URL constructor
      const urlStr = domainInput.startsWith('http') ? domainInput : `https://${domainInput}`;
      const hostname = new URL(urlStr).hostname;

      // 2. Use Google's S2 service (sz=128 gives a 128x128 image)
      logo = `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`;
    } catch (e) {
      console.warn("Could not generate favicon URL:", e);
      // Fallback: Leave as null, UI will show the first letter
      logo = ""; 
    }
  }
  // -------------------------------------

  // Insert Business
  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .insert({
      domain: domainInput,
      name,
      description,
      logo: logo || null, // Save the generated URL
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