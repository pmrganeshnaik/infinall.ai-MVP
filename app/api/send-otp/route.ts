import { NextRequest, NextResponse } from 'next/server';
import { sendVerificationEmail, generateOTP } from '../../lib/nodemailer';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();
    console.log('API: Received email:', email);
    
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const otp = generateOTP();
    console.log('API: Generated OTP:', otp);
    
    // Store OTP in memory (in production, use Redis or database)
    global.verificationOTPs = global.verificationOTPs || {};
    global.verificationOTPs[email] = { otp, expires: Date.now() + 10 * 60 * 1000 }; // 10 minutes
    
    const result = await sendVerificationEmail(email, otp);
    console.log('API: Send result:', result);

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: 'OTP sent successfully'
      });
    } else {
      return NextResponse.json({ 
        error: 'Failed to send OTP', 
        details: result.error 
      }, { status: 500 });
    }
  } catch (error) {
    console.error('Send OTP error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}