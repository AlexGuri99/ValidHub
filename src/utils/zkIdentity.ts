import PostalMime from 'postal-mime';
import SHA256 from 'crypto-js/sha256';

// NOTE: In production, the PLATFORM_SALT should be kept as secret as possible.
// For a pure client-side check, we sometimes have to expose a public salt 
// or use a commitment scheme (Semaphore) to hide it completely.
// For this MVP, we use a public constant.
const PLATFORM_SALT = "VALIDHUB_PUBLIC_SALT_V1"; 

interface IdentityCheckResult {
  isValid: boolean;
  nullifier?: string;
  error?: string;
  extractedEmail?: string;
}

export async function processEmailVerification(
  file: File, 
  currentUserEmail: string, 
  businessId: string
): Promise<IdentityCheckResult> {
  try {
    const parser = new PostalMime();
    const emailContent = await parser.parse(file);

    // --- FIX STARTS HERE ---
    // Safely access the first recipient
    const recipient = emailContent.to && emailContent.to[0];

    // Check if recipient or address exists
    if (!recipient || !recipient.address) {
      return { isValid: false, error: "Could not find 'To' address in email file." };
    }

    // Now TypeScript knows 'recipient.address' is defined
    const extractedEmail = recipient.address.toLowerCase().trim();
    // --- FIX ENDS HERE ---

    const userEmail = currentUserEmail.toLowerCase().trim();

    // Generate ReviewerID from Extracted Email
    const extractedReviewerID = SHA256(extractedEmail + PLATFORM_SALT).toString();
    
    // Generate ReviewerID from Logged-in User
    const userReviewerID = SHA256(userEmail + PLATFORM_SALT).toString();

    // Verify Match
    if (extractedReviewerID !== userReviewerID) {
      return { 
        isValid: false, 
        error: "Identity Mismatch: The email receipt does not belong to your registered account." 
      };
    }

    // Generate Nullifier
    const nullifier = SHA256(extractedReviewerID + businessId).toString();

    return {
      isValid: true,
      nullifier: nullifier,
      extractedEmail: extractedEmail
    };

  } catch (err) {
    console.error("ZK Processing Error:", err);
    return { isValid: false, error: "Failed to process verification file." };
  }
}