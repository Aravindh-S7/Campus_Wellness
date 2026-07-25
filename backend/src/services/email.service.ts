import { config } from "../config/env";

const RESEND_API_URL = "https://api.resend.com/emails";

export async function sendOtpEmail(
  to: string,
  otp: string
): Promise<void> {
  const payload = {
    from: config.resendFromEmail,
    to,
    subject: "Your CampusWellness verification code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #2A9D8F;">CampusWellness</h2>
        <p>Your verification code is:</p>
        <div style="background: #f5f5f5; border-radius: 8px; padding: 16px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #264653;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 14px; margin-top: 16px;">This code expires in 10 minutes.</p>
        <p style="color: #999; font-size: 12px;">If you didn't request this, you can ignore this email.</p>
      </div>
    `,
    text: `Your verification code is: ${otp}\n\nThis code expires in 10 minutes.\n\nIf you didn't request this, you can ignore this email.`,
  };

  const response = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${config.resendApiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`[Email] Resend failed (${response.status}): ${errorBody}`);
    throw new Error(`Failed to send verification email: ${response.status}`);
  }

  const result = await response.json();
  console.log(`[Email] OTP sent to ${to} — id: ${result.id}`);
}
