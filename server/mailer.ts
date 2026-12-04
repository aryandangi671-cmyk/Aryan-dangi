import nodemailer from 'nodemailer';

export interface MailResult {
  sentViaSmtp: boolean;
  previewCode?: string;
}

export async function sendVerificationEmail(
  toEmail: string,
  fullName: string,
  code: string
): Promise<MailResult> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true';
  const from = process.env.SMTP_FROM?.trim() || user || 'noreply@aryandangi.local';

  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
      await transporter.sendMail({
        from,
        to: toEmail,
        subject: 'Verify your email — Aryan Dangi Official Portfolio',
        text: `Hello ${fullName},\n\nYour email verification code is: ${code}\n\nThis code expires in 15 minutes.\n\n— Aryan Dangi Digital Portfolio`,
        html: `<div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0a0a0b;color:#f5f5f4;border:1px solid #27272a;border-radius:12px;"><h2 style="color:#d4b475;margin-top:0;">Email Verification</h2><p>Hello ${fullName.replace(/[<>&]/g, '')},</p><p>Use the verification code below to confirm your account on Aryan Dangi's Official Digital Portfolio:</p><div style="font-size:28px;letter-spacing:6px;font-weight:700;padding:16px;background:#141416;border:1px solid #3f3f46;border-radius:8px;text-align:center;color:#f5f5f4;">${code}</div><p style="font-size:12px;color:#a1a1aa;margin-top:16px;">This verification code expires in 15 minutes. If you did not request this, you can safely ignore this message.</p></div>`,
      });
      return { sentViaSmtp: true };
    } catch (err) {
      console.error('SMTP email dispatch error, falling back to interactive preview code:', err);
    }
  }

  return {
    sentViaSmtp: false,
    previewCode: code,
  };
}
