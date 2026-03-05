import SHA256 from 'crypto-js/sha256';

// This salt MUST match the one used in your Gold/ZK logic to ensure identity consistency across tiers.
const PLATFORM_SALT = "VALIDHUB_PUBLIC_SALT_V1"; 

// --- Interfaces ---

export interface AIAnalysisResult {
  isForged: boolean;           // True if AI detects pixel manipulation or synthetic generation
  confidenceScore: number;     // 0-100 (integrity score)
  extractedEmailHash: string | null; // The server returns the HASH of the email found, not the email itself
  extractedMetadata: {
    merchant?: string;
    date?: string;
    amount?: string;
    currency?: string;
    invoiceId?: string;        // Critical for preventing reuse
  };
  reasoning: string[];         // Logs explaining why the document passed or failed
}

export interface SilverVerificationResult {
  isValid: boolean;
  nullifier?: string;          // The unique, privacy-preserving ID for this receipt
  error?: string;
  metadata?: AIAnalysisResult['extractedMetadata'];
}

/**
 * 🥈 Silver Tier: AI-Powered Forensic Verification (PDF Only)
 * * Workflow:
 * 1. Pre-flight: Ensures file is a valid PDF.
 * 2. Local Hash: Calculates the user's identity hash in the browser.
 * 3. Server Analysis: Sends file to server for OCR/Vision analysis (Ephemeral).
 * 4. Private Match: Compares the hash returned by the server against the local hash.
 * 5. Nullifier: Generates a unique lock to prevent receipt reuse.
 */
export async function processSilverVerification(
  file: File,
  currentUserEmail: string,
  businessId: string,
  // Dependency Injection: We pass the server action here to keep this utility pure
  analyzeDocumentAction: (formData: FormData) => Promise<AIAnalysisResult>
): Promise<SilverVerificationResult> {
  try {
    // --- 1. PRE-FLIGHT CHECKS ---
    
    // STRICT RULE: Only accept PDFs.
    // PDFs contain metadata layers that images (JPG/PNG) lack, making forensic analysis more reliable.
    if (file.type !== 'application/pdf') {
      return { isValid: false, error: "Invalid format. Only original digital PDF invoices are accepted." };
    }

    // Limit file size to 10MB (Standard for email attachments is usually <25MB, invoices are smaller)
    if (file.size > 10 * 1024 * 1024) {
      return { isValid: false, error: "File too large. Maximum size is 10MB." };
    }

    // --- 2. LOCAL IDENTITY PREPARATION ---
    // We generate the user's email hash locally.
    // We will compare this against what the AI finds in the document.
    const cleanUserEmail = currentUserEmail.toLowerCase().trim();
    const localUserIdentityHash = SHA256(cleanUserEmail + PLATFORM_SALT).toString();

    // --- 3. SERVER-SIDE AI FORENSICS (Ephemeral Processing) ---
    const formData = new FormData();
    formData.append('file', file);
    formData.append('businessId', businessId); 
    // We send the SALT to the server so it can hash the extracted email 
    // immediately. The raw email is never stored or returned in the response.
    formData.append('salt', PLATFORM_SALT); 

    // 👇 ADD THIS LINE: Pass the user's email to the server for the B2B check
    formData.append('userEmail', currentUserEmail);

    // Call the server action to perform OCR and Forensic Analysis
    const analysis = await analyzeDocumentAction(formData);

    // --- 4. VISUAL INTEGRITY CHECK ---
    // The server checks for "Photoshop traces", synthetic font spacing, or layout anomalies.
    if (analysis.isForged || analysis.confidenceScore < 85) {
      return { 
        isValid: false, 
        error: `Security Alert: Document rejected by forensic analysis. (Integrity Score: ${analysis.confidenceScore}%)`
      };
    }

    // --- 5. PRIVATE MATCH (The "One Review per Human" Check) ---
    // The AI returns the HASH of the 'Billed To' email it found.
    
    if (!analysis.extractedEmailHash) {
      return { 
        isValid: false, 
        error: "Could not locate a valid 'Billed To' email address in the document. Please ensure the invoice clearly states your email." 
      };
    }

    // This comparison happens in the client. The server doesn't know who "currentUser" is in this context.
    if (analysis.extractedEmailHash !== localUserIdentityHash) {
      return { 
        isValid: false, 
        error: "Identity Mismatch: The email address on the invoice does not match your currently logged-in account." 
      };
    }

    // --- 6. NULLIFIER GENERATION ---
    // We create a unique lock for this receipt so it can't be reused.
    // We prioritize the Invoice ID found by the OCR.
    
    let uniqueArtifact = analysis.extractedMetadata.invoiceId;

    // Fallback: If no Invoice ID, construct a composite key from metadata
    if (!uniqueArtifact && analysis.extractedMetadata.amount && analysis.extractedMetadata.date) {
        uniqueArtifact = `${analysis.extractedMetadata.date}-${analysis.extractedMetadata.amount}-${analysis.extractedMetadata.merchant}`;
    }

    // Ultimate Fallback: File Metadata (Weakest, but prevents exact file re-upload)
    if (!uniqueArtifact) {
        uniqueArtifact = `${file.name}-${file.size}-${file.lastModified}`;
    }

    // Nullifier = Hash(UserIdentity + Business + InvoiceUniqueData)
    // This ensures that even if the user deletes their account and re-registers,
    // they cannot use this specific invoice again for this specific business.
    const nullifier = SHA256(localUserIdentityHash + businessId + uniqueArtifact).toString();

    return {
      isValid: true,
      nullifier: nullifier,
      metadata: analysis.extractedMetadata
    };

  } catch (err) {
    console.error("Silver Verification Error:", err);
    return { isValid: false, error: "An unexpected error occurred during AI analysis. Please try again." };
  }
}