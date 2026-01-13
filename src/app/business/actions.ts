"use server";

import { createClient } from "@/utils/supabase/server";

export async function checkDomainStatus(domainInput: string) {
  const supabase = await createClient();

  let rootDomain: string;

  // 1. VALIDATION & PARSING
  try {
    // Ensure input has a protocol so the URL constructor works
    // (e.g. "google.com" -> "https://google.com")
    let urlString = domainInput.trim();
    if (!/^https?:\/\//i.test(urlString)) {
        urlString = `https://${urlString}`;
    }

    const url = new URL(urlString);
    const hostname = url.hostname.toLowerCase();

    // Regex to ensure it looks like a valid domain (e.g., has a TLD like .com)
    // This prevents inputs like "hello", "test", "123" from passing.
    // It requires at least one dot and valid characters.
    const domainRegex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
    
    if (!domainRegex.test(hostname)) {
         return { error: "Please enter a valid domain (e.g., business.com)" };
    }

    // 2. NORMALIZATION (Handle www vs non-www)
    // Remove 'www.' from the start to standardize
    rootDomain = hostname.replace(/^www\./, '');

  } catch (e) {
    // Catches generic URL parsing errors
    return { error: "Invalid URL format." };
  }

  // 3. CONSTRUCT DB FORMAT
  // You stated DB saves as: "https://oculusproxies.com/"
  const dbFormattedDomain = `https://${rootDomain}/`;

  // 4. CHECK DB
  const { data, error } = await supabase
    .from("businesses")
    .select("name")
    .eq("domain", dbFormattedDomain)
    .maybeSingle();

  if (error) {
    console.error("Domain check error:", error);
    return { error: "Could not verify domain. Please try again." };
  }

  // 5. RETURN RESULT
  if (data) {
    return { status: "claimed", businessName: data.name };
  } else {
    return { status: "available" };
  }
}