import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { input, sessionId } = await request.json();
    
    if (!input || !sessionId) {
      return NextResponse.json({ error: 'Input and sessionId are required' }, { status: 400 });
    }
    
    // Send input to coding-agent endpoint
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/coding-agent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input, sessionId })
    });
    
    if (response.ok) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: 'Failed to send input' }, { status: 500 });
    }
  } catch (error) {
    console.error('Send input error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}