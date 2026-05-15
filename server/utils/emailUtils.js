import nodemailer from 'nodemailer';
import {
    EMAIL_CONFIGURED,
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_USER,
    EMAIL_PASS,
    FRONTEND_URL
} from '../config/env.config.js';

const transporter = EMAIL_CONFIGURED
    ? nodemailer.createTransport({
          host: EMAIL_HOST,
          port: Number(EMAIL_PORT),
          secure: Number(EMAIL_PORT) === 465,
          auth: {
              user: EMAIL_USER,
              pass: EMAIL_PASS
          }
      })
    : null;

const escapeHtml = (value) =>
    String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

/**
 * StochX branded HTML for email verification (OTP).
 * @param {{ name: string; otp: string; frontendUrl: string }} params
 */
export const buildVerificationEmailHtml = ({ name, otp, frontendUrl }) => {
    const safeName = escapeHtml(name);
    const safeOtp = escapeHtml(otp);
    const year = new Date().getFullYear();
    const safeUrlLabel = escapeHtml(frontendUrl);

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>StochX Verification Code</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f7fb;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#0f172a,#1e293b);padding:40px 20px;">
              <h1 style="color:#ffffff;margin:0;font-size:32px;font-weight:700;">StochX</h1>
              <p style="color:#cbd5e1;margin-top:10px;font-size:16px;">Smart Trading Starts Here</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 35px;">
              <h2 style="margin:0;color:#0f172a;font-size:24px;">Verify Your Email</h2>
              <p style="margin-top:20px;color:#475569;font-size:16px;line-height:1.7;">Hello <strong>${safeName}</strong>,</p>
              <p style="color:#475569;font-size:16px;line-height:1.7;">
                Use the verification code below to complete your StochX account verification.
              </p>
              <div style="margin:35px 0;text-align:center;">
                <div style="display:inline-block;background:#0f172a;color:#ffffff;padding:18px 40px;border-radius:12px;font-size:34px;letter-spacing:10px;font-weight:bold;">
                  ${safeOtp}
                </div>
              </div>
              <p style="color:#ef4444;font-size:15px;font-weight:600;">This code will expire in 10 minutes.</p>
              <p style="margin-top:25px;color:#64748b;font-size:15px;line-height:1.7;">
                If you did not request this verification code, you can safely ignore this email.
              </p>
              <div style="text-align:center;margin-top:35px;">
                <a href="${frontendUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:14px 30px;border-radius:10px;font-weight:600;font-size:16px;">Open StochX</a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc;padding:25px;text-align:center;color:#94a3b8;font-size:13px;">
              <p style="margin:0;">© ${year} StochX. All rights reserved.</p>
              <p style="margin-top:8px;">Secure • Fast • Reliable Trading</p>
              <p style="margin-top:12px;"><a href="${frontendUrl}" style="color:#64748b;">${safeUrlLabel}</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const sendMail = async ({ to, subject, text, html }) => {
    if (!transporter) {
        console.log('[Email fallback] no SMTP configuration found. Skipping send to:', to);
        return;
    }

    await transporter.sendMail({
        from: `StochX <${EMAIL_USER}>`,
        to,
        subject,
        text,
        html
    });
};

export const sendVerificationOtpEmail = async (email, otp, name) => {
    const subject = 'StochX email verification code';
    const text = `Hello ${name},\n\nYour StochX verification code is ${otp}. It expires in 10 minutes.\n\nIf you did not request this code, please ignore this email.\n\nContinue: ${FRONTEND_URL}`;
    const html = buildVerificationEmailHtml({
        name,
        otp,
        frontendUrl: FRONTEND_URL
    });

    await sendMail({ to: email, subject, text, html });
};
