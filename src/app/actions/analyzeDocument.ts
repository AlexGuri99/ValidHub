"use server";

import OpenAI from "openai";
import SHA256 from "crypto-js/sha256";

// 1. Initialize OpenAI Client pointing to OpenRouter
const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://validhub.net", // Required by OpenRouter
    "X-Title": "ValidHub", // Optional: Shows in OpenRouter dashboard
  },
});

export async function analyzeDocument(formData: FormData) {
  const file = formData.get("file") as File;
  const salt = formData.get("salt") as string;

  if (!file || !salt) {
    return { 
      isForged: true, 
      confidenceScore: 0, 
      extractedEmailHash: null, 
      reasoning: ["Missing file or salt configuration"] 
    };
  }

  // 2. Convert File to Base64 for the AI Vision Model
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const base64Image = buffer.toString("base64");
  const dataUrl = `data:${file.type};base64,${base64Image}`;

  try {
    // 3. Send to OpenRouter (using GPT-4o for best Vision reliability)
    // You can swap "openai/gpt-4o" with "anthropic/claude-3.5-sonnet" if you prefer.
    const response = await openai.chat.completions.create({
      model: "openai/gpt-4o-2024-08-06", 
      response_format: { type: "json_object" }, // Enforce JSON structure
      messages: [
        {
          role: "system",
          content: `You are a forensic document analyst API. 
          Analyze the attached invoice image/PDF for authenticity.
          
          TASK 1: VISUAL INTEGRITY
          - Scan for mismatched fonts, pixel grid anomalies, or "perfect" synthetic generation artifacts.
          - Assign a confidence score (0-100) where 100 is "Definitely Real" and 0 is "Definitely Fake".
          - If the document looks like a generic template with no real transaction data, mark as forged.
          
          TASK 2: DATA EXTRACTION
          - Extract metadata: 'merchant', 'date', 'total_amount', 'invoice_id'.
          - CRITICAL: Extract the 'BILLED TO' email address. Look for "To:", "Bill To:", or email patterns.
          
          OUTPUT JSON FORMAT:
          {
            "is_forged": boolean,
            "integrity_score": number,
            "extracted_email": string | null,
            "metadata": {
               "merchant": string,
               "date": string,
               "amount": string,
               "invoice_id": string
            },
            "reasoning": [string]
          }`
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze this document." },
            { 
              type: "image_url", 
              image_url: { 
                url: dataUrl 
              } 
            }
          ]
        }
      ]
    });

    // Parse the AI response
    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content received from AI");

    const result = JSON.parse(content);

    // 4. PRIVACY STEP: Hash the email on the server
    // We NEVER send the raw email back to the client or store it.
    let emailHash = null;
    if (result.extracted_email) {
      const cleanEmail = result.extracted_email.toLowerCase().trim();
      emailHash = SHA256(cleanEmail + salt).toString();
    }

    return {
      isForged: result.is_forged || result.integrity_score < 85,
      confidenceScore: result.integrity_score || 0,
      extractedEmailHash: emailHash,
      extractedMetadata: {
        merchant: result.metadata?.merchant || null,
        date: result.metadata?.date || null,
        amount: result.metadata?.amount || null,
        invoiceId: result.metadata?.invoice_id || null,
      },
      reasoning: result.reasoning || []
    };

  } catch (error) {
    console.error("OpenRouter Analysis Failed:", error);
    return { 
        isForged: true, 
        confidenceScore: 0, 
        extractedEmailHash: null, 
        extractedMetadata: {}, 
        reasoning: ["AI Service Unavailable or File Unreadable"] 
    };
  }
}