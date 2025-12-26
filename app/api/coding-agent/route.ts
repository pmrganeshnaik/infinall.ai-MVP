import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';

// Store active processes for input handling
const activeProcesses = new Map();

export async function POST(request: NextRequest) {
  try {
    const { prompt, input, sessionId } = await request.json();
    
    // Handle input for existing process
    if (input && sessionId && activeProcesses.has(sessionId)) {
      const process = activeProcesses.get(sessionId);
      if (process && process.stdin) {
        process.stdin.write(input + '\n');
        return NextResponse.json({ success: true });
      }
    }
    
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Return a streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        const pythonScript = path.join(process.cwd(), 'python', 'models', 'coding_agent.py');
        // Use python3 and pass prompt as argument
        const pythonProcess = spawn('python3', [pythonScript, prompt], {
          cwd: path.join(process.cwd(), 'python'),
          stdio: ['pipe', 'pipe', 'pipe'],
          env: { ...process.env, PYTHONUNBUFFERED: '1' } // Ensure output is not buffered
        });
        
        // Store process for input handling
        const processId = sessionId || Date.now().toString();
        activeProcesses.set(processId, pythonProcess);

        let output = '';
        let error = '';

        pythonProcess.stdout.on('data', (data) => {
          const chunk = data.toString();
          output += chunk;
          
          // Send each line to the client
          const lines = chunk.split('\n');
          lines.forEach(line => {
            if (line.trim()) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({type: 'log', message: line})}\n\n`));
            }
          });
        });

        pythonProcess.stderr.on('data', (data) => {
          const chunk = data.toString();
          error += chunk;
          // Send stderr as error logs
          const lines = chunk.split('\n');
          lines.forEach(line => {
            if (line.trim()) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({type: 'error', message: line})}\n\n`));
            }
          });
        });

        let closed = false;
        
        pythonProcess.on('close', (code) => {
          if (closed) return;
          closed = true;
          activeProcesses.delete(processId);
          
          try {
            // Extract URLs from output
            const githubMatch = output.match(/GitHub.*?:\s*(https:\/\/github\.com\/[^\s]+)/i) || 
                               output.match(/GitHub:\s*(https:\/\/github\.com\/[^\s]+)/i);
            const vercelMatch = output.match(/Vercel.*?:\s*(https:\/\/[^\s]+\.vercel\.app)/i) ||
                               output.match(/Live Website:\s*(https:\/\/[^\s]+\.vercel\.app)/i);
            
            if (code === 0) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                type: 'complete',
                success: true,
                github_url: githubMatch ? githubMatch[1] : null,
                vercel_url: vercelMatch ? vercelMatch[1] : null,
                output: output.substring(0, 500) // Include some output for debugging
              })}\n\n`));
            } else {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                type: 'complete',
                success: false,
                error: error || 'Python script failed',
                exitCode: code,
                output: output.substring(0, 500)
              })}\n\n`));
            }
            controller.close();
          } catch (e) {
            console.error('Error in close handler:', e);
            try {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                type: 'complete',
                success: false,
                error: `Handler error: ${e.message}`
              })}\n\n`));
              controller.close();
            } catch (e2) {
              // Controller already closed
            }
          }
        });

        pythonProcess.on('error', (error) => {
          if (closed) return;
          closed = true;
          activeProcesses.delete(processId);
          console.error('Python spawn error:', error);
          try {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'error',
              message: `Failed to start Python process: ${error.message}`
            })}\n\n`));
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'complete',
              success: false,
              error: `Process spawn failed: ${error.message}`
            })}\n\n`));
            controller.close();
          } catch (e) {
            // Controller already closed
          }
        });

        // Timeout after 10 minutes
        setTimeout(() => {
          if (closed) return;
          closed = true;
          activeProcesses.delete(processId);
          
          pythonProcess.kill();
          try {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({
              type: 'complete',
              success: false,
              error: 'Process timeout'
            })}\n\n`));
            controller.close();
          } catch (e) {
            // Controller already closed
          }
        }, 600000);
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      }
    });

  } catch (error) {
    console.error('Coding agent error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}