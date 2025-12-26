import { Navigation } from '../components/Navigation';
import { FooterSection } from '../components/FooterSection';
import { Starfield } from '../components/Starfield';

interface CommunityPageProps {
  onBackToHome: () => void;
  onNavigateToPricing: () => void;
  onNavigateToAIAgents: () => void;
  onNavigateToEnterprise: () => void;
  onNavigateToCommunity: () => void;
  onNavigateToLogin: () => void;
  onNavigateToSignup: () => void;
}

export function CommunityPage({
  onBackToHome,
  onNavigateToPricing,
  onNavigateToAIAgents,
  onNavigateToEnterprise,
  onNavigateToCommunity,
  onNavigateToLogin,
  onNavigateToSignup
}: CommunityPageProps) {
  const handleJoinCommunity = () => {
    window.open('https://discord.gg/JEVmMQuy', '_blank');
  };

  return (
    <>
      <Starfield />
      <div className="min-h-screen bg-transparent relative z-10">
        <Navigation 
          onNavigateToPricing={onNavigateToPricing}
          onNavigateToAIAgents={onNavigateToAIAgents}
          onNavigateToEnterprise={onNavigateToEnterprise}
          onNavigateToCommunity={onNavigateToCommunity}
          onNavigateToLogin={onNavigateToLogin}
          onNavigateToSignup={onNavigateToSignup}
          onLogoClick={onBackToHome}
        />

        <section className="min-h-screen flex items-center justify-center px-8">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[800px] h-[800px] bg-[#00C2FF] opacity-[0.05] blur-[200px] rounded-full"></div>
          </div>

          <div className="relative z-10 max-w-5xl mx-auto text-center">
            <div className="inline-block mb-8">
              <div className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.08] rounded-full px-6 py-2.5 shadow-2xl">
                <p className="text-[#00C2FF] tracking-widest font-['Montserrat',sans-serif] font-semibold" style={{ fontSize: '11px' }}>
                  JOIN THE INFINALL COMMUNITY
                </p>
              </div>
            </div>

            <h1 className="text-white mb-6 font-['Montserrat',sans-serif] font-bold" style={{ fontSize: '72px', lineHeight: '1.1' }}>
              Welcome to the <br />
              <span className="bg-gradient-to-r from-[#00C2FF] to-[#72D4FF] bg-clip-text text-transparent">
                Infinall Community
              </span>
            </h1>

            <p className="text-[#C5D0DA] text-xl mb-12 max-w-3xl mx-auto leading-relaxed">
              Connect with developers, creators, and AI enthusiasts building the future.
            </p>

            <button 
              onClick={handleJoinCommunity}
              className="group relative bg-gradient-to-r from-[#007DBE] to-[#00C2FF] hover:from-[#00C2FF] hover:to-[#72D4FF] text-white px-12 py-5 rounded-full transition-all duration-300 shadow-2xl shadow-[#00C2FF]/30 hover:shadow-[#00C2FF]/50 hover:scale-105 font-['Montserrat',sans-serif] font-semibold text-lg"
            >
              Join Community
              <div className="absolute inset-0 rounded-full bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </section>

        <FooterSection />
      </div>
    </>
  );
}