'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface WorkflowStep {
  id: string;
  title: string;
  position: { top: string; left: string };
  size: { width: string; height: string };
}

export function WorkflowSection() {
  const [activeStep, setActiveStep] = useState(0);

  const workflowSteps: WorkflowStep[] = [
    { id: 'prompt', title: 'Prompt it', position: { top: '12%', left: '25%' }, size: { width: '260px', height: '100px' } },
    { id: 'get', title: 'Get it', position: { top: '12%', left: '52.5%' }, size: { width: '260px', height: '100px' } },
    { id: 'customize', title: 'Customize it/Update it', position: { top: '12%', left: '80%' }, size: { width: '320px', height: '100px' } },
    { id: 'deploy', title: 'Deploy it', position: { top: '88%', left: '80%' }, size: { width: '260px', height: '100px' } },
    { id: 'market', title: 'Market it', position: { top: '88%', left: '52.5%' }, size: { width: '260px', height: '100px' } },
    { id: 'loop', title: 'Loop it', position: { top: '88%', left: '25%' }, size: { width: '260px', height: '100px' } }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % workflowSteps.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative bg-transparent py-32 overflow-hidden min-h-screen flex items-center">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-[#00C2FF] opacity-[0.05] blur-[200px] rounded-full"></div>
        <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-[#72D4FF] opacity-[0.03] blur-[150px] rounded-full"></div>
      </div>

      <div className="relative z-10 w-full px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20 relative z-10"
        >
          <p className="text-[#00C2FF] text-sm tracking-wider uppercase mb-4 font-['Montserrat',sans-serif] font-semibold">
            How It Works
          </p>
          <h2 className="text-[#FFFFFF] text-5xl tracking-tight mb-3 font-['Montserrat',sans-serif] font-bold">
            Live <span className="inline-block">Workflow</span> Timeline
          </h2>
          <p className="text-[#C5D0DA] text-lg max-w-2xl mx-auto font-['Montserrat',sans-serif] font-medium">
            See how Infinall transforms your ideas into reality in real-time
          </p>
        </motion.div>

        <div className="relative max-w-7xl mx-auto h-[700px] flex items-center justify-center">
          <div className="relative w-full h-[650px]">
            <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
              <defs>
                <filter id="strongGlow">
                  <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
                
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              <g>
                <line x1="25%" y1="17%" x2="25%" y2="38%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
                <line x1="25%" y1="38%" x2="47%" y2="38%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
                <line x1="47%" y1="38%" x2="47%" y2="43%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
              </g>

              <g>
                <line x1="52.5%" y1="17%" x2="52.5%" y2="43%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
              </g>

              <g>
                <line x1="80%" y1="17%" x2="80%" y2="38%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
                <line x1="80%" y1="38%" x2="58%" y2="38%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
                <line x1="58%" y1="38%" x2="58%" y2="43%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
              </g>

              <g>
                <line x1="80%" y1="83%" x2="80%" y2="62%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
                <line x1="80%" y1="62%" x2="58%" y2="62%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
                <line x1="58%" y1="62%" x2="58%" y2="57%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
              </g>

              <g>
                <line x1="52.5%" y1="83%" x2="52.5%" y2="57%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
              </g>

              <g>
                <line x1="25%" y1="83%" x2="25%" y2="62%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
                <line x1="25%" y1="62%" x2="47%" y2="62%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
                <line x1="47%" y1="62%" x2="47%" y2="57%" stroke="#00C2FF" strokeWidth="2" opacity="0.6" />
              </g>
            </svg>

            {workflowSteps.map((step, index) => (
              <div
                key={step.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ 
                  top: step.position.top, 
                  left: step.position.left, 
                  width: step.size.width,
                  height: step.size.height,
                  zIndex: 2 
                }}
              >
                <div
                  className={`
                    w-full h-full flex items-center justify-center
                    relative bg-white/[0.03] backdrop-blur-xl rounded-3xl
                    border-2 transition-all duration-700
                    ${activeStep === index 
                      ? 'border-[#FFFFFF]/80 shadow-[0_0_40px_rgba(255,255,255,0.4),0_0_80px_rgba(0,194,255,0.6),inset_0_0_25px_rgba(255,255,255,0.1)] scale-105' 
                      : 'border-[#00C2FF]/30 hover:border-[#00C2FF]/50 hover:shadow-[0_0_25px_rgba(0,194,255,0.3)]'
                    }
                  `}
                >
                  <p className={`text-center px-6 transition-all duration-500 font-extrabold ${
                    activeStep === index ? 'text-[#FFFFFF] text-3xl drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'text-[#C5D0DA] text-2xl'
                  }`}>
                    {step.title}
                  </p>
                </div>
              </div>
            ))}

            <div className="absolute" style={{ top: '50%', left: '52.5%', transform: 'translate(-50%, -50%)', zIndex: 3 }}>
              <div className="absolute inset-0 -m-24">
                <div className="absolute inset-0 bg-[#00C2FF] opacity-25 blur-[120px] rounded-full animate-pulse"></div>
              </div>
              <div className="absolute inset-0 -m-16">
                <div className="absolute inset-0 bg-[#FFFFFF] opacity-15 blur-[90px] rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              </div>
              
              <div className="relative w-52 h-52 rounded-full bg-gradient-to-br from-[#0A0F14] via-[#142025] to-[#0A0F14] border-[3px] border-[#00C2FF]/70 shadow-[0_0_70px_rgba(0,194,255,0.8),0_0_100px_rgba(255,255,255,0.3),inset_0_0_50px_rgba(0,194,255,0.2)] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00C2FF]/25 via-transparent to-[#72D4FF]/20"></div>
                
                <div className="relative z-10 flex flex-col items-center gap-2">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#00C2FF] to-[#72D4FF] rounded-2xl flex items-center justify-center drop-shadow-[0_0_30px_rgba(0,194,255,0.9)]">
                    <Sparkles className="w-12 h-12 text-white" />
                  </div>
                  <p className="text-[#FFFFFF] text-xl tracking-wider drop-shadow-[0_0_15px_rgba(255,255,255,0.6)]">infinall</p>
                </div>
                
                <div className="absolute inset-3 border-[2.5px] border-transparent border-t-[#FFFFFF]/80 border-b-[#00C2FF]/70 rounded-full animate-spin shadow-[0_0_20px_rgba(255,255,255,0.5)]" style={{ animationDuration: '4s' }}></div>
                <div className="absolute inset-6 border-2 border-transparent border-l-[#00C2FF]/60 border-r-[#72D4FF]/60 rounded-full animate-spin" style={{ animationDuration: '6s', animationDirection: 'reverse' }}></div>
                <div className="absolute inset-0 border-[3px] border-[#00C2FF]/50 rounded-full animate-pulse shadow-[0_0_25px_rgba(0,194,255,0.6)]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}