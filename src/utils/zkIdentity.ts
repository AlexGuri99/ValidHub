import PostalMime from 'postal-mime';
import SHA256 from 'crypto-js/sha256';

const PLATFORM_SALT = "VALIDHUB_PUBLIC_SALT_V1"; 

export interface VerificationConfig {
  expectedDomain: string | null;     
  stripeId?: string | null;          
  paypalEmail?: string | null;       
  receiptIdentifier?: string | null; 
}

interface IdentityCheckResult {
  isValid: boolean;
  nullifier?: string;
  error?: string;
  extractedEmail?: string;
}

export async function processEmailVerification(
  file: File, 
  currentUserEmail: string, 
  businessId: string,
  config: VerificationConfig
): Promise<IdentityCheckResult> {
  try {
    const parser = new PostalMime();
    const emailContent = await parser.parse(file);

    // --- 1. CONFIG CHECK ---
    if (!config.expectedDomain) {
        return { isValid: false, error: "Configuration Error: This business has not set a valid receipt sender domain." };
    }

    // --- 2. IDENTITY CHECK ---
    const recipient = emailContent.to && emailContent.to[0];
    if (!recipient || !recipient.address) {
      return { isValid: false, error: "Could not find 'To' address in email file." };
    }

    const extractedRecipientEmail = recipient.address.toLowerCase().trim();
    const userEmail = currentUserEmail.toLowerCase().trim();

    const extractedReviewerID = SHA256(extractedRecipientEmail + PLATFORM_SALT).toString();
    const userReviewerID = SHA256(userEmail + PLATFORM_SALT).toString();

    if (extractedReviewerID !== userReviewerID) {
      return { 
        isValid: false, 
        error: "Identity Mismatch: The email receipt does not belong to your registered account." 
      };
    }

    // --- 3. ORIGIN CHECK (The Fix) ---
    const sender = emailContent.from;
    if (!sender || !sender.address) {
        return { isValid: false, error: "Could not find 'From' address in email file." };
    }

    const senderAddress = sender.address.toLowerCase();
    const senderDomain = senderAddress.split('@')[1]; // e.g. "invoice+statements@openrouter.ai" -> "openrouter.ai"
    
    // FIX: Clean the config domain. 
    // If config is "invoice+statements@openrouter.ai", this grabs "openrouter.ai"
    let cleanExpectedDomain = config.expectedDomain.toLowerCase().trim();
    
    // 1. Remove protocol/www
    cleanExpectedDomain = cleanExpectedDomain.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');

    // 2. Remove "user@" if the user accidentally entered a full email
    if (cleanExpectedDomain.includes('@')) {
        cleanExpectedDomain = cleanExpectedDomain.split('@')[1];
    }

    // Allow exact match OR subdomain (e.g. support.digitalocean.com matches digitalocean.com)
    const isDomainMatch = senderDomain === cleanExpectedDomain || senderDomain.endsWith(`.${cleanExpectedDomain}`);

    if (!isDomainMatch) {
        return { 
            isValid: false, 
            error: `Origin Mismatch: Receipt came from '${senderDomain}', but we expected '${cleanExpectedDomain}'.` 
        };
    }

    // --- 4. IDENTIFIER CHECK ---
    const bodyText = (emailContent.text || emailContent.html || "").toLowerCase();

    // A. Stripe Check
    if (cleanExpectedDomain.includes("stripe.com") && config.stripeId) {
        if (!bodyText.includes(config.stripeId.toLowerCase())) {
            return { isValid: false, error: "Valid Stripe receipt, but not for this specific business (Merchant ID mismatch)." };
        }
    }

    // B. PayPal Check
    if (cleanExpectedDomain.includes("paypal.com") && config.paypalEmail) {
        if (!bodyText.includes(config.paypalEmail.toLowerCase())) {
            return { isValid: false, error: "Valid PayPal receipt, but not for this specific business (PayPal Email mismatch)." };
        }
    }

    // C. Custom Identifier Check (For OpenRouter, DigitalOcean, etc.)
    if (config.receiptIdentifier) {
        if (!bodyText.includes(config.receiptIdentifier.toLowerCase())) {
             return { isValid: false, error: `Receipt valid, but missing required identifier: "${config.receiptIdentifier}"` };
        }
    }

    // --- 5. SUCCESS ---
    const nullifier = SHA256(extractedReviewerID + businessId).toString();

    return {
      isValid: true,
      nullifier: nullifier,
      extractedEmail: extractedRecipientEmail
    };

  } catch (err) {
    console.error("ZK Processing Error:", err);
    return { isValid: false, error: "Failed to process verification file." };
  }
}