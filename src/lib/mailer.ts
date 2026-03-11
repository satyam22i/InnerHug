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

export async function sendSubscriptionSuccessEmail(email: string, plan: string, duration: string) {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const isPro = plan.toUpperCase() === 'PRO';
    const planName = isPro ? 'Pro' : 'Core';

    // Dynamic features
    const featuresList = isPro
      ? `
        <li style="margin-bottom:10px;">👑 <strong>Unlimited</strong> chat sessions per day</li>
        <li style="margin-bottom:10px;">✨ <strong>All Personas Unlocked</strong> (Buddy, Sage, Mother)</li>
        <li style="margin-bottom:10px;">🔒 <strong>End-to-End Encrypted</strong> secure reflections</li>
        <li style="margin-bottom:10px;">⚡ Priority response times</li>
      `
      : `
        <li style="margin-bottom:10px;">🕰️ Up to <strong>3 hours</strong> of deep reflection time daily</li>
        <li style="margin-bottom:10px;">✨ <strong>All Personas Unlocked</strong> (Buddy, Sage, Mother)</li>
        <li style="margin-bottom:10px;">🔒 <strong>End-to-End Encrypted</strong> secure reflections</li>
        <li style="margin-bottom:10px;">📊 Full mood history & tracking</li>
      `;

    const htmlTitle = 'Welcome to your Sanctuary';
    const subject = `Welcome to InnerHug ${planName}!`;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${htmlTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0612;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0612;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#130e24;border:1px solid #2a1659;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.20);">
          <tr>
            <td style="background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 100%);padding:36px 40px 32px;text-align:center;">
              <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
                <span style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">🤍 InnerHug</span>
              </div>
              <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.9);letter-spacing:0.5px;text-transform:uppercase;">Subscription Confirmed</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 40px 32px;">
              <h2 style="margin:0 0 20px;font-size:24px;color:#f3f4f6;">Welcome to InnerHug ${planName}</h2>
              <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
                Your ${duration.toLowerCase()} subscription is now active! We've prepared a safe, confidential space just for you. Here is what you have unlocked:
              </p>
              
              <ul style="margin:28px 0;padding-left:20px;color:#e5e7eb;font-size:14px;line-height:1.6;">
                ${featuresList}
              </ul>

              <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;">
                <tr>
                  <td style="background:#1e1438;border-left:3px solid #6d28d9;border-radius:0 8px 8px 0;padding:16px;">
                    <p style="margin:0;font-size:14px;color:#c4b5fd;">
                      Ready to talk? Your companions are listening. <a href="https://innerhug.in/dashboard" style="color:#a855f7;font-weight:bold;text-decoration:none;">Go to Dashboard</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 40px;"><div style="height:1px;background:#2a1659;"></div></td>
          </tr>
          <tr>
            <td style="padding:24px 40px 32px;text-align:center;">
              <p style="margin:0 0 10px;font-size:12px;color:#9ca3af;">
                For any support, please connect with us at <a href="mailto:support@innerhug.in" style="color:#a855f7;text-decoration:none;">support@innerhug.in</a>
              </p>
              <p style="margin:0;font-size:12px;color:#6b7280;">
                © ${new Date().getFullYear()} InnerHug · A sanctuary for your peace of mind
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const mailOptions = {
      from: `"InnerHug Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending subscription welcome email:', error);
    return { success: false, error };
  }
}

export async function sendRefundProcessedEmail(email: string) {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const htmlTitle = 'Update regarding your subscription';
    const subject = 'Your InnerHug Refund has been Initiated';

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${htmlTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0612;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0612;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#130e24;border:1px solid #2a1659;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.20);">
          <tr>
            <td style="background:#1e1438;padding:36px 40px 32px;text-align:center;border-bottom:1px solid #2a1659;">
              <div style="display:inline-block;background:rgba(255,255,255,0.05);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
                <span style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">🤍 InnerHug</span>
              </div>
              <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.7);letter-spacing:0.5px;text-transform:uppercase;">Refund Initiated</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 40px 32px;">
              <h2 style="margin:0 0 20px;font-size:20px;color:#f3f4f6;">We regret to see you go.</h2>
              <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
                We want to inform you that your request for a refund has been successfully processed by our systems. Depending on your bank or payment provider, it may take 5-7 business days for the funds to reflect in your account.
              </p>
              <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
                Your account will be transitioned back to the <strong>Starter/Free Plan</strong>. Your past reflections remain secure and fully end-to-end encrypted as always.
              </p>
              
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;">
                <tr>
                  <td style="background:#fdf4ff;border-left:3px solid #a855f7;border-radius:0 8px 8px 0;padding:16px;">
                    <p style="margin:0;font-size:13px;color:#6b21a8;line-height:1.6;">
                      A sanctuary is always open. If you ever need someone to talk to, we'll be right here waiting to welcome you back again.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:0 40px;"><div style="height:1px;background:#2a1659;"></div></td>
          </tr>
          <tr>
            <td style="padding:24px 40px 32px;text-align:center;">
              <p style="margin:0 0 10px;font-size:12px;color:#9ca3af;">
                For any payment inquiries or support, please connect with us at <a href="mailto:support@innerhug.in" style="color:#a855f7;text-decoration:none;">support@innerhug.in</a>
              </p>
              <p style="margin:0;font-size:12px;color:#6b7280;">
                © ${new Date().getFullYear()} InnerHug · A sanctuary for your peace of mind
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const mailOptions = {
      from: `"InnerHug Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending refund processed email:', error);
    return { success: false, error };
  }
}