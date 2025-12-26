import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { prompt, contentType = 'blog' } = await request.json();
    
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    console.log('\n=================================');
    console.log('Content Agent Request:', prompt);
    console.log('Content Type:', contentType);
    console.log('=================================\n');

    // Call Python FastAPI content agent (assumes it's running on port 8000)
    const contentAgentUrl = process.env.CONTENT_AGENT_URL || 'http://localhost:8000';
    
    const response = await fetch(`${contentAgentUrl}/submit-content-brief`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        topic_idea: prompt,
        content_type: contentType,
        num_images: 3,
        video_duration_seconds: 60
      })
    });

    if (!response.ok) {
      throw new Error(`Content agent failed: ${response.statusText}`);
    }

    const data = await response.json();
    
    console.log('Content Agent Response:', data);
    console.log('=================================\n');

    return NextResponse.json(data);
  } catch (error) {
    console.error('Content agent error:', error);
    return NextResponse.json({ 
      error: 'Content generation failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
