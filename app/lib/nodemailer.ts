import nodemailer from 'nodemailer';

export const transporter = nodemailer.createTransport({
  host: 'smtp-relay.brevo.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.BREVO_SMTP_USER,
    pass: process.env.BREVO_SMTP_PASS
  }
});

export const sendVerificationEmail = async (email: string, otp: string) => {
  console.log('Sending verification OTP to:', email);
  console.log('SMTP User:', process.env.BREVO_SMTP_USER);
  console.log('SMTP Pass exists:', !!process.env.BREVO_SMTP_PASS);
  
  try {
    const info = await transporter.sendMail({
      from: '"Infinall" <orimind.com@gmail.com>',
      to: email,
      subject: 'Verify your email - Infinall',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #000; color: #fff; padding: 20px;">
          <h2 style="color: #00C2FF; text-align: center;">Welcome to Infinall!</h2>
          <p>Please verify your email address to complete your registration.</p>
          <p>Your verification code is:</p>
          <div style="background: #00C2FF; color: #000; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 20px 0; border-radius: 8px;">
            ${otp}
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p style="color: #888;">If you didn't create an account, please ignore this email.</p>
        </div>
      `
    });

    console.log('Verification email sent:', info.messageId);
    return { success: true };
  } catch (error) {
    console.error('Verification email error:', error);
    return { success: false, error };
  }
};

export const sendPasswordResetEmail = async (email: string, otp: string) => {
  console.log('Sending password reset OTP to:', email);
  
  try {
    const info = await transporter.sendMail({
      from: '"Infinall" <orimind.com@gmail.com>',
      to: email,
      subject: 'Reset your password - Infinall',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #000; color: #fff; padding: 20px;">
          <h2 style="color: #00C2FF; text-align: center;">Password Reset Request</h2>
          <p>We received a request to reset your password for your Infinall account.</p>
          <p>Your password reset code is:</p>
          <div style="background: #ff4444; color: #fff; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 20px 0; border-radius: 8px;">
            ${otp}
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p style="color: #888;">If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
        </div>
      `
    });

    console.log('Password reset email sent:', info.messageId);
    return { success: true };
  } catch (error) {
    console.error('Password reset email error:', error);
    return { success: false, error };
  }
};

// Backward compatibility
export const sendOTPEmail = sendVerificationEmail;

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};