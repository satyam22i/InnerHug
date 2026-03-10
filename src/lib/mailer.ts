import nodemailer from 'nodemailer';

export async function sendOTPEmail(email: string, otp: string, emailType: 'signup' | 'reset' = 'signup') {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const isSignup = emailType === 'signup';

    const subject = isSignup
      ? 'Your InnerHug verification code'
      : 'Reset your InnerHug password';

    const htmlTitle = isSignup ? 'Verify your email' : 'Reset your password';
    const htmlMessage = isSignup
      ? 'Use the code below to finish creating your InnerHug account. It expires in <strong>10 minutes</strong>.'
      : 'You requested a password reset. Use the code below to continue. It expires in <strong>10 minutes</strong>.';

    const textBody = isSignup
      ? `Your InnerHug verification code is: ${otp}\n\nIt expires in 10 minutes. Do not share it with anyone.`
      : `Your InnerHug password reset code is: ${otp}\n\nIt expires in 10 minutes. Do not share it with anyone.`;

    // ─── HTML Template ─────────────────────────────────────────
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${htmlTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f1fa;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">

  <!-- Outer wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f1fa;padding:40px 0;">
    <tr>
      <td align="center">

        <!-- Card -->
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.10);">

          <!-- Header band -->
          <tr>
            <td style="background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 100%);padding:36px 40px 32px;text-align:center;">
              <!-- Logo mark -->
              <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
                <span style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">🤍 InnerHug</span>
              </div>
              <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.75);letter-spacing:0.5px;text-transform:uppercase;">${htmlTitle}</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 32px;">
              <p style="margin:0 0 20px;font-size:15px;color:#374151;line-height:1.7;">${htmlMessage}</p>

              <!-- OTP Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
                <tr>
                  <td align="center">
                    <div style="display:inline-block;background:linear-gradient(135deg,#f5f0ff,#eef2ff);border:2px solid #ddd6fe;border-radius:16px;padding:22px 40px;">
                      <span style="font-size:42px;font-weight:900;letter-spacing:14px;color:#5b21b6;font-family:'Courier New',Courier,monospace;">${otp}</span>
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Warning -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
                <tr>
                  <td style="background:#fdf4ff;border-left:3px solid #a855f7;border-radius:0 8px 8px 0;padding:12px 16px;">
                    <p style="margin:0;font-size:13px;color:#6b21a8;">
                      🔒 Never share this code with anyone. InnerHug will never ask for it.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:0 40px;">
              <div style="height:1px;background:#f3e8ff;"></div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px 32px;text-align:center;">
              <p style="margin:0 0 6px;font-size:12px;color:#9ca3af;">
                Didn't request this? You can safely ignore this email.
              </p>
              <p style="margin:0;font-size:12px;color:#c4b5fd;">
                © ${new Date().getFullYear()} InnerHug · Made with 🤍 for your peace of mind
              </p>
            </td>
          </tr>

        </table>
        <!-- /Card -->

      </td>
    </tr>
  </table>

</body>
</html>
    `;

    const mailOptions = {
      // ✅ This fixes the "support" sender name — format: "Display Name <email>"
      from: `"InnerHug" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,
      text: textBody,
      html,
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error };
  }
}