import { Sparkles } from 'lucide-react';

interface NavigationProps {
  onNavigateToPricing?: () => void;
  onNavigateToAIAgents?: () => void;
  onNavigateToEnterprise?: () => void;
  onNavigateToCommunity?: () => void;
  onNavigateToLogin?: () => void;
  onNavigateToSignup?: () => void;
  onLogoClick?: () => void;
}

export function Navigation({ onNavigateToPricing, onNavigateToAIAgents, onNavigateToEnterprise, onNavigateToCommunity, onNavigateToLogin, onNavigateToSignup, onLogoClick }: NavigationProps) {
  return (
    <>
      <nav className="absolute top-0 left-0 right-0 z-50">
        <div className="w-full px-8 pt-6 pb-3">
          <div className="flex items-center justify-between">
            <button 
              onClick={onLogoClick}
              className="hover:opacity-80 transition-opacity duration-300 cursor-pointer"
              aria-label="Go to home page"
            >
              <div className="flex items-center gap-3">
                <img 
                  src="/a8ebb5d0-c7bb-4ad8-8664-ad82ec6d1aa0.png"
                  alt="Infinall Logo"
                  className="w-10 h-10 object-contain"
                />

              </div>
            </button>

            <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1">
              <button 
                onClick={onNavigateToCommunity}
                className="text-[#C5D0DA] hover:text-[#FFFFFF] hover:bg-white/5 transition-all px-5 py-2 rounded-full"
              >
                Community
              </button>
              <button 
                onClick={onNavigateToPricing}
                className="text-[#C5D0DA] hover:text-[#FFFFFF] hover:bg-white/5 transition-all px-5 py-2 rounded-full"
              >
                Pricing
              </button>
              <button 
                onClick={onNavigateToAIAgents}
                className="text-[#C5D0DA] hover:text-[#FFFFFF] hover:bg-white/5 transition-all px-5 py-2 rounded-full"
              >
                AI Agents
              </button>
              <button 
                onClick={onNavigateToEnterprise}
                className="text-[#C5D0DA] hover:text-[#FFFFFF] hover:bg-white/5 transition-all px-5 py-2 rounded-full"
              >
                Enterprise
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button 
                onClick={onNavigateToLogin}
                className="text-[#C5D0DA] hover:text-[#FFFFFF] hover:bg-white/5 transition-all px-5 py-2 rounded-full"
              >
                Login
              </button>
              <button 
                onClick={onNavigateToSignup}
                className="bg-gradient-to-r from-[#007DBE] to-[#00C2FF] hover:from-[#00C2FF] hover:to-[#72D4FF] text-white px-5 py-2 rounded-full transition-all shadow-lg shadow-[#00C2FF]/20 hover:shadow-[#00C2FF]/40"
              >
                Signup
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}