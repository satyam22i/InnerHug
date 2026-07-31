import nodemailer from 'nodemailer';

const LOGO_URL = 'https://www.innerhug.in/logo.png';

function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

// ─── OTP Email ─────────────────────────────────────────────────────────────
export async function sendOTPEmail(
  email: string,
  otp: string,
  emailType: 'signup' | 'reset' = 'signup'
) {
  try {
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

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${htmlTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f1fa;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f1fa;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.10);">
        <tr>
          <td style="background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 100%);padding:36px 40px 32px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
              <img src="https://www.innerhug.in/logo.png" alt="InnerHug" width="130" style="display:block;height:auto;border:0;" />
            </div>
            <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.75);letter-spacing:0.5px;text-transform:uppercase;">${htmlTitle}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 40px 32px;">
            <p style="margin:0 0 20px;font-size:15px;color:#374151;line-height:1.7;">${htmlMessage}</p>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
              <tr><td align="center">
                <div style="display:inline-block;background:linear-gradient(135deg,#f5f0ff,#eef2ff);border:2px solid #ddd6fe;border-radius:16px;padding:22px 40px;">
                  <span style="font-size:42px;font-weight:900;letter-spacing:14px;color:#5b21b6;font-family:'Courier New',Courier,monospace;">${otp}</span>
                </div>
              </td></tr>
            </table>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#fdf4ff;border-left:3px solid #a855f7;border-radius:0 8px 8px 0;padding:12px 16px;">
                  <p style="margin:0;font-size:13px;color:#6b21a8;">🔒 Never share this code with anyone. InnerHug will never ask for it.</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td style="padding:0 40px;"><div style="height:1px;background:#f3e8ff;"></div></td></tr>
        <tr>
          <td style="padding:24px 40px 32px;text-align:center;">
            <p style="margin:0 0 6px;font-size:12px;color:#9ca3af;">Didn't request this? You can safely ignore this email.</p>
            <p style="margin:0;font-size:12px;color:#c4b5fd;">© ${new Date().getFullYear()} InnerHug · Made with 🤍 for your peace of mind</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await createTransporter().sendMail({
      from: `"InnerHug" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,
      text: textBody,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Error sending OTP email:', error);
    return { success: false, error };
  }
}

// ─── Subscription Success Email ─────────────────────────────────────────────
export async function sendSubscriptionSuccessEmail(
  email: string,
  plan: string,
  duration: string
) {
  try {
    const isPro = plan.toUpperCase() === 'PRO';
    const planName = isPro ? 'Pro' : 'Core';

    const featuresList = isPro
      ? `
        <li style="margin-bottom:10px;">👑 <strong>Unlimited</strong> chat sessions per day</li>
        <li style="margin-bottom:10px;">🌙 Midnight Wall — <strong>unlimited words</strong> + photo &amp; video sharing</li>
        <li style="margin-bottom:10px;">✨ <strong>All personas unlocked</strong> (Buddy, Sage, Mother)</li>
        <li style="margin-bottom:10px;">🔐 All data <strong>encrypted at rest</strong></li>
        <li style="margin-bottom:10px;">⚡ Priority response times</li>
      `
      : `
        <li style="margin-bottom:10px;">🕰️ Up to <strong>3 hours</strong> of deep reflection time daily</li>
        <li style="margin-bottom:10px;">🌙 Midnight Wall — <strong>150 words</strong> per post + photo &amp; video sharing</li>
        <li style="margin-bottom:10px;">✨ <strong>All personas unlocked</strong> (Buddy, Sage, Mother)</li>
        <li style="margin-bottom:10px;">🔐 All data <strong>encrypted at rest</strong></li>
        <li style="margin-bottom:10px;">📊 Full mood history &amp; tracking</li>
      `;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Welcome to InnerHug ${planName}</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0612;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0612;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#130e24;border:1px solid #2a1659;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.20);">
        <tr>
          <td style="background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 100%);padding:36px 40px 32px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
              <img src="https://www.innerhug.in/logo.png" alt="InnerHug" width="130" style="display:block;height:auto;border:0;" />
            </div>
            <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.9);letter-spacing:0.5px;text-transform:uppercase;">Subscription Confirmed</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 40px 32px;">
            <h2 style="margin:0 0 20px;font-size:24px;color:#f3f4f6;">Welcome to InnerHug ${planName}</h2>
            <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
              Your ${duration.toLowerCase()} subscription is now active. Here is what you have unlocked:
            </p>
            <ul style="margin:0 0 28px;padding-left:20px;color:#e5e7eb;font-size:14px;line-height:1.6;">
              ${featuresList}
            </ul>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#1e1438;border-left:3px solid #6d28d9;border-radius:0 8px 8px 0;padding:16px;">
                  <p style="margin:0;font-size:14px;color:#c4b5fd;">
                    Ready to talk? Your companions are listening.
                    <a href="https://innerhug.in/dashboard" style="color:#a855f7;font-weight:bold;text-decoration:none;">Go to Dashboard →</a>
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td style="padding:0 40px;"><div style="height:1px;background:#2a1659;"></div></td></tr>
        <tr>
          <td style="padding:24px 40px 32px;text-align:center;">
            <p style="margin:0 0 10px;font-size:12px;color:#9ca3af;">
              For any support, reach us at <a href="mailto:innerhug15@gmail.com" style="color:#a855f7;text-decoration:none;">innerhug15@gmail.com</a>
            </p>
            <p style="margin:0;font-size:12px;color:#6b7280;">© ${new Date().getFullYear()} InnerHug · A sanctuary for your peace of mind</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await createTransporter().sendMail({
      from: `"InnerHug Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Welcome to InnerHug ${planName}!`,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Error sending subscription welcome email:', error);
    return { success: false, error };
  }
}

// ─── Refund Processed Email ──────────────────────────────────────────────────
export async function sendRefundProcessedEmail(email: string) {
  try {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Your InnerHug Refund has been Initiated</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0612;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0612;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#130e24;border:1px solid #2a1659;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.20);">
        <tr>
          <td style="background:#1e1438;padding:36px 40px 32px;text-align:center;border-bottom:1px solid #2a1659;">
            <div style="display:inline-block;background:rgba(255,255,255,0.05);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
              <img src="https://www.innerhug.in/logo.png" alt="InnerHug" width="130" style="display:block;height:auto;border:0;" />
            </div>
            <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.7);letter-spacing:0.5px;text-transform:uppercase;">Refund Initiated</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 40px 32px;">
            <h2 style="margin:0 0 20px;font-size:20px;color:#f3f4f6;">We regret to see you go.</h2>
            <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
              Your refund request has been successfully processed. Depending on your bank or payment provider, it may take <strong>5–7 business days</strong> for the funds to reflect in your account.
            </p>
            <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
              Your account has been moved to the <strong>Free Plan</strong>. Your past reflections remain secure — all data is <strong>encrypted at rest</strong> as always.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#fdf4ff;border-left:3px solid #a855f7;border-radius:0 8px 8px 0;padding:16px;">
                  <p style="margin:0;font-size:13px;color:#6b21a8;line-height:1.6;">
                    A sanctuary is always open. If you ever need someone to talk to, we'll be right here waiting to welcome you back.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td style="padding:0 40px;"><div style="height:1px;background:#2a1659;"></div></td></tr>
        <tr>
          <td style="padding:24px 40px 32px;text-align:center;">
            <p style="margin:0 0 10px;font-size:12px;color:#9ca3af;">
              For payment inquiries, reach us at <a href="mailto:innerhug15@gmail.com" style="color:#a855f7;text-decoration:none;">innerhug15@gmail.com</a>
            </p>
            <p style="margin:0;font-size:12px;color:#6b7280;">© ${new Date().getFullYear()} InnerHug · A sanctuary for your peace of mind</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await createTransporter().sendMail({
      from: `"InnerHug Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your InnerHug Refund has been Initiated',
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Error sending refund email:', error);
    return { success: false, error };
  }
}

// ─── Midnight Wall Launch / Welcome Email ────────────────────────────────────
export async function sendMidnightWallWelcomeEmail(email: string) {
  try {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Midnight Wall is here</title>
</head>
<body style="margin:0;padding:0;background-color:#080510;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#080510;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#0d0a1a;border:1px solid #1e1040;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.25);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1a0a3d 0%,#0f0824 50%,#1a0a3d 100%);padding:40px 40px 32px;text-align:center;">
            <div style="font-size:36px;margin-bottom:16px;">🌙</div>
            <div style="display:inline-block;background:rgba(255,255,255,0.08);border-radius:16px;padding:10px 18px;margin-bottom:16px;">
              <img src="https://www.innerhug.in/logo.png" alt="InnerHug" width="110" style="display:block;height:auto;border:0;" />
            </div>
            <h1 style="margin:0;font-size:24px;font-weight:700;color:#e9d5ff;letter-spacing:-0.3px;">Midnight Wall is here</h1>
            <p style="margin:10px 0 0;font-size:14px;color:rgba(196,181,253,0.7);">Your anonymous space to express freely</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:40px 40px 32px;">
            <p style="margin:0 0 24px;font-size:15px;color:#d1d5db;line-height:1.7;">
              We've opened a new space in InnerHug — <strong style="color:#e9d5ff;">Midnight Wall</strong>. Post your thoughts, feelings, or moments anonymously. Like, comment, and upvote — all without ever revealing who you are.
            </p>

            <!-- Feature list -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;background:#160d2e;border-radius:14px;overflow:hidden;">
              <tr><td style="padding:20px 24px;">
                <p style="margin:0 0 16px;font-size:12px;color:#a78bfa;letter-spacing:0.5px;text-transform:uppercase;">What you can do</p>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr><td style="padding:7px 0;font-size:14px;color:#e5e7eb;border-bottom:1px solid #1e1040;">🎭&nbsp; Post anonymously — no name, no profile visible</td></tr>
                  <tr><td style="padding:7px 0;font-size:14px;color:#e5e7eb;border-bottom:1px solid #1e1040;">❤️&nbsp; Like and comment on posts anonymously</td></tr>
                  <tr><td style="padding:7px 0;font-size:14px;color:#e5e7eb;border-bottom:1px solid #1e1040;">⬆️&nbsp; Upvote posts that resonate with you</td></tr>
                  <tr><td style="padding:7px 0;font-size:14px;color:#e5e7eb;">🔐&nbsp; All posts encrypted at rest — always private</td></tr>
                </table>
              </td></tr>
            </table>

            <!-- Plan limits table -->
            <p style="margin:0 0 16px;font-size:13px;color:#9ca3af;text-align:center;text-transform:uppercase;letter-spacing:0.5px;">Post limits by plan</p>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
              <tr>
                <td width="31%" style="background:#1a0e35;border:1px solid #2d1b5e;border-radius:12px;padding:18px 14px;text-align:center;vertical-align:top;">
                  <p style="margin:0 0 6px;font-size:11px;color:#7c3aed;text-transform:uppercase;letter-spacing:0.5px;">Free</p>
                  <p style="margin:0 0 8px;font-size:28px;font-weight:800;color:#e9d5ff;line-height:1;">40</p>
                  <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.4;">words per post<br/>text only</p>
                </td>
                <td width="3%"></td>
                <td width="32%" style="background:#1e1040;border:2px solid #6d28d9;border-radius:12px;padding:18px 14px;text-align:center;vertical-align:top;">
                  <div style="margin-bottom:8px;">
                    <span style="background:#4c1d95;color:#e9d5ff;font-size:10px;font-weight:700;padding:3px 10px;border-radius:6px;text-transform:uppercase;letter-spacing:0.5px;">Core</span>
                  </div>
                  <p style="margin:0 0 8px;font-size:28px;font-weight:800;color:#e9d5ff;line-height:1;">150</p>
                  <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.4;">words per post<br/>+ photos &amp; videos</p>
                </td>
                <td width="3%"></td>
                <td width="31%" style="background:#200a3d;border:1px solid #4c1d95;border-radius:12px;padding:18px 14px;text-align:center;vertical-align:top;">
                  <p style="margin:0 0 6px;font-size:11px;color:#c084fc;text-transform:uppercase;letter-spacing:0.5px;">Pro</p>
                  <p style="margin:0 0 8px;font-size:28px;font-weight:800;color:#e9d5ff;line-height:1;">∞</p>
                  <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.4;">unlimited words<br/>+ photos &amp; videos</p>
                </td>
              </tr>
            </table>

            <!-- CTA -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#1a0e35;border-left:3px solid #7c3aed;border-radius:0 8px 8px 0;padding:16px 18px;">
                  <p style="margin:0;font-size:14px;color:#c4b5fd;line-height:1.6;">
                    Ready to post?
                    <a href="https://innerhug.in/midnight-wall" style="color:#a855f7;font-weight:bold;text-decoration:none;">Visit Midnight Wall →</a>
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr><td style="padding:0 40px;"><div style="height:1px;background:#1e1040;"></div></td></tr>

        <tr>
          <td style="padding:24px 40px 32px;text-align:center;">
            <p style="margin:0 0 6px;font-size:12px;color:#9ca3af;">
              Questions? <a href="mailto:innerhug15@gmail.com" style="color:#a855f7;text-decoration:none;">innerhug15@gmail.com</a>
            </p>
            <p style="margin:0;font-size:12px;color:#6b7280;">© ${new Date().getFullYear()} InnerHug · A sanctuary for your peace of mind</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await createTransporter().sendMail({
      from: `"InnerHug" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🌙 Midnight Wall is now live — share anonymously',
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Error sending Midnight Wall welcome email:', error);
    return { success: false, error };
  }
}

// ─── Plan Word Limit Reached Email ──────────────────────────────────────────
// Triggered when a Free user hits the 40-word cap on a Midnight Wall post.
export async function sendMidnightWallLimitEmail(email: string) {
  try {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Upgrade to post more on Midnight Wall</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0612;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0612;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#130e24;border:1px solid #2a1659;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.20);">
        <tr>
          <td style="background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 100%);padding:36px 40px 32px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
              <img src="https://www.innerhug.in/logo.png" alt="InnerHug" width="130" style="display:block;height:auto;border:0;" />
            </div>
            <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.9);letter-spacing:0.5px;text-transform:uppercase;">Midnight Wall · Upgrade to share more</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 40px 32px;">
            <h2 style="margin:0 0 16px;font-size:22px;color:#f3f4f6;">You've reached your post limit</h2>
            <p style="margin:0 0 24px;font-size:15px;color:#d1d5db;line-height:1.7;">
              Your current Free plan allows up to <strong>40 words</strong> per Midnight Wall post. Upgrade to keep expressing yourself without limits.
            </p>

            <!-- Plan cards -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td width="47%" style="background:#1e1438;border:1px solid #3b2065;border-radius:12px;padding:20px;vertical-align:top;">
                  <p style="margin:0 0 8px;font-size:12px;color:#a78bfa;text-transform:uppercase;letter-spacing:0.5px;">Core Plan</p>
                  <p style="margin:0 0 12px;font-size:28px;font-weight:800;color:#e9d5ff;">150 <span style="font-size:14px;font-weight:400;color:#9ca3af;">words</span></p>
                  <p style="margin:0 0 16px;font-size:13px;color:#d1d5db;line-height:1.6;">Plus photo &amp; video sharing on Midnight Wall.</p>
                  <a href="https://innerhug.in/upgrade" style="display:inline-block;background:#5b21b6;color:#fff;font-size:13px;font-weight:600;padding:10px 20px;border-radius:10px;text-decoration:none;">Upgrade to Core</a>
                </td>
                <td width="6%"></td>
                <td width="47%" style="background:#200a3d;border:2px solid #6d28d9;border-radius:12px;padding:20px;vertical-align:top;">
                  <div style="margin-bottom:8px;">
                    <span style="background:#4c1d95;color:#e9d5ff;font-size:10px;font-weight:700;padding:3px 10px;border-radius:6px;text-transform:uppercase;letter-spacing:0.5px;">Most popular</span>
                  </div>
                  <p style="margin:6px 0 12px;font-size:28px;font-weight:800;color:#e9d5ff;">∞ <span style="font-size:14px;font-weight:400;color:#9ca3af;">unlimited</span></p>
                  <p style="margin:0 0 16px;font-size:13px;color:#d1d5db;line-height:1.6;">Unlimited words + photo &amp; video sharing. No restrictions.</p>
                  <a href="https://innerhug.in/upgrade" style="display:inline-block;background:linear-gradient(135deg,#6d28d9,#4f46e5);color:#fff;font-size:13px;font-weight:600;padding:10px 20px;border-radius:10px;text-decoration:none;">Upgrade to Pro</a>
                </td>
              </tr>
            </table>

            <p style="margin:0;font-size:12px;color:#6b7280;text-align:center;">
              All plans include encryption at rest. Your privacy is always protected.
            </p>
          </td>
        </tr>
        <tr><td style="padding:0 40px;"><div style="height:1px;background:#2a1659;"></div></td></tr>
        <tr>
          <td style="padding:24px 40px 32px;text-align:center;">
            <p style="margin:0 0 6px;font-size:12px;color:#9ca3af;">
              Support: <a href="mailto:innerhug15@gmail.com" style="color:#a855f7;text-decoration:none;">innerhug15@gmail.com</a>
            </p>
            <p style="margin:0;font-size:12px;color:#6b7280;">© ${new Date().getFullYear()} InnerHug · A sanctuary for your peace of mind</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await createTransporter().sendMail({
      from: `"InnerHug" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Unlock more words on Midnight Wall',
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Error sending plan limit email:', error);
    return { success: false, error };
  }
}

// ─── Free Trial Start Email ─────────────────────────────────────────────────
export async function sendFreeTrialStartEmail(
  email: string,
  plan: string,
  trialEndDate: Date
) {
  try {
    const planName = plan.toUpperCase() === 'PRO' ? 'Pro' : 'Core';
    const endDateStr = trialEndDate.toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Your 7-Day Free Trial has started</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0612;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0612;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#130e24;border:1px solid #2a1659;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.20);">
        <tr>
          <td style="background:linear-gradient(135deg,#059669 0%,#6d28d9 100%);padding:36px 40px 32px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
              <img src="https://www.innerhug.in/logo.png" alt="InnerHug" width="130" style="display:block;height:auto;border:0;" />
            </div>
            <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.9);letter-spacing:0.5px;text-transform:uppercase;">🎉 Free Trial Activated</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 40px 32px;">
            <h2 style="margin:0 0 20px;font-size:24px;color:#f3f4f6;">Welcome to your ${planName} free trial!</h2>
            <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
              You now have <strong>7 days of full ${planName} access</strong> — completely free. Explore all premium features, talk to all companions, and experience InnerHug at its best.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="background:#1e1438;border:1px solid #3b2065;border-radius:12px;padding:20px;">
                  <p style="margin:0 0 8px;font-size:12px;color:#a78bfa;text-transform:uppercase;letter-spacing:0.5px;">Trial Details</p>
                  <p style="margin:0 0 6px;font-size:14px;color:#e5e7eb;">📅 Trial ends: <strong>${endDateStr}</strong></p>
                  <p style="margin:0 0 6px;font-size:14px;color:#e5e7eb;">💳 First charge: Day 8 (auto-pay)</p>
                  <p style="margin:0;font-size:14px;color:#e5e7eb;">🚫 Cancel anytime from your profile settings</p>
                </td>
              </tr>
            </table>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#1e1438;border-left:3px solid #059669;border-radius:0 8px 8px 0;padding:16px;">
                  <p style="margin:0;font-size:14px;color:#c4b5fd;line-height:1.6;">
                    Ready to explore?
                    <a href="https://innerhug.in/dashboard" style="color:#10b981;font-weight:bold;text-decoration:none;">Go to Dashboard →</a>
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td style="padding:0 40px;"><div style="height:1px;background:#2a1659;"></div></td></tr>
        <tr>
          <td style="padding:24px 40px 32px;text-align:center;">
            <p style="margin:0 0 10px;font-size:12px;color:#9ca3af;">
              For any support, reach us at <a href="mailto:innerhug15@gmail.com" style="color:#a855f7;text-decoration:none;">innerhug15@gmail.com</a>
            </p>
            <p style="margin:0;font-size:12px;color:#6b7280;">© ${new Date().getFullYear()} InnerHug · A sanctuary for your peace of mind</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await createTransporter().sendMail({
      from: `"InnerHug" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `🎉 Your 7-Day ${planName} Free Trial has started!`,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Error sending free trial start email:', error);
    return { success: false, error };
  }
}

// ─── Trial Ending Reminder Email ────────────────────────────────────────────
export async function sendTrialEndingReminderEmail(
  email: string,
  plan: string,
  daysRemaining: number
) {
  try {
    const planName = plan.toUpperCase() === 'PRO' ? 'Pro' : 'Core';
    const isToday = daysRemaining === 0;
    const headline = isToday
      ? 'Your free trial ends today'
      : 'Your free trial ends tomorrow';
    const subtext = isToday
      ? 'Your first payment will be processed tomorrow. If you wish to cancel, head to your profile settings now.'
      : 'Just a heads-up — your trial is almost over. Your first payment will be processed in 2 days.';

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${headline}</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0612;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0612;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#130e24;border:1px solid #2a1659;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.20);">
        <tr>
          <td style="background:linear-gradient(135deg,#d97706 0%,#6d28d9 100%);padding:36px 40px 32px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
              <img src="https://www.innerhug.in/logo.png" alt="InnerHug" width="130" style="display:block;height:auto;border:0;" />
            </div>
            <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.9);letter-spacing:0.5px;text-transform:uppercase;">⏳ Trial Reminder</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 40px 32px;">
            <h2 style="margin:0 0 20px;font-size:24px;color:#f3f4f6;">${headline}</h2>
            <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
              ${subtext}
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="background:#1e1438;border:1px solid #3b2065;border-radius:12px;padding:20px;">
                  <p style="margin:0 0 8px;font-size:14px;color:#fbbf24;font-weight:bold;">What happens next?</p>
                  <p style="margin:0 0 6px;font-size:14px;color:#e5e7eb;">• Your ${planName} plan continues seamlessly</p>
                  <p style="margin:0 0 6px;font-size:14px;color:#e5e7eb;">• Payment auto-deducts after the trial</p>
                  <p style="margin:0;font-size:14px;color:#e5e7eb;">• Cancel anytime from profile settings</p>
                </td>
              </tr>
            </table>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#fdf4ff;border-left:3px solid #d97706;border-radius:0 8px 8px 0;padding:16px;">
                  <p style="margin:0;font-size:13px;color:#6b21a8;line-height:1.6;">
                    Want to cancel? Go to <a href="https://innerhug.in/dashboard" style="color:#d97706;font-weight:bold;text-decoration:none;">Profile Settings</a> and click "Cancel Free Trial".
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td style="padding:0 40px;"><div style="height:1px;background:#2a1659;"></div></td></tr>
        <tr>
          <td style="padding:24px 40px 32px;text-align:center;">
            <p style="margin:0 0 10px;font-size:12px;color:#9ca3af;">
              For any support, reach us at <a href="mailto:innerhug15@gmail.com" style="color:#a855f7;text-decoration:none;">innerhug15@gmail.com</a>
            </p>
            <p style="margin:0;font-size:12px;color:#6b7280;">© ${new Date().getFullYear()} InnerHug · A sanctuary for your peace of mind</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await createTransporter().sendMail({
      from: `"InnerHug" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: isToday
        ? `⏳ Your InnerHug ${planName} trial ends today`
        : `⏳ Your InnerHug ${planName} trial ends tomorrow`,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Error sending trial reminder email:', error);
    return { success: false, error };
  }
}

// ─── Trial Cancelled Email ──────────────────────────────────────────────────
export async function sendTrialCancelledEmail(email: string) {
  try {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Your free trial has been cancelled</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0612;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0a0612;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#130e24;border:1px solid #2a1659;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(109,40,217,0.20);">
        <tr>
          <td style="background:#1e1438;padding:36px 40px 32px;text-align:center;border-bottom:1px solid #2a1659;">
            <div style="display:inline-block;background:rgba(255,255,255,0.05);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
              <img src="https://www.innerhug.in/logo.png" alt="InnerHug" width="130" style="display:block;height:auto;border:0;" />
            </div>
            <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.7);letter-spacing:0.5px;text-transform:uppercase;">Free Trial Cancelled</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 40px 32px;">
            <h2 style="margin:0 0 20px;font-size:20px;color:#f3f4f6;">Your free trial has been cancelled</h2>
            <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
              Your free trial has been cancelled and your account has been moved back to the <strong>Free Plan</strong>. No charges have been made.
            </p>
            <p style="margin:0 0 20px;font-size:15px;color:#d1d5db;line-height:1.7;">
              You can still use InnerHug with the Buddy companion and basic features. If you change your mind, you can always upgrade from the pricing page.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#fdf4ff;border-left:3px solid #a855f7;border-radius:0 8px 8px 0;padding:16px;">
                  <p style="margin:0;font-size:13px;color:#6b21a8;line-height:1.6;">
                    We'll always be here when you need us. Your sanctuary is just a click away.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td style="padding:0 40px;"><div style="height:1px;background:#2a1659;"></div></td></tr>
        <tr>
          <td style="padding:24px 40px 32px;text-align:center;">
            <p style="margin:0 0 10px;font-size:12px;color:#9ca3af;">
              For any support, reach us at <a href="mailto:innerhug15@gmail.com" style="color:#a855f7;text-decoration:none;">innerhug15@gmail.com</a>
            </p>
            <p style="margin:0;font-size:12px;color:#6b7280;">© ${new Date().getFullYear()} InnerHug · A sanctuary for your peace of mind</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await createTransporter().sendMail({
      from: `"InnerHug Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your InnerHug free trial has been cancelled',
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Error sending trial cancelled email:', error);
    return { success: false, error };
  }
}

// ─── B2B Invite Email ───────────────────────────────────────────────────────
export async function sendB2BInviteEmail(
  email: string,
  orgName: string,
  orgSlug: string,
  secretCode: string
) {
  try {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Your invitation to InnerHug via ${orgName}</title>
</head>
<body style="margin:0;padding:0;background-color:#FDFDFD;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FDFDFD;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 32px rgba(0,0,0,0.05);border:1px solid #f3f4f6;">
        <tr>
          <td style="background:linear-gradient(135deg,#0d9488 0%,#0f766e 100%);padding:36px 40px 32px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,0.15);border-radius:16px;padding:10px 18px;margin-bottom:14px;">
              <img src="https://www.innerhug.in/logo.png" alt="InnerHug" width="130" style="display:block;height:auto;border:0;" />
            </div>
            <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.9);letter-spacing:0.5px;text-transform:uppercase;">Partner Wellness Portal</p>
          </td>
        </tr>
        <tr>
          <td style="padding:40px 40px 32px;">
            <h2 style="margin:0 0 20px;font-size:24px;color:#111827;">You've been invited by ${orgName}</h2>
            <p style="margin:0 0 20px;font-size:15px;color:#4b5563;line-height:1.7;">
              ${orgName} has partnered with InnerHug to provide you with premium, 100% anonymous mental wellness support. Your privacy is fully guaranteed—your employer or institution will never see your personal reflections.
            </p>
            <table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
              <tr><td align="center">
                <p style="margin:0 0 10px;font-size:13px;color:#6b7280;text-transform:uppercase;letter-spacing:0.5px;">Your Secure Access Code</p>
                <div style="display:inline-block;background:linear-gradient(135deg,#f0fdfa,#ccfbf1);border:2px solid #99f6e4;border-radius:16px;padding:22px 40px;">
                  <span style="font-size:42px;font-weight:900;letter-spacing:14px;color:#0f766e;font-family:'Courier New',Courier,monospace;">${secretCode}</span>
                </div>
              </td></tr>
            </table>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#f0fdfa;border-left:3px solid #0d9488;border-radius:0 8px 8px 0;padding:16px;">
                  <p style="margin:0;font-size:14px;color:#0f766e;line-height:1.6;">
                    <strong>Next Steps:</strong><br/>
                    1. Go to your portal: <a href="https://innerhug.in/org/${orgSlug}" style="color:#0d9488;font-weight:bold;text-decoration:none;">innerhug.in/org/${orgSlug}</a><br/>
                    2. Enter your email and the secret code above.<br/>
                    3. Complete your onboarding anonymously.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td style="padding:0 40px;"><div style="height:1px;background:#f3f4f6;"></div></td></tr>
        <tr>
          <td style="padding:24px 40px 32px;text-align:center;">
            <p style="margin:0 0 6px;font-size:12px;color:#9ca3af;">Didn't expect this? You can safely ignore this email.</p>
            <p style="margin:0;font-size:12px;color:#d1d5db;">© ${new Date().getFullYear()} InnerHug · Powered by your organization</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await createTransporter().sendMail({
      from: `"InnerHug B2B" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Your invitation to InnerHug via ${orgName}`,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error('Error sending B2B invite email:', error);
    return { success: false, error };
  }
}