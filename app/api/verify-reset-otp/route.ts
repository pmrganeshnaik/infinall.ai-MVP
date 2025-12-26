import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json();
    
    if (!email || !otp) {
      return NextResponse.json({ error: 'Email and OTP are required' }, { status: 400 });
    }

    // Check stored OTP
    const storedData = global.resetOTPs?.[email];
    
    if (!storedData) {
      return NextResponse.json({ error: 'No reset request found' }, { status: 400 });
    }
    
    if (Date.now() > storedData.expires) {
      delete global.resetOTPs[email];
      return NextResponse.json({ error: 'OTP expired' }, { status: 400 });
    }
    
    if (storedData.otp !== otp) {
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    // OTP is valid, keep it for password reset
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Verify reset OTP error:', error);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}