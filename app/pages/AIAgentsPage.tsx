import { motion } from 'motion/react';
import { ArrowLeft, Code, FileText, Zap, ArrowRight, ExternalLink } from 'lucide-react';
import { Navigation } from '../components/Navigation';
import { FooterSection } from '../components/FooterSection';
import { Sparkles } from 'lucide-react';

interface AIAgentsPageProps {
  onBackToHome: () => void;
  onNavigateToCodingAgent: () => void;
  onNavigateToContentAgent: () => void;
  onNavigateToPricing: () => void;
  onNavigateToAIAgents: () => void;
  onNavigateToEnterprise?: () => void;
}

export function AIAgentsPage({ onBackToHome, onNavigateToCodingAgent, onNavigateToContentAgent, onNavigateToPricing, onNavigateToAIAgents, onNavigateToEnterprise }: AIAgentsPageProps) {
  return (
    <div className="min-h-screen bg-[#0A0F14] relative overflow-hidden">
      <Navigation onNavigateToPricing={onNavigateToPricing} onNavigateToAIAgents={onNavigateToAIAgents} onNavigateToEnterprise={onNavigateToEnterprise} onLogoClick={onBackToHome} onNavigateToLogin={undefined} onNavigateToSignup={undefined} />

      <div className="relative z-10 pt-32 px-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          onClick={onBackToHome}
          className="group inline-flex items-center gap-2 px-6 py-3 bg-white/[0.02] backdrop-blur-xl rounded-full border border-white/[0.08] hover:border-[#00C2FF]/50 hover:bg-white/[0.04] transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,194,255,0.2)]"
        >
          <ArrowLeft className="w-5 h-5 text-[#00C2FF] group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="text-[#C5D0DA] group-hover:text-[#00C2FF] transition-colors duration-300">
            Back to Home
          </span>
        </motion.button>
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#00C2FF]/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#007DBE]/10 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#72D4FF]/5 rounded-full blur-[150px]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-48 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-center mb-20"
        >
          <h1 className="text-[#FFFFFF] text-6xl tracking-tight mb-6 font-['Montserrat',sans-serif] font-bold">
            AI Execution Agents
          </h1>
          <p className="text-[#C5D0DA] text-xl max-w-3xl mx-auto leading-relaxed font-['Montserrat',sans-serif] font-medium">
            Multi-agent orchestration system that executes complete workflows from a single command.<span className="text-[#00C2FF]"> You command, they execute.</span>
          </p>
          <h3 className="text-[#FFFFFF] text-3xl mt-2 max-w-3xl mx-auto font-['Montserrat',sans-serif] font-semibold">
            Infinall turns your thoughts into finished reality.
          </h3>
        </motion.div>

        <div className="flex items-center justify-center min-h-[600px]">
          <div className="relative w-full max-w-5xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <div className="relative group">
                <div className="absolute -inset-4 bg-gradient-to-r from-[#00C2FF] to-[#72D4FF] rounded-3xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>
                <div className="relative bg-gradient-to-br from-[#005B8F] to-[#007DBE] rounded-3xl p-8 border-2 border-[#00C2FF]/50 shadow-2xl shadow-[#00C2FF]/20">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#00C2FF] to-[#B7E9FF] rounded-2xl flex items-center justify-center shadow-lg shadow-[#00C2FF]/30">
                      <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-3xl text-[#FFFFFF]">Infinall</h2>
                    <p className="text-[#B7E9FF] text-center text-sm max-w-xs">
                      Central AI orchestrator
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="absolute left-0 top-1/2 -translate-y-1/2">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="absolute left-full top-1/2 -translate-y-1/2 w-64 h-0.5 bg-gradient-to-r from-[#00C2FF] to-transparent origin-left"
                style={{ transformOrigin: 'left' }}
              >
                <motion.div
                  initial={{ left: 0 }}
                  animate={{ left: '100%' }}
                  transition={{ 
                    duration: 2, 
                    delay: 1.2,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-[#00C2FF] rounded-full shadow-lg shadow-[#00C2FF]/50"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 1.5 }}
                className="absolute left-full top-1/2 -translate-y-1/2 translate-x-[255px]"
              >
                <ArrowRight className="w-5 h-5 text-[#00C2FF]" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 1 }}
                className="relative group w-80"
              >
                <div className="absolute -inset-3 bg-gradient-to-r from-[#007DBE] to-[#005B8F] rounded-2xl blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                <div className="relative bg-white/[0.02] backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00C2FF]/50 transition-all duration-300 shadow-xl">
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#007DBE] to-[#00C2FF] rounded-lg flex items-center justify-center shrink-0 shadow-md shadow-[#007DBE]/30">
                        <Code className="w-5 h-5 text-[#FFFFFF]" />
                      </div>
                      <h3 className="text-xl text-[#FFFFFF]">Coding Agent</h3>
                    </div>
                    <p className="text-[#C5D0DA] text-sm leading-relaxed mb-4">
                      Builds, deploys, and hosts live applications. From design to deployment in minutes.
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="px-3 py-1 bg-[#007DBE]/20 text-[#72D4FF] text-xs rounded-full border border-[#007DBE]/30">
                        Full-Stack Development
                      </span>
                      <span className="px-3 py-1 bg-[#007DBE]/20 text-[#72D4FF] text-xs rounded-full border border-[#007DBE]/30">
                        Auto-Deploy
                      </span>
                    </div>
                    <button
                      onClick={onNavigateToCodingAgent}
                      className="w-full mt-2 inline-flex items-center justify-center gap-2 text-[#00C2FF] hover:text-[#72D4FF] hover:bg-[#007DBE]/10 py-2 rounded-lg transition-all duration-300 group/btn"
                    >
                      <span className="text-sm">View More</span>
                      <ExternalLink className="w-4 h-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform duration-300" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="absolute right-full top-1/2 -translate-y-1/2 w-64 h-0.5 bg-gradient-to-l from-[#00C2FF] to-transparent origin-right"
                style={{ transformOrigin: 'right' }}
              >
                <motion.div
                  initial={{ right: 0 }}
                  animate={{ right: '100%' }}
                  transition={{ 
                    duration: 2, 
                    delay: 1.2,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-[#00C2FF] rounded-full shadow-lg shadow-[#00C2FF]/50"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 1.5 }}
                className="absolute right-full top-1/2 -translate-y-1/2 -translate-x-[255px]"
              >
                <ArrowRight className="w-5 h-5 text-[#00C2FF] rotate-180" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 1 }}
                className="relative group w-80"
              >
                <div className="absolute -inset-3 bg-gradient-to-r from-[#005B8F] to-[#007DBE] rounded-2xl blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                <div className="relative bg-white/[0.02] backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00C2FF]/50 transition-all duration-300 shadow-xl">
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#00C2FF] to-[#72D4FF] rounded-lg flex items-center justify-center shrink-0 shadow-md shadow-[#00C2FF]/30">
                        <FileText className="w-5 h-5 text-[#0A0F14]" />
                      </div>
                      <h3 className="text-xl text-[#FFFFFF]">Content Agent</h3>
                    </div>
                    <p className="text-[#C5D0DA] text-sm leading-relaxed mb-4">
                      Creates and publishes blogs, visuals, and complete marketing campaigns.
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="px-3 py-1 bg-[#00C2FF]/20 text-[#B7E9FF] text-xs rounded-full border border-[#00C2FF]/30">
                        AI Content Studio
                      </span>
                      <span className="px-3 py-1 bg-[#00C2FF]/20 text-[#B7E9FF] text-xs rounded-full border border-[#00C2FF]/30">
                        Auto-Publish
                      </span>
                    </div>
                    <button
                      onClick={onNavigateToContentAgent}
                      className="w-full mt-2 inline-flex items-center justify-center gap-2 text-[#00C2FF] hover:text-[#72D4FF] hover:bg-[#00C2FF]/10 py-2 rounded-lg transition-all duration-300 group/btn"
                    >
                      <span className="text-sm">View More</span>
                      <ExternalLink className="w-4 h-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform duration-300" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.8 }}
          className="mt-32 text-center max-w-4xl mx-auto"
        >
          <div className="bg-white/[0.02] backdrop-blur-xl rounded-3xl p-10 border border-white/[0.08]">
            <h3 className="text-2xl text-[#FFFFFF] mb-6">
              End-to-End AI Execution Ecosystem
            </h3>
            <p className="text-[#C5D0DA] leading-relaxed mb-6">
              Infinall's multi-agent orchestration system executes complete workflows across coding, content creation, and deployment. Simply describe what you want — the agents autonomously handle the entire execution from ideation to live deployment.
            </p>
            <div className="flex items-center justify-center gap-6 mt-8">
              <div className="text-center">
                <p className="text-[#B7E9FF]">Intent Detection</p>
              </div>
              <ArrowRight className="w-8 h-8 text-[#00C2FF] shrink-0" />
              <div className="text-center">
                <p className="text-[#B7E9FF]">Agent Execution</p>
              </div>
              <ArrowRight className="w-8 h-8 text-[#00C2FF] shrink-0" />
              <div className="text-center">
                <p className="text-[#B7E9FF]">Live Deployment</p>
              </div>
            </div>
            <p className="text-[#72D4FF] mt-8 text-lg">
              "Other AIs give you output. Infinall gives you outcomes."
            </p>
          </div>
        </motion.div>
      </div>

      <FooterSection />
    </div>
  );
}