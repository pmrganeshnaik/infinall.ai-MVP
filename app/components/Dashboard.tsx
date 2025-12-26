'use client';

import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, User, LogOut, Send, Terminal as TerminalIcon, Sparkles, Code, MessageSquare, ExternalLink, Palette, ShoppingCart, FileText, Clock, FolderOpen } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';


interface DashboardProps {
  username: string;
  onLogout: () => void;
  initialPrompt?: string;
}

type DashboardState = 'welcome' | 'command-center' | 'editor-active';

interface Message {
  type: 'user' | 'ai' | 'url';
  content: string;
  url?: string;
}

interface TerminalLog {
  type: 'info' | 'success' | 'warning' | 'error' | 'system' | 'image' | 'video';
  message: string;
  timestamp: string;
  imageUrl?: string;
  videoUrl?: string;
}

export function Dashboard({ username, onLogout, initialPrompt }: DashboardProps) {
  const [dashboardState, setDashboardState] = useState<DashboardState>('command-center');
  const [prompt, setPrompt] = useState('');
  const [showSidebar, setShowSidebar] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [terminalLogs, setTerminalLogs] = useState<TerminalLog[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  
  // Recent projects/chats mock data
  const recentProjects = [
    { id: 1, name: 'E-commerce Dashboard', type: 'Coding', date: '2 hours ago' },
    { id: 2, name: 'Portfolio Website', type: 'Coding', date: 'Yesterday' },
    { id: 3, name: 'Blog Content', type: 'Content', date: '2 days ago' },
    { id: 4, name: 'Landing Page', type: 'Coding', date: '3 days ago' },
    { id: 5, name: 'Social Media Posts', type: 'Content', date: '1 week ago' }
  ];

  const handleStart = () => {
    setDashboardState('command-center');
  };

  const handleNewProject = () => {
    // Reset everything for a fresh start
    setMessages([]);
    setTerminalLogs([]);
    setPrompt('');
    setDashboardState('command-center');
    setIsBuilding(false);
    setShowSidebar(false);
  };

  const handleSendPrompt = async () => {
    if (prompt.trim()) {
      // Add user message
      const userMessage: Message = { type: 'user', content: prompt };
      setMessages(prev => [...prev, userMessage]);
      
      setDashboardState('editor-active');
      setIsBuilding(true);
      setTerminalLogs([]); // Clear previous logs
      
      const currentPrompt = prompt;
      const newSessionId = Date.now().toString();
      setSessionId(newSessionId);
      setPrompt('');
      
      // Add initial AI response
      const aiMessage: Message = { 
        type: 'ai', 
        content: 'Starting to build your project with AI...' 
      };
      setMessages(prev => [...prev, aiMessage]);
      
      try {
        // Detect agent type first
        const now = new Date();
        const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        
        setTerminalLogs(prev => [...prev, {
          type: 'system',
          message: '>> Detecting agent type...',
          timestamp
        }]);
        
        const detectResponse = await fetch('/api/detect-agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: currentPrompt })
        });
        
        const detectData = await detectResponse.json();
        
        if (detectData.agentType) {
          setTerminalLogs(prev => [...prev, {
            type: 'success',
            message: `✓ Detected: ${detectData.agentType.toUpperCase()} AGENT`,
            timestamp
          }]);
          
          setTerminalLogs(prev => [...prev, {
            type: 'info',
            message: `  Reasoning: ${detectData.reasoning}`,
            timestamp
          }]);
          
          if (detectData.agentType === 'coding') {
            setTerminalLogs(prev => [...prev, {
              type: 'system',
              message: '>> Initializing Coding Agent...',
              timestamp
            }]);
            
            // Call coding agent with streaming
            const codingResponse = await fetch('/api/coding-agent', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prompt: currentPrompt, sessionId: newSessionId })
            });
            
            if (!codingResponse.body) {
              throw new Error('No response body from coding agent');
            }
            
            const reader = codingResponse.body.getReader();
            const decoder = new TextDecoder();
            
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              
              const chunk = decoder.decode(value);
              const lines = chunk.split('\n');
              
              for (const line of lines) {
                if (line.startsWith('data: ')) {
                  try {
                    const data = JSON.parse(line.slice(6));
                    const now = new Date();
                    const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
                    
                    if (data.type === 'log') {
                      let logType: 'info' | 'success' | 'warning' | 'error' | 'system' = 'info';
                      if (data.message.includes('✓') || data.message.includes('SUCCESS')) logType = 'success';
                      else if (data.message.includes('ERROR') || data.message.includes('FAILED')) logType = 'error';
                      else if (data.message.includes('WARN')) logType = 'warning';
                      else if (data.message.includes('>>')) logType = 'system';
                      
                      setTerminalLogs(prev => [...prev, {
                        type: logType,
                        message: data.message,
                        timestamp
                      }]);
                    } else if (data.type === 'complete') {
                      if (data.success) {
                        const urlMessage: Message = {
                          type: 'url',
                          content: 'Project deployed successfully!',
                          url: data.vercel_url || data.github_url || 'https://your-project.vercel.app'
                        };
                        setMessages(prev => [...prev, urlMessage]);
                      }
                      setIsBuilding(false);
                    }
                  } catch (e) {
                    // Ignore parse errors
                  }
                }
              }
            }
          } else if (detectData.agentType === 'content') {
            setTerminalLogs(prev => [...prev, {
              type: 'system',
              message: '>> Initializing Content Agent...',
              timestamp
            }]);
            
            // Call content agent
            const contentResponse = await fetch('/api/content-agent', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prompt: currentPrompt, contentType: 'blog' })
            });
            
            const contentData = await contentResponse.json();
            
            if (contentData.error) {
              setTerminalLogs(prev => [...prev, {
                type: 'error',
                message: `✗ Content generation failed: ${contentData.error}`,
                timestamp
              }]);
            } else {
              setTerminalLogs(prev => [...prev, {
                type: 'success',
                message: '✓ Content generated successfully!',
                timestamp
              }]);
              
              // Display generated images if available
              if (contentData.generated_content?.image_file_paths && contentData.generated_content.image_file_paths.length > 0) {
                contentData.generated_content.image_file_paths.forEach((imagePath: string, idx: number) => {
                  const imageUrl = `http://localhost:8000/${imagePath.replace(/\\/g, '/')}`;
                  setTerminalLogs(prev => [...prev, {
                    type: 'image',
                    message: `📸 Image ${idx + 1}/${contentData.generated_content.image_file_paths.length}:`,
                    timestamp,
                    imageUrl
                  }]);
                });
              }
              
              // Display blog file path if available
              if (contentData.generated_content?.blog_file_path) {
                setTerminalLogs(prev => [...prev, {
                  type: 'info',
                  message: `📝 Blog saved: ${contentData.generated_content.blog_file_path}`,
                  timestamp
                }]);
              }
              
              // Display video if available
              if (contentData.generated_content?.video_file_path) {
                const videoUrl = `http://localhost:8000/${contentData.generated_content.video_file_path.replace(/\\/g, '/')}`;
                setTerminalLogs(prev => [...prev, {
                  type: 'video',
                  message: '🎬 Generated Video:',
                  timestamp,
                  videoUrl
                }]);
              }
            }
            
            const contentMessage: Message = {
              type: 'ai',
              content: contentData.error ? `Error: ${contentData.error}` : 'Content generated successfully!'
            };
            setMessages(prev => [...prev, contentMessage]);
          }
        } else {
          setTerminalLogs(prev => [...prev, {
            type: 'error',
            message: `✗ Detection failed: ${detectData.error || 'Unknown error'}`,
            timestamp
          }]);
        }
        
        setIsBuilding(false);
        return;
        
        // Call the coding agent API with streaming
        const response = await fetch('/api/coding-agent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ prompt: currentPrompt, sessionId: newSessionId })
        });
        
        if (!response.body) {
          throw new Error('No response body');
        }
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                const now = new Date();
                const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
                
                if (data.type === 'log') {
                  let logType: 'info' | 'success' | 'warning' | 'error' | 'system' = 'info';
                  if (data.message.includes('✓') || data.message.includes('SUCCESS')) logType = 'success';
                  else if (data.message.includes('ERROR') || data.message.includes('FAILED')) logType = 'error';
                  else if (data.message.includes('WARN')) logType = 'warning';
                  else if (data.message.includes('>>')) logType = 'system';
                  
                  setTerminalLogs(prev => [...prev, {
                    type: logType,
                    message: data.message,
                    timestamp
                  }]);
                } else if (data.type === 'error') {
                  setTerminalLogs(prev => [...prev, {
                    type: 'error',
                    message: data.message,
                    timestamp
                  }]);
                } else if (data.type === 'complete') {
                  if (data.success) {
                    const urlMessage: Message = {
                      type: 'url',
                      content: 'Project deployed successfully!',
                      url: data.vercel_url || data.github_url || 'https://your-project.vercel.app'
                    };
                    setMessages(prev => [...prev, urlMessage]);
                  } else {
                    const errorMessage: Message = {
                      type: 'ai',
                      content: `Error: ${data.error || 'Failed to build project'}`
                    };
                    setMessages(prev => [...prev, errorMessage]);
                  }
                  setIsBuilding(false);
                }
              } catch (e) {
                // Ignore JSON parse errors
              }
            }
          }
        }
        
      } catch (error) {
        console.error('Coding agent error:', error);
        const errorMessage: Message = {
          type: 'ai',
          content: 'Sorry, there was an error connecting to the coding agent. Please try again.'
        };
        setMessages(prev => [...prev, errorMessage]);
        setIsBuilding(false);
      }
    }
  };


  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [prompt]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-scroll to bottom of terminal
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLogs]);

  // Handle mouse position for sidebar - triggers on entire left edge
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Show sidebar when cursor is within 10px from left edge (entire left side)
      if (e.clientX <= 10) {
        setShowSidebar(true);
      } else if (e.clientX > 300) {
        // Hide sidebar when cursor moves away (beyond the sidebar width)
        setShowSidebar(false);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Handle initial prompt from landing page
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      setPrompt(initialPrompt);
      setDashboardState('command-center');
      // Auto-send the prompt after a short delay
      setTimeout(() => {
        if (initialPrompt.trim()) {
          const userMessage: Message = { type: 'user', content: initialPrompt };
          setMessages([userMessage]);
          
          setDashboardState('editor-active');
          setIsBuilding(true);
          setTerminalLogs([]);
          
          // Simulate terminal build process
          const buildSteps = [
            { type: 'system' as const, message: '>> Infinall AI Agent initialized', delay: 100 },
            { type: 'info' as const, message: '>> Analyzing your requirements...', delay: 500 },
            { type: 'success' as const, message: '✓ Requirements understood', delay: 800 },
            { type: 'info' as const, message: '>> Designing UI structure...', delay: 1200 },
            { type: 'info' as const, message: '  → Creating component architecture', delay: 1500 },
            { type: 'info' as const, message: '  → Setting up design system', delay: 1800 },
            { type: 'success' as const, message: '✓ UI structure designed', delay: 2100 },
            { type: 'info' as const, message: '>> Setting up backend infrastructure...', delay: 2400 },
            { type: 'info' as const, message: '  → Configuring API routes', delay: 2700 },
            { type: 'info' as const, message: '  → Setting up middleware', delay: 3000 },
            { type: 'success' as const, message: '✓ Backend configured', delay: 3300 },
            { type: 'info' as const, message: '>> Setting up database...', delay: 3600 },
            { type: 'info' as const, message: '  → Creating schema', delay: 3900 },
            { type: 'info' as const, message: '  → Setting up connections', delay: 4200 },
            { type: 'success' as const, message: '✓ Database ready', delay: 4500 },
            { type: 'info' as const, message: '>> Building application...', delay: 4800 },
            { type: 'info' as const, message: '  → Compiling TypeScript', delay: 5100 },
            { type: 'info' as const, message: '  → Bundling assets', delay: 5400 },
            { type: 'info' as const, message: '  → Optimizing performance', delay: 5700 },
            { type: 'success' as const, message: '✓ Build completed successfully', delay: 6000 },
            { type: 'info' as const, message: '>> Deploying to production...', delay: 6300 },
            { type: 'success' as const, message: '✓ Deployment successful!', delay: 6600 },
            { type: 'system' as const, message: '>> Your project is live!', delay: 6900 }
          ];

          buildSteps.forEach((step, index) => {
            setTimeout(() => {
              const now = new Date();
              const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
              setTerminalLogs(prev => [...prev, { ...step, timestamp }]);
              
              if (index === 2) {
                const aiMessage: Message = { 
                  type: 'ai', 
                  content: 'Building your project...' 
                };
                setMessages(prev => [...prev, aiMessage]);
              }
              
              if (index === buildSteps.length - 1) {
                setTimeout(() => {
                  const urlMessage: Message = { 
                    type: 'url', 
                    content: 'Project deployed successfully!',
                    url: 'https://infinall-demo-app.vercel.app'
                  };
                  setMessages(prev => [...prev, urlMessage]);
                  setIsBuilding(false);
                }, 500);
              }
            }, step.delay);
          });
          
          setPrompt('');
        }
      }, 500);
    }
  }, [initialPrompt]);

  // Welcome Screen
  if (dashboardState === 'welcome') {
    return (
      <div className="h-screen bg-[#0A0F14] flex flex-col overflow-hidden">
        {/* Simple Top Bar */}
        <nav className="flex-shrink-0 bg-[#0F1419]/50 border-b border-white/5 px-6 py-3 flex items-center justify-between">
          <div className="w-8 h-8 bg-gradient-to-br from-[#00C2FF] to-[#72D4FF] rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full flex items-center gap-2">
              <User className="w-4 h-4 text-[#00C2FF]" />
              <span className="text-white text-sm">{username}</span>
            </div>
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#00C2FF]/50 rounded-full transition-all flex items-center gap-2 group"
            >
              <LogOut className="w-4 h-4 text-gray-400 group-hover:text-[#00C2FF] transition-colors" />
              <span className="text-gray-400 group-hover:text-[#00C2FF] text-sm">Logout</span>
            </button>
          </div>
        </nav>

        {/* Welcome Content */}
        <div className="flex-1 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl px-8"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="mb-8"
            >
              <img 
                src="/a8ebb5d0-c7bb-4ad8-8664-ad82ec6d1aa0.png"
                alt="Infinall Logo"
                className="w-20 h-20 mx-auto mb-6 object-contain drop-shadow-[0_0_25px_rgba(0,194,255,0.9)]"
              />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-6xl text-white mb-4"
            >
              Welcome, <span className="text-[#00C2FF]">{username}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xl text-gray-400 mb-12"
            >
              Make imagination into live
            </motion.p>

            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              onClick={handleStart}
              className="group relative px-12 py-5 bg-gradient-to-r from-[#00C2FF] to-[#72D4FF] hover:from-[#72D4FF] hover:to-[#B7E9FF] text-[#0A0F14] rounded-xl transition-all shadow-2xl shadow-[#00C2FF]/40 hover:shadow-[#00C2FF]/60 hover:scale-105"
            >
              <span className="text-xl flex items-center gap-3">
                <Sparkles className="w-6 h-6" />
                Start Creating
              </span>
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  // Command Center or Split View
  return (
    <div className="h-screen bg-[#0A0F14] flex flex-col overflow-hidden relative">
      {/* Slide-out Sidebar for Recent Projects */}
      <AnimatePresence>
        {showSidebar && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
              onClick={() => setShowSidebar(false)}
            />
            
            {/* Sidebar Panel */}
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-[#0F1419] border-r border-white/10 shadow-2xl z-50 flex flex-col"
              onMouseLeave={() => setShowSidebar(false)}
            >
              {/* Sidebar Header */}
              <div className="flex-shrink-0 px-6 py-6 border-b border-white/5">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#00C2FF] to-[#72D4FF] rounded-xl flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-white text-lg">Infinall</h2>
                    <p className="text-gray-500 text-xs">AI Execution Ecosystem</p>
                  </div>
                </div>
                
                <button 
                  onClick={handleNewProject}
                  className="w-full px-4 py-3 bg-gradient-to-r from-[#00C2FF] to-[#72D4FF] hover:from-[#72D4FF] hover:to-[#B7E9FF] text-[#0A0F14] rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#00C2FF]/30 hover:scale-105 active:scale-95"
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm">New Project</span>
                </button>
              </div>

              {/* Recent Projects List */}
              <div className="flex-1 overflow-y-auto px-4 py-4">
                <div className="flex items-center gap-2 px-2 mb-3">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <h3 className="text-gray-400 text-xs uppercase tracking-wider">Recent Projects</h3>
                </div>
                
                <div className="space-y-1">
                  {recentProjects.map((project) => (
                    <motion.button
                      key={project.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: project.id * 0.05 }}
                      className="w-full px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-[#00C2FF]/30 rounded-lg text-left transition-all group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#00C2FF]/10 border border-[#00C2FF]/20 flex items-center justify-center flex-shrink-0 group-hover:bg-[#00C2FF]/20 transition-all">
                          <FolderOpen className="w-4 h-4 text-[#00C2FF]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm truncate">{project.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-500">{project.type}</span>
                            <span className="text-gray-600">•</span>
                            <span className="text-xs text-gray-500">{project.date}</span>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Sidebar Footer */}
              <div className="flex-shrink-0 px-6 py-4 border-t border-white/5">
                <div className="text-xs text-gray-500 text-center">
                  Hover away to close
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Top Navigation Bar */}
      <nav className="flex-shrink-0 bg-[#0F1419]/50 backdrop-blur-md border-b border-white/5 px-6 py-3 flex items-center justify-between relative">
        {/* Left Side - Logo with Hover Indicator */}
        <div className="flex items-center gap-3 relative">
          {/* Animated indicator for sidebar */}
          {!showSidebar && (
            <motion.div
              animate={{ 
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.2, 1]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-transparent via-[#00C2FF] to-transparent rounded-full"
            />
          )}
          <div className="w-8 h-8 bg-gradient-to-br from-[#00C2FF] to-[#72D4FF] rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Right Side - User Info & Logout */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.location.href = '/profile'}
            className="px-4 py-2 bg-white/5 backdrop-blur-sm border border-white/10 hover:border-[#00C2FF]/50 rounded-full flex items-center gap-2 transition-all group"
          >
            <User className="w-4 h-4 text-[#00C2FF]" />
            <span className="text-white text-sm group-hover:text-[#00C2FF] transition-colors">{username}</span>
          </button>
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#00C2FF]/50 rounded-full transition-all flex items-center gap-2 group"
          >
            <LogOut className="w-4 h-4 text-gray-400 group-hover:text-[#00C2FF] transition-colors" />
            <span className="text-gray-400 group-hover:text-[#00C2FF] text-sm">Logout</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Command Center */}
        <motion.div
          initial={{ width: dashboardState === 'command-center' ? '100%' : '40%' }}
          animate={{ width: dashboardState === 'command-center' ? '100%' : '40%' }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="bg-[#0A0F14] border-r border-white/5 flex flex-col relative"
        >
          {/* Chat Messages Area */}
          <div className="flex-1 overflow-y-auto px-6 py-8">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <motion.div 
                  key="empty-state"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center max-w-2xl mx-auto"
                >
                  {/* Logo */}
                  <div className="relative mx-auto mb-8 w-32 h-32">
                    <img 
                      src="/a8ebb5d0-c7bb-4ad8-8664-ad82ec6d1aa0.png"
                      alt="Infinall Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Title with gradient */}
                  <motion.h2 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-3xl text-white mb-3"
                  >
                    Tell Infinall what to build
                  </motion.h2>
                  
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-gray-400 mb-10"
                  >
                    Describe your project and <span className="text-[#00C2FF]">I'll build it for you</span>
                  </motion.p>

                  {/* Example Prompts */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="space-y-3"
                  >
                    <p className="text-xs text-gray-600 mb-4">Try these examples:</p>
                    {[
                      { text: 'Build a portfolio website with dark mode', icon: Palette },
                      { text: 'Create an e-commerce app with Stripe', icon: ShoppingCart },
                      { text: 'Make a blog with AI content generation', icon: FileText }
                    ].map((example, i) => {
                      const IconComponent = example.icon;
                      return (
                        <motion.button
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 + i * 0.1 }}
                          onClick={() => setPrompt(example.text)}
                          className="group w-full text-left px-5 py-4 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-[#00C2FF]/30 rounded-xl text-gray-300 hover:text-white transition-all duration-300 flex items-center gap-3"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#00C2FF]/10 border border-[#00C2FF]/20 flex items-center justify-center group-hover:bg-[#00C2FF]/20 group-hover:scale-110 transition-all">
                            <IconComponent className="w-4 h-4 text-[#00C2FF]" />
                          </div>
                          <span className="text-sm flex-1">{example.text}</span>
                          <Send className="w-4 h-4 text-gray-600 group-hover:text-[#00C2FF] transition-colors opacity-0 group-hover:opacity-100" />
                        </motion.button>
                      );
                    })}
                  </motion.div>

                  {/* Features Badges */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="flex items-center justify-center gap-3 mt-12 flex-wrap"
                  >
                    {[
                      { icon: <Code className="w-3 h-3" />, text: 'Full-Stack' },
                      { icon: <Sparkles className="w-3 h-3" />, text: 'AI-Powered' },
                      { icon: <TerminalIcon className="w-3 h-3" />, text: 'Real-time' }
                    ].map((badge, i) => (
                      <div
                        key={i}
                        className="px-3 py-1.5 bg-[#00C2FF]/10 border border-[#00C2FF]/20 rounded-full flex items-center gap-2 text-[#00C2FF] text-xs"
                      >
                        {badge.icon}
                        <span>{badge.text}</span>
                      </div>
                    ))}
                  </motion.div>
                </motion.div>
              </div>
            ) : (
              <div className="space-y-6 max-w-3xl mx-auto">
                {messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.type === 'user' ? (
                      <div className="max-w-[75%] px-5 py-3.5 bg-gradient-to-r from-[#00C2FF] to-[#72D4FF] text-[#0A0F14] rounded-2xl rounded-tr-md shadow-lg shadow-[#00C2FF]/20">
                        <p className="text-sm leading-relaxed">{message.content}</p>
                      </div>
                    ) : message.type === 'url' ? (
                      <div className="max-w-[75%]">
                        <div className="px-5 py-4 bg-gradient-to-br from-[#00C2FF]/10 via-[#72D4FF]/10 to-[#B7E9FF]/5 border border-[#00C2FF]/30 rounded-2xl rounded-tl-md backdrop-blur-sm">
                          <p className="text-sm text-white mb-3">{message.content}</p>
                          <a
                            href={message.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#00C2FF]/20 hover:bg-[#00C2FF]/30 border border-[#00C2FF]/40 rounded-lg text-[#00C2FF] hover:text-[#72D4FF] text-sm transition-all group"
                          >
                            <span className="truncate">{message.url}</span>
                            <ExternalLink className="w-4 h-4 flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="max-w-[75%] px-5 py-3.5 bg-white/5 backdrop-blur-sm border border-white/10 text-white rounded-2xl rounded-tl-md">
                        <p className="text-sm leading-relaxed">{message.content}</p>
                      </div>
                    )}
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Area - Fixed Bottom with Glass Effect */}
          <div className="flex-shrink-0 relative">
            {/* Gradient overlay for depth */}
            <div className="absolute bottom-full left-0 right-0 h-20 bg-gradient-to-t from-[#0A0F14] to-transparent pointer-events-none"></div>
            
            <div className="px-6 py-6 bg-[#0A0F14]/80 backdrop-blur-xl border-t border-white/5">
              <div className="max-w-3xl mx-auto">
                <div className="flex items-end gap-3">
                  <div className="flex-1 relative">
                    {/* Always-on glow effect */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-[#00C2FF]/20 via-[#72D4FF]/20 to-[#00C2FF]/20 rounded-2xl blur-md"></div>
                    <textarea
                      ref={textareaRef}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendPrompt();
                        }
                      }}
                      placeholder="Type your message..."
                      rows={1}
                      className="relative w-full bg-[#0F1419]/80 text-white placeholder-gray-500 border border-[#00C2FF]/30 rounded-2xl px-5 py-4 outline-none focus:border-[#00C2FF]/60 focus:ring-2 focus:ring-[#00C2FF]/30 resize-none transition-all max-h-40 overflow-y-auto shadow-lg shadow-[#00C2FF]/20"
                      style={{ minHeight: '56px' }}
                    />
                  </div>
                  <button
                    onClick={handleSendPrompt}
                    disabled={!prompt.trim()}
                    className="flex-shrink-0 p-4 bg-gradient-to-r from-[#00C2FF] to-[#72D4FF] hover:from-[#72D4FF] hover:to-[#B7E9FF] text-[#0A0F14] rounded-2xl transition-all shadow-xl shadow-[#00C2FF]/40 hover:shadow-[#00C2FF]/60 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                  <span>Press <kbd className="px-1.5 py-0.5 bg-white/5 rounded border border-white/10">Enter</kbd> to send, <kbd className="px-1.5 py-0.5 bg-white/5 rounded border border-white/10">Shift+Enter</kbd> for new line</span>
                  <select className="bg-white/5 text-gray-400 px-3 py-1 rounded-lg border border-white/10 outline-none cursor-pointer hover:text-[#00C2FF] hover:border-[#00C2FF]/30 transition-colors">
                    <option value="auto">Auto-Detect Agent</option>
                    <option value="coding">Coding Agent</option>
                    <option value="content">Content Agent</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Panel - Terminal View (appears only when building) */}
        <AnimatePresence>
          {dashboardState === 'editor-active' && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: '60%', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="bg-[#0F1419] flex flex-col overflow-hidden"
            >
              {/* Terminal Header */}
              <div className="flex-shrink-0 px-6 py-4 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <TerminalIcon className="w-5 h-5 text-[#00C2FF]" />
                  <div>
                    <h2 className="text-white text-lg">Build Terminal</h2>
                    <p className="text-gray-400 text-sm mt-1">Real-time build process</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isBuilding ? (
                    <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                      <span className="text-green-400 text-xs">Building</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-1 bg-[#00C2FF]/10 border border-[#00C2FF]/30 rounded-lg">
                      <div className="w-2 h-2 rounded-full bg-[#00C2FF]"></div>
                      <span className="text-[#00C2FF] text-xs">Ready</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Terminal Content */}
              <div className="flex-1 overflow-auto bg-[#0A0F14] p-6">
                <div className="font-mono text-sm space-y-1">
                  {terminalLogs.length === 0 ? (
                    <div className="text-gray-600">
                      <div className="mb-4">infinall@terminal:~$</div>
                      <div className="text-gray-500">Waiting for commands...</div>
                    </div>
                  ) : (
                    <>
                      {terminalLogs.map((log, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-start gap-3 py-1"
                        >
                          <span className="text-gray-600 text-xs flex-shrink-0 w-20">
                            [{log.timestamp}]
                          </span>
                          {log.type === 'image' && log.imageUrl ? (
                            <div className="flex-1">
                              <div className="text-gray-300 mb-2">{log.message}</div>
                              <img 
                                src={log.imageUrl} 
                                alt="Generated content" 
                                className="max-w-md rounded-lg border border-white/10 shadow-lg"
                              />
                            </div>
                          ) : log.type === 'video' && log.videoUrl ? (
                            <div className="flex-1">
                              <div className="text-gray-300 mb-2">{log.message}</div>
                              <video 
                                src={log.videoUrl} 
                                controls
                                className="max-w-md rounded-lg border border-white/10 shadow-lg"
                              />
                            </div>
                          ) : (
                            <span className={`flex-1 ${
                              log.type === 'success' ? 'text-green-400' :
                              log.type === 'error' ? 'text-red-400' :
                              log.type === 'warning' ? 'text-yellow-400' :
                              log.type === 'system' ? 'text-[#00C2FF]' :
                              'text-gray-300'
                            }`}>
                              {log.message}
                            </span>
                          )}
                        </motion.div>
                      ))}
                      <div ref={terminalEndRef} />
                      {isBuilding && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="flex items-center gap-2 text-gray-400 mt-2"
                        >
                          <span className="inline-block w-2 h-4 bg-gray-400 animate-pulse"></span>
                        </motion.div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Terminal Input */}
              <div className="flex-shrink-0 px-6 py-3 bg-[#0A0F14] border-t border-white/5">
                <div className="flex items-center gap-3">
                  <span className="text-gray-400 text-sm font-mono">$</span>
                  <input
                    type="text"
                    placeholder="Type command and press Enter..."
                    className="flex-1 bg-transparent text-white text-sm font-mono outline-none placeholder-gray-600"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const input = e.currentTarget.value.trim();
                        if (input) {
                          // Send input to the running process
                          if (sessionId) {
                            fetch('/api/send-input', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ input, sessionId })
                            });
                          }
                          
                          // Add to terminal logs
                          const now = new Date();
                          const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
                          setTerminalLogs(prev => [...prev, {
                            type: 'system',
                            message: `> ${input}`,
                            timestamp
                          }]);
                          
                          e.currentTarget.value = '';
                        }
                      }
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs mt-2">
                  <div className="flex items-center gap-4">
                    <span className="text-gray-400">{terminalLogs.length} logs</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-400">Infinall AI Agent v1.0</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}