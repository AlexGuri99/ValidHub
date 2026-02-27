export async function sendReviewInvite(
  toEmail: string, 
  customerName: string, 
  businessName: string, 
  subjectTemplate: string, 
  bodyTemplate: string
) {
  const url = "https://api.zeptomail.com/v1.1/email";
  const token = process.env.ZEPTOMAIL_API_TOKEN;

  if (!token) {
    console.error("❌ ZEPTOMAIL_API_TOKEN is missing");
    return { success: false, error: "Missing API Token" };
  }

  // 👇 Replace the dynamic variables in the text
  const finalSubject = subjectTemplate
    .replace(/{{company_name}}/g, businessName)
    .replace(/{{customer_name}}/g, customerName || "Valued Customer");

  const finalBodyText = bodyTemplate
    .replace(/{{company_name}}/g, businessName)
    .replace(/{{customer_name}}/g, customerName || "Valued Customer")
    .replace(/\n/g, '<br/>'); // Convert line breaks to HTML breaks so it looks right in email

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": token,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        from: {
          address: "noreply@validhub.net",
          name: "ValidHub",
        },
        to: [
          {
            email_address: {
              address: toEmail,
              name: customerName || "Customer",
            },
          },
        ],
        subject: finalSubject,
        htmlbody: `
          <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto;">
            <p style="line-height: 1.6; font-size: 16px;">${finalBodyText}</p>
            <br/>
            <div style="text-align: center; margin-top: 30px;">
              <a href="https://validhub.net/review" style="background: #4F46E5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Write a Verified Review
              </a>
            </div>
            <p style="text-align: center; font-size: 11px; color: #999; margin-top: 40px;">
              Powered by <a href="https://validhub.net" style="color: #999;">ValidHub</a>
            </p>
          </div>
        `,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ ZeptoMail API Error:", data);
      return { success: false, error: data };
    }

    console.log(`✅ Email sent successfully to ${toEmail}`);
    return { success: true, data };

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("🔥 Email Send Error:", error);
    
    // Return a plain object, do NOT use NextResponse here.
    return { success: false, error: errorMessage };
  }
}