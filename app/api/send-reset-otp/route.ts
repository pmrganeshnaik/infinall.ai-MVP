import { NextRequest, NextResponse } from 'next/server';
import { sendPasswordResetEmail } from '../../lib/nodemailer';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP in memory (in production, use Redis or database)
    global.resetOTPs = global.resetOTPs || {};
    global.resetOTPs[email] = { otp, expires: Date.now() + 10 * 60 * 1000 }; // 10 minutes

    await sendPasswordResetEmail(email, otp);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Reset OTP error:', error);
    return NextResponse.json({ error: 'Failed to send reset code' }, { status: 500 });
  }
}