/**
 * Verifies if a user's email matches an invoice email, 
 * allowing domain-level matches for corporate B2B clients 
 * while blocking domain-level matches for free consumer emails.
 */
export function verifyEmailMatch(userEmail: string, invoiceEmail: string): boolean {
  if (!userEmail || !invoiceEmail) return false;

  const uEmail = userEmail.toLowerCase().trim();
  const iEmail = invoiceEmail.toLowerCase().trim();

  // 1. Exact Match (Always passes)
  if (uEmail === iEmail) return true;

  // 2. Extract Domains
  const userDomain = uEmail.split('@')[1];
  const invoiceDomain = iEmail.split('@')[1];

  if (!userDomain || !invoiceDomain) return false;

  // 3. The "Free Email" Blacklist
  const freeEmailDomains = new Set([
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 
    'live.com', 'aol.com', 'icloud.com', 'protonmail.com', 
    'mail.com', 'zoho.com', 'yandex.com'
  ]);

  // 4. If either email is from a free provider, they MUST exact-match. 
  if (freeEmailDomains.has(invoiceDomain) || freeEmailDomains.has(userDomain)) {
    return false;
  }

  // 5. B2B Corporate Match!
  return userDomain === invoiceDomain;
}