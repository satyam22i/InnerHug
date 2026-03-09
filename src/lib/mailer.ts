import nodemailer from 'nodemailer';

export async function sendOTPEmail(email: string, otp: string, emailType: 'signup' | 'reset' = 'signup') {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail', // Can be configured later for other services
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const subject = emailType === 'signup' ? 'Welcome to InnerHug - Your Verification Code' : 'Reset Your InnerHug Password';
    const textPrefix = emailType === 'signup' ? 'Your verification code for signing up is' : 'Your OTP to reset your password is';
    const htmlTitle = emailType === 'signup' ? 'Welcome to InnerHug' : 'Password Reset Request';
    const htmlMessage = emailType === 'signup' ? 'Your one-time password (OTP) to create your account is:' : 'You requested to reset your password. Your OTP is:';

    const mailOptions = {
      from: Object.values({ user: process.env.EMAIL_USER })[0] || 'InnerHug',
      to: email,
      subject: subject,
      text: `${textPrefix}: ${otp}. It is valid for 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center;">
          <h2>${htmlTitle}</h2>
          <p>${htmlMessage}</p>
          <h1 style="color: #4F46E5; letter-spacing: 5px;">${otp}</h1>
          <p>This code will expire in 10 minutes. Do not share it with anyone.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error };
  }
}
