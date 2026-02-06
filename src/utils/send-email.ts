export async function sendReviewInvite(toEmail: string, businessName: string) {
  const url = "https://api.zeptomail.com/v1.1/email";
  const token = process.env.ZEPTOMAIL_API_TOKEN;

  if (!token) {
    console.error("❌ ZEPTOMAIL_API_TOKEN is missing");
    return { success: false, error: "Missing API Token" };
  }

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
            },
          },
        ],
        subject: `Review your experience with ${businessName}`,
        htmlbody: `
          <div style="font-family: sans-serif; padding: 20px;">
            <h2>Hi there!</h2>
            <p>Thanks for visiting <strong>${businessName}</strong>.</p>
            <p>We'd love to hear your feedback.</p>
            <br/>
            <a href="https://validhub.net" style="background: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
              Write a Review
            </a>
          </div>
        `,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ ZeptoMail API Error:", data);
      return { success: false, error: data };
    }

    console.log("✅ Email sent successfully");
    return { success: true, data };

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("🔥 Email Send Error:", error);
    
    // 👇 CORRECT FIX: Return a plain object. Do NOT use NextResponse here.
    return { success: false, error: errorMessage };
  }
}