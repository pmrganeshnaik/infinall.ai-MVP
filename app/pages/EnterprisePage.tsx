import { motion } from 'motion/react';
import { ArrowLeft, Building2, Users, Shield, Zap, HeadphonesIcon, Globe, Sparkles } from 'lucide-react';
import { Navigation } from '../components/Navigation';
import { FooterSection } from '../components/FooterSection';

interface EnterprisePageProps {
  onBackToHome: () => void;
  onNavigateToPricing: () => void;
  onNavigateToAIAgents: () => void;
  onNavigateToEnterprise: () => void;
  onNavigateToCommunity?: () => void;
}

export function EnterprisePage({ onBackToHome, onNavigateToPricing, onNavigateToAIAgents, onNavigateToEnterprise, onNavigateToCommunity }: EnterprisePageProps) {
  // Generate random stars for space animation
  const stars = Array.from({ length: 150 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 0.5,
    duration: Math.random() * 3 + 2,
    delay: Math.random() * 2
  }));

  const features = [
    {
      icon: <Building2 className="w-6 h-6" />,
      title: "Custom Solutions",
      description: "Tailored AI agents designed specifically for your organization's workflows and requirements"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Dedicated Support",
      description: "24/7 priority support with dedicated account management and technical assistance"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Enterprise Security",
      description: "SOC 2 Type II compliant with SSO, custom data retention, and advanced security controls"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Unlimited Scale",
      description: "No limits on usage, team members, or AI generations with guaranteed uptime SLA"
    },
    {
      icon: <HeadphonesIcon className="w-6 h-6" />,
      title: "Onboarding & Training",
      description: "Comprehensive onboarding program with training sessions for your entire team"
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Multi-Region Deployment",
      description: "Deploy across multiple regions with data residency options for compliance"
    }
  ];

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Navigation */}
      <Navigation onNavigateToPricing={onNavigateToPricing} onNavigateToAIAgents={onNavigateToAIAgents} onNavigateToEnterprise={onNavigateToEnterprise} onLogoClick={onBackToHome} onNavigateToLogin={undefined} onNavigateToSignup={undefined} />

      {/* Back to Home Button - Top Only */}
      <div className="relative z-10 pt-32 px-8">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          onClick={onBackToHome}
          className="group inline-flex items-center gap-2 px-6 py-3 bg-white/[0.05] backdrop-blur-xl rounded-full border border-white/[0.1] hover:border-[#00C2FF]/50 hover:bg-white/[0.08] transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,194,255,0.2)]"
        >
          <ArrowLeft className="w-5 h-5 text-[#00C2FF] group-hover:-translate-x-1 transition-transform duration-300" />
          <span className="text-white group-hover:text-[#00C2FF] transition-colors duration-300">
            Back to Home
          </span>
        </motion.button>
      </div>

      {/* Fixed Rotating Icon Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          animate={{ rotate: 360 }}
          transition={{
            duration: 60,
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <Sparkles className="w-[800px] h-[800px] opacity-10 text-[#00C2FF]" />
        </motion.div>
      </div>

      {/* Animated Starfield Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {stars.map((star) => (
          <motion.div
            key={star.id}
            className="absolute rounded-full bg-white"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
            }}
            animate={{
              opacity: [0.2, 1, 0.2],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: star.duration,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-48 pb-32">
        {/* Infinall Presented by OriMind - Big Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-32"
        >
          <div className="mb-16">
            <motion.h1 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-6xl md:text-7xl lg:text-8xl text-white mb-6 tracking-tight"
            >
              OriMind
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-3xl md:text-4xl lg:text-5xl text-white mb-4"
            >
              proudly presents
            </motion.p>
            <motion.h2 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-5xl md:text-6xl lg:text-7xl text-[#00C2FF]"
            >
              Infinall
            </motion.h2>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="max-w-3xl mx-auto"
          >
            <p className="text-xl text-white leading-relaxed mb-8">
              Transforming enterprises with AI-powered execution ecosystems. 
              From concept to completion, we deliver intelligent solutions that scale with your business.
            </p>
          </motion.div>
        </motion.div>

        {/* Enterprise Features - Split Layout with Internal Scrolling */}
        <div 
          className="flex gap-12 mb-32 h-[600px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          onScroll={(e) => {
            const scrollableDiv = e.currentTarget.querySelector('[data-scrollable]') as HTMLDivElement;
            if (scrollableDiv) {
              scrollableDiv.scrollTop = e.currentTarget.scrollTop;
            }
          }}
        >
          {/* Left Side - Internal Scrolling Cards */}
          <div className="flex-1 space-y-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group bg-white/[0.05] backdrop-blur-xl rounded-2xl p-10 border border-white/[0.1] hover:border-[#00C2FF]/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,194,255,0.2)]"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-[#007DBE]/20 to-[#00C2FF]/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Sparkles className="w-10 h-10 text-[#00C2FF]" />
                </div>
                <h3 className="text-2xl text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-white text-lg leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Right Side - Fixed Title */}
          <div className="w-[400px] flex-shrink-0 sticky top-0 h-fit flex items-center">
            <h2 className="text-5xl text-white leading-tight">
              Enterprise-Grade Solutions
            </h2>
          </div>
        </div>

        {/* Contact Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
          className="mb-32"
        >
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl text-white mb-4">
                Get in Touch
              </h2>
              <p className="text-white text-lg">
                Ready to transform your enterprise? Contact our team to discuss your needs.
              </p>
            </div>

            <div className="bg-white/[0.05] backdrop-blur-xl rounded-3xl p-10 border border-white/[0.1]">
              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-white mb-2">First Name *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-5 py-4 bg-white/[0.05] backdrop-blur-xl border border-[#00C2FF]/30 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:border-[#00C2FF]/60 focus:shadow-[0_0_20px_rgba(0,194,255,0.2)] transition-all"
                      placeholder="John"
                    />
                  </div>
                  <div>
                    <label className="block text-white mb-2">Last Name *</label>
                    <input
                      type="text"
                      required
                      className="w-full px-5 py-4 bg-white/[0.05] backdrop-blur-xl border border-[#00C2FF]/30 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:border-[#00C2FF]/60 focus:shadow-[0_0_20px_rgba(0,194,255,0.2)] transition-all"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white mb-2">Work Email *</label>
                  <input
                    type="email"
                    required
                    className="w-full px-5 py-4 bg-white/[0.05] backdrop-blur-xl border border-[#00C2FF]/30 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:border-[#00C2FF]/60 focus:shadow-[0_0_20px_rgba(0,194,255,0.2)] transition-all"
                    placeholder="john@company.com"
                  />
                </div>

                <div>
                  <label className="block text-white mb-2">Company Name *</label>
                  <input
                    type="text"
                    required
                    className="w-full px-5 py-4 bg-white/[0.05] backdrop-blur-xl border border-[#00C2FF]/30 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:border-[#00C2FF]/60 focus:shadow-[0_0_20px_rgba(0,194,255,0.2)] transition-all"
                    placeholder="Company Inc."
                  />
                </div>

                <div>
                  <label className="block text-white mb-2">Company Size</label>
                  <select
                    className="w-full px-5 py-4 bg-white/[0.05] backdrop-blur-xl border border-[#00C2FF]/30 rounded-xl text-white focus:outline-none focus:border-[#00C2FF]/60 focus:shadow-[0_0_20px_rgba(0,194,255,0.2)] transition-all"
                  >
                    <option value="" className="bg-black">Select company size</option>
                    <option value="1-50" className="bg-black">1-50 employees</option>
                    <option value="51-200" className="bg-black">51-200 employees</option>
                    <option value="201-1000" className="bg-black">201-1000 employees</option>
                    <option value="1000+" className="bg-black">1000+ employees</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white mb-2">Phone Number</label>
                  <input
                    type="tel"
                    className="w-full px-5 py-4 bg-white/[0.05] backdrop-blur-xl border border-[#00C2FF]/30 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:border-[#00C2FF]/60 focus:shadow-[0_0_20px_rgba(0,194,255,0.2)] transition-all"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>

                <div>
                  <label className="block text-white mb-2">Message *</label>
                  <textarea
                    required
                    rows={5}
                    className="w-full px-5 py-4 bg-white/[0.05] backdrop-blur-xl border border-[#00C2FF]/30 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:border-[#00C2FF]/60 focus:shadow-[0_0_20px_rgba(0,194,255,0.2)] transition-all resize-none"
                    placeholder="Tell us about your requirements..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#007DBE] to-[#00C2FF] hover:from-[#00C2FF] hover:to-[#72D4FF] text-white px-8 py-5 rounded-xl transition-all shadow-lg shadow-[#00C2FF]/30 hover:shadow-[#00C2FF]/50 text-lg"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </motion.div>

        {/* Additional Contact Info */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="text-center"
        >
          <div className="bg-white/[0.05] backdrop-blur-xl rounded-3xl p-12 border border-white/[0.1]">
            <h3 className="text-2xl text-white mb-6">
              Prefer to reach out directly?
            </h3>
            <div className="flex flex-col md:flex-row justify-center gap-8 text-white">
              <div>
                <p className="text-[#00C2FF] mb-2">Email</p>
                <a href="mailto:enterprise@infinall.ai" className="hover:text-[#00C2FF] transition-colors">
                  enterprise@infinall.ai
                </a>
              </div>
              <div>
                <p className="text-[#00C2FF] mb-2">Phone</p>
                <a href="tel:+1-555-INFINALL" className="hover:text-[#00C2FF] transition-colors">
                  +1 (555) INFINALL
                </a>
              </div>
              <div>
                <p className="text-[#00C2FF] mb-2">Schedule</p>
                <a href="#schedule" className="hover:text-[#00C2FF] transition-colors">
                  Book a demo call
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <FooterSection 
        darkMode={true}
        onNavigateToPricing={onNavigateToPricing}
        onNavigateToEnterprise={onNavigateToEnterprise}
        onNavigateToAIAgents={onNavigateToAIAgents}
        onNavigateToCommunity={onNavigateToCommunity}
      />
    </div>
  );
}