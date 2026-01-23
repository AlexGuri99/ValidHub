"use server";

import OpenAI from "openai";
import SHA256 from "crypto-js/sha256";

console.log("--- ANALYZE DOCUMENT INIT ---");

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://validhub.net",
    "X-Title": "ValidHub",
  },
});

export async function analyzeDocument(formData: FormData) {
  console.log("--> ACTION STARTED: analyzeDocument");

  const file = formData.get("file") as File;
  const salt = formData.get("salt") as string;

  if (!file) return createErrorResult("Missing file");

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const base64Content = buffer.toString("base64");
  
  // Gemini requires strict MIME types for PDF
  const mimeType = file.type === 'application/pdf' ? 'application/pdf' : file.type;
  const dataUrl = `data:${mimeType};base64,${base64Content}`;

  console.log(`📄 Processing with Gemini 3: ${file.name} (${mimeType})`);

  try {
    const response = await openai.chat.completions.create({
      // 👇 UPDATED MODEL ID FOR 2026
      model: "google/gemini-3-flash-preview", 
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a forensic document analyst. 
          Analyze the attached document (PDF or Image).
          
          TASK:
          1. Extract the "Billed To" email address.
          2. Extract metadata (Merchant, Date, Amount, Invoice ID).
          3. Check for signs of digital forgery.
          
          RETURN JSON:
          {
            "is_forged": boolean,
            "integrity_score": number (0-100),
            "extracted_email": string | null,
            "metadata": { "merchant": "", "date": "", "amount": "", "invoice_id": "" },
            "reasoning": ["string"]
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

    const content = response.choices[0].message.content;
    if (!content) throw new Error("No content received from AI");

    console.log("✅ AI Response:", content.substring(0, 50) + "...");

    const result = JSON.parse(content);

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
        merchant: result.metadata?.merchant || undefined,
        date: result.metadata?.date || undefined,
        amount: result.metadata?.amount || undefined,
        invoiceId: result.metadata?.invoice_id || undefined,
      },
      reasoning: result.reasoning || []
    };

  } catch (error: any) {
    console.error("💥 AI Analysis Failed:", error);
    if(error?.response) console.error("Provider Error:", error.response.data);
    
    // Fallback error if model is completely unavailable
    return createErrorResult("AI Service Unavailable (Model Deprecated)");
  }
}

function createErrorResult(reason: string) {
    return { 
        isForged: true, 
        confidenceScore: 0, 
        extractedEmailHash: null, 
        extractedMetadata: {}, 
        reasoning: [reason] 
    };
}