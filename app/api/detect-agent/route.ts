import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';

// Fast keyword-based detection as fallback
function quickDetect(prompt: string): { agentType: string; reasoning: string } {
  const lowerPrompt = prompt.toLowerCase();
  
  // Coding keywords
  const codingKeywords = [
    'build', 'create', 'make', 'develop', 'code', 'app', 'website', 'web app',
    'software', 'application', 'api', 'backend', 'frontend', 'full stack',
    'programming', 'developer', 'function', 'component', 'database', 'server',
    'deploy', 'repository', 'git', 'framework', 'library', 'package', 'npm',
    'react', 'next', 'vue', 'angular', 'node', 'python', 'javascript', 'typescript'
  ];
  
  // Content keywords
  const contentKeywords = [
    'blog', 'article', 'post', 'write', 'content', 'image', 'video', 'graphic',
    'design', 'poster', 'banner', 'social media', 'marketing', 'campaign',
    'advertisement', 'ad', 'promo', 'promotional', 'thumbnail', 'infographic',
    'email', 'newsletter', 'copy', 'copywriting', 'seo', 'description'
  ];
  
  const codingMatches = codingKeywords.filter(keyword => lowerPrompt.includes(keyword)).length;
  const contentMatches = contentKeywords.filter(keyword => lowerPrompt.includes(keyword)).length;
  
  if (codingMatches > contentMatches && codingMatches > 0) {
    return {
      agentType: 'coding',
      reasoning: `Detected ${codingMatches} coding-related keywords`
    };
  } else if (contentMatches > 0) {
    return {
      agentType: 'content',
      reasoning: `Detected ${contentMatches} content-related keywords`
    };
  }
  
  // Default to coding if unclear
  return {
    agentType: 'coding',
    reasoning: 'Default classification - no clear keywords detected'
  };
}

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();
    
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    console.log('\n=================================');
    console.log('User Prompt:', prompt);
    console.log('=================================\n');

    // Quick keyword-based detection first (instant)
    const quickResult = quickDetect(prompt);
    console.log('Quick detection:', quickResult.agentType);

    const pythonScript = path.join(process.cwd(), 'python', 'detect_agent.py');
    const TIMEOUT_MS = 5000; // 5 second timeout
    
    return new Promise((resolve) => {
      const python = spawn('python3', [pythonScript, prompt], {
        timeout: TIMEOUT_MS
      });
      
      // Set timeout
      const timeout = setTimeout(() => {
        console.log('⚠️  Python detection timed out, using quick detection');
        python.kill();
        resolve(NextResponse.json(quickResult));
      }, TIMEOUT_MS);
      
      let output = '';
      let errorOutput = '';

      python.stdout.on('data', (data) => {
        output += data.toString();
      });

      python.stderr.on('data', (data) => {
        errorOutput += data.toString();
      });

      python.on('close', (code) => {
        clearTimeout(timeout);
        
        if (code !== 0) {
          console.log('⚠️  Python detection failed, using quick detection');
          resolve(NextResponse.json(quickResult));
          return;
        }

        try {
          const result = JSON.parse(output.trim());
          if (result.agentType) {
            console.log('✅ Detected Agent Type:', result.agentType.toUpperCase());
            console.log('=================================\n');
            resolve(NextResponse.json(result));
          } else {
            resolve(NextResponse.json(quickResult));
          }
        } catch (e) {
          console.error('Parse error:', e);
          console.log('⚠️  Using quick detection fallback');
          resolve(NextResponse.json(quickResult));
        }
      });

      python.on('error', (error) => {
        clearTimeout(timeout);
        console.error('Python spawn error:', error);
        resolve(NextResponse.json(quickResult));
      });
    });
  } catch (error) {
    console.error('Agent detection error:', error);
    const { prompt } = await request.json().catch(() => ({ prompt: '' }));
    const quickResult = quickDetect(prompt || '');
    return NextResponse.json(quickResult);
  }
}
