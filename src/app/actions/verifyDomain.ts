"use server";

import { createClient } from "@/utils/supabase/server";
import dns from "dns/promises";

export async function verifyDomainOwnership(businessId: string, method: 'dns' | 'meta') {
  const supabase = await createClient();

  // 1. Get Business Data
  const { data: business, error } = await supabase
    .from("businesses")
    .select("domain, verification_token")
    .eq("id", businessId)
    .single();

  if (error || !business || !business.verification_token) {
    return { success: false, error: "Business record not found." };
  }

  const domain = business.domain.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const token = business.verification_token;

  try {
    // --- OPTION A: DNS TXT CHECK ---
    if (method === 'dns') {
      const txtRecords = await dns.resolveTxt(domain);
      const flatRecords = txtRecords.flat();
      const expectedRecord = `validhub-site-verification=${token}`;

      const isVerified = flatRecords.includes(expectedRecord);

      if (!isVerified) {
        return { success: false, error: `DNS record not found yet. It may take a few minutes to propagate. Found: ${flatRecords.length} records.` };
      }
    } 
    
    // --- OPTION B: META TAG CHECK ---
    else if (method === 'meta') {
      // Fetch the homepage
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout
      
      const response = await fetch(`https://${domain}`, { 
        signal: controller.signal,
        headers: { 'User-Agent': 'ValidHub-Verifier/1.0' } 
      });
      clearTimeout(timeoutId);

      const html = await response.text();
      const expectedMeta = `<meta name="validhub-verify" content="${token}"`;
      
      // Simple string check (robust enough for standard implementations)
      if (!html.includes(expectedMeta)) {
        return { success: false, error: "Meta tag not found on homepage source code." };
      }
    }

    // --- SUCCESS: UPDATE DB ---
    await supabase
      .from("businesses")
      .update({ is_verified: true, status: 'active' })
      .eq("id", businessId);

    return { success: true };

  } catch (err: any) {
    console.error("Verification Error:", err);
    return { success: false, error: `Verification failed: ${err.message}` };
  }
}