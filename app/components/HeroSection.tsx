import { Share2, Send, Sparkles, Plus, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';


interface HeroSectionProps {
  selectedPrompt: string;
  onPromptChange: (prompt: string) => void;
  onSendPrompt: () => void;
}

export function HeroSection({ selectedPrompt, onPromptChange, onSendPrompt }: HeroSectionProps) {
  const [currentWord, setCurrentWord] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const words = ['building', 'researching', 'deploying'];
  
  useEffect(() => {
    const word = words[currentIndex];
    
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        // Typing
        if (currentWord.length < word.length) {
          setCurrentWord(word.slice(0, currentWord.length + 1));
        } else {
          // Wait before deleting
          setTimeout(() => setIsDeleting(true), 1500);
        }
      } else {
        // Deleting
        if (currentWord.length > 0) {
          setCurrentWord(currentWord.slice(0, -1));
        } else {
          // Move to next word
          setIsDeleting(false);
          setCurrentIndex((prev) => (prev + 1) % words.length);
        }
      }
    }, isDeleting ? 50 : 100);
    
    return () => clearTimeout(timeout);
  }, [currentWord, currentIndex, isDeleting]);

  return (
    <section className="relative h-screen bg-transparent overflow-hidden flex items-center justify-center pt-56">
      {/* Badge - Below Navbar, Centered */}
      <div className="absolute top-36 left-1/2 -translate-x-1/2 z-40">
        <div className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] rounded-full px-5 py-2 shadow-2xl">
          <p className="text-[#00C2FF] tracking-widest font-['Montserrat',sans-serif] font-semibold" style={{ fontSize: '11px' }}>
            THE WORLDS FIRST END-TO-END EXECUTION ECOSYSTEM
          </p>
        </div>
      </div>

      {/* Background Effects - Minimal */}
      <div className="absolute inset-0">
        {/* Subtle Gradient */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-[#00C2FF] opacity-[0.03] blur-[180px] rounded-full"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6">
        {/* Hero Text */}
        <div className="text-center mb-32">
          <h1 className="text-[#FFFFFF] text-8xl tracking-tight mb-6 font-['Montserrat',sans-serif] font-bold">
            You Imagine. It's Done.
          </h1>
          
          <p className="text-[#C5D0DA] text-2xl max-w-3xl mx-auto leading-relaxed font-['Montserrat',sans-serif] font-medium">
            Autonomous AI Execution Engine for <span className="text-[#00C2FF]">{currentWord}</span>
            <span className="text-[#00C2FF] animate-pulse">|</span>.
          </p>
        </div>

        {/* Signature Universal Input Section */}
        <div className="relative flex items-center justify-center mb-20">
          <div className="relative w-full max-w-3xl">
            {/* Main Input Container - Minimalist Classic Design */}
            <div className={`relative transition-all duration-500 ${
              isFocused ? 'scale-[1.02]' : 'scale-100'
            }`}>
              {/* Always-On Glowing Border Effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#00C2FF] via-[#72D4FF] to-[#00C2FF] opacity-20 blur-xl"></div>
              
              {/* Enhanced Glow on Focus */}
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r from-[#00C2FF] via-[#72D4FF] to-[#00C2FF] blur-xl transition-all duration-500 ${
                isFocused ? 'opacity-40' : 'opacity-0'
              }`}></div>
              
              {/* Input Container */}
              <div className={`relative bg-[#1A1F26]/90 backdrop-blur-xl rounded-2xl border transition-all duration-500 shadow-lg shadow-[#00C2FF]/20 ${
                isFocused ? 'border-[#00C2FF]/60' : 'border-[#00C2FF]/30'
              }`}>
                {/* Top Input Area */}
                <div className="px-6 pt-4 pb-3">
                  <input
                    type="text"
                    placeholder="Ask Infinall to build..."
                    value={selectedPrompt}
                    onChange={(e) => onPromptChange(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    className="w-full bg-transparent text-[#FFFFFF] placeholder-white/40 outline-none text-lg"
                  />
                </div>

                {/* Divider */}
                <div className="h-px bg-white/[0.08] mx-6"></div>

                {/* Bottom Action Bar */}
                <div className="flex items-center justify-between px-6 py-3">
                  {/* Left Side - Plus Icon and Agent Selector */}
                  <div className="flex items-center gap-3">
                    {/* Plus Icon */}
                    <button
                      className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white/60 hover:text-[#00C2FF] hover:bg-[#00C2FF]/10 transition-all duration-300"
                      title="Add"
                    >
                      <Plus className="w-5 h-5" />
                    </button>

                    {/* Agent Selector */}
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/[0.05] transition-all duration-300 group">
                      {/* Network Icon */}
                      <div className="flex items-center gap-0.5">
                        <div className="w-1 h-1 rounded-full bg-[#00C2FF]"></div>
                        <div className="w-1 h-1 rounded-full bg-[#00C2FF]"></div>
                        <div className="w-1 h-1 rounded-full bg-[#00C2FF]"></div>
                      </div>
                      <span className="text-[#FFFFFF] text-sm">Infinall Agent</span>
                      <ChevronDown className="w-4 h-4 text-white/60 group-hover:text-white/80 transition-colors" />
                    </button>
                  </div>

                  {/* Right Side - BETA Badge and Send Button */}
                  <div className="flex items-center gap-3">
                    {/* BETA Badge */}
                    <div className="bg-gradient-to-r from-[#00C2FF]/10 to-[#72D4FF]/10 backdrop-blur-xl border border-[#00C2FF]/30 rounded-full px-3 py-1 shadow-lg shadow-[#00C2FF]/20">
                      <p className="text-[#00C2FF] font-['Montserrat',sans-serif] font-bold tracking-wider text-[10px]">
                        BETA
                      </p>
                    </div>

                    {/* Send Button */}
                    <button
                      onClick={onSendPrompt}
                      disabled={!selectedPrompt.trim()}
                      className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-white/60 hover:text-[#00C2FF] hover:bg-[#00C2FF]/10 transition-all duration-300 border border-white/[0.08] disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Send"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Thin Line with Infinall Logo - Below Input */}
        <div className="relative w-full max-w-5xl mx-auto mt-12 flex items-center justify-center gap-8">
          {/* Left Line */}
          <div className="flex-1 h-[3px] bg-gradient-to-r from-transparent via-[#00C2FF] to-[#00C2FF] shadow-[0_0_20px_rgba(0,194,255,0.8)]"></div>
          
          {/* Infinall Logo */}
          <div className="relative flex-shrink-0">
            {/* Glow Effect */}
            <div className="absolute inset-0 blur-2xl opacity-50">
  
            </div>
            {/* Logo */}
            <img 
              src="/ccac8d25-b747-4ff0-903b-ec3259053185.png"
              alt="Infinall Logo"
              className="w-48 h-48 object-contain drop-shadow-[0_0_25px_rgba(0,194,255,0.9)]"
            />
          </div>
          
          {/* Right Line */}
          <div className="flex-1 h-[3px] bg-gradient-to-l from-transparent via-[#00C2FF] to-[#00C2FF] shadow-[0_0_20px_rgba(0,194,255,0.8)]"></div>
        </div>
      </div>
    </section>
  );
}