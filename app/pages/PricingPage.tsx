import { motion, AnimatePresence } from 'motion/react';
import { Check, X, ChevronDown, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Navigation } from '../components/Navigation';
import { FooterSection } from '../components/FooterSection';

interface PricingPageProps {
  onBackToHome: () => void;
  onNavigateToPricing: () => void;
  onNavigateToAIAgents: () => void;
  onNavigateToEnterprise?: () => void;
}

export function PricingPage({ onBackToHome, onNavigateToPricing, onNavigateToAIAgents, onNavigateToEnterprise }: PricingPageProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };
  const plans = [
    {
      name: 'Starter',
      price: '$20',
      period: '/month',
      description: 'Perfect for individuals and small projects',
      features: [
        '100 AI generations per month',
        'Basic templates',
        'Community support',
        'Export to code',
        'Standard processing speed'
      ],
      notIncluded: [
        'Priority support',
        'Custom AI training',
        'Team collaboration'
      ],
      popular: false
    },
    {
      name: 'Professional',
      price: '$50',
      period: '/month',
      description: 'Best for growing teams and businesses',
      features: [
        'Unlimited AI generations',
        'Premium templates',
        'Priority support',
        'Export to code',
        'Fast processing speed',
        'Team collaboration (5 seats)',
        'Custom branding',
        'Advanced analytics'
      ],
      notIncluded: [
        'Custom AI training',
        'Dedicated account manager'
      ],
      popular: true,
      isGold: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For large organizations with custom needs',
      features: [
        'Unlimited everything',
        'Custom AI training',
        'Dedicated account manager',
        'Priority support 24/7',
        'Export to code',
        'Ultra-fast processing',
        'Unlimited team seats',
        'Custom integrations',
        'SLA guarantees',
        'On-premise deployment'
      ],
      notIncluded: [],
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-[#0A0F14] relative overflow-hidden">
      {/* Navigation */}
      <Navigation onNavigateToPricing={onNavigateToPricing} onNavigateToAIAgents={onNavigateToAIAgents} onNavigateToEnterprise={onNavigateToEnterprise} onLogoClick={onBackToHome} onNavigateToLogin={undefined} onNavigateToSignup={undefined} />

      {/* Back to Home Button - Top Only */}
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

      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#00C2FF]/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#007DBE]/10 rounded-full blur-[120px]"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-48 pb-32">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-24"
        >
          <h1 className="text-[#FFFFFF] mb-6">
            Simple, Transparent Pricing
          </h1>
          <p className="text-[#C5D0DA] text-xl max-w-2xl mx-auto leading-relaxed">
            Choose the perfect plan for your needs. All plans include access to our powerful AI generation tools.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start mb-32">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`relative group ${
                plan.popular ? 'md:-mt-8' : ''
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20">
                  <div className="px-6 py-2 bg-gradient-to-r from-[#007DBE] to-[#00C2FF] rounded-full shadow-lg shadow-[#00C2FF]/30">
                    <span className="text-white text-sm">Most Popular</span>
                  </div>
                </div>
              )}

              {/* Card */}
              <div className={`relative bg-white/[0.02] backdrop-blur-xl rounded-3xl overflow-hidden transition-all duration-500 border ${
                plan.isGold
                  ? 'border-[#FFD700]/60 shadow-[0_0_40px_rgba(255,215,0,0.25)]' 
                  : plan.popular 
                  ? 'border-[#00C2FF]/50 shadow-[0_0_40px_rgba(0,194,255,0.2)]' 
                  : 'border-white/[0.08] hover:border-[#00C2FF]/30'
              } p-8 h-full flex flex-col`}>
                {/* Background Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${
                  plan.isGold
                    ? 'from-[#FFD700]/10 via-[#DAA520]/5 to-transparent opacity-100'
                    : plan.popular 
                    ? 'from-[#00C2FF]/10 via-[#007DBE]/5 to-transparent opacity-100' 
                    : 'from-[#00C2FF]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100'
                } transition-opacity duration-500`}></div>

                <div className="relative z-10">
                  {/* Plan Name */}
                  <h3 className="text-[#FFFFFF] mb-3">{plan.name}</h3>
                  <p className="text-[#C5D0DA] text-sm mb-8 leading-relaxed">{plan.description}</p>

                  {/* Price */}
                  <div className="mb-10">
                    <div className="flex items-baseline gap-1">
                      <span className="text-[#FFFFFF] text-5xl">{plan.price}</span>
                      {plan.period && <span className="text-[#C5D0DA] text-lg">{plan.period}</span>}
                    </div>
                  </div>

                  {/* CTA Button */}
                  <button className={`w-full py-4 px-6 rounded-xl transition-all duration-300 mb-10 ${
                    plan.isGold
                      ? 'bg-gradient-to-r from-[#DAA520] to-[#FFD700] text-white shadow-lg shadow-[#FFD700]/30 hover:shadow-[#FFD700]/50 hover:scale-[1.02]'
                      : plan.popular
                      ? 'bg-gradient-to-r from-[#007DBE] to-[#00C2FF] text-white shadow-lg shadow-[#00C2FF]/30 hover:shadow-[#00C2FF]/50 hover:scale-[1.02]'
                      : 'bg-white/[0.05] text-[#FFFFFF] hover:bg-white/[0.08] border border-white/[0.08]'
                  }`}>
                    {plan.name === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
                  </button>

                  {/* Features */}
                  <div className="space-y-5">
                    <p className="text-[#C5D0DA] text-sm uppercase tracking-wider mb-5">What's included</p>
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <div className={`flex-shrink-0 w-5 h-5 rounded-full ${
                          plan.isGold ? 'bg-[#FFD700]/20' : 'bg-[#00C2FF]/20'
                        } flex items-center justify-center mt-0.5`}>
                          <Check className={`w-3 h-3 ${plan.isGold ? 'text-[#FFD700]' : 'text-[#00C2FF]'}`} />
                        </div>
                        <span className="text-[#C5D0DA] text-sm">{feature}</span>
                      </div>
                    ))}
                    {plan.notIncluded.length > 0 && (
                      <>
                        <div className="pt-6">
                          <p className="text-[#C5D0DA]/60 text-sm uppercase tracking-wider mb-5">Not included</p>
                        </div>
                        {plan.notIncluded.map((feature, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-5 h-5 rounded-full bg-white/[0.05] flex items-center justify-center mt-0.5">
                              <X className="w-3 h-3 text-[#C5D0DA]/40" />
                            </div>
                            <span className="text-[#C5D0DA]/40 text-sm">{feature}</span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-20 max-w-4xl mx-auto"
        >
          <div className="text-center mb-16">
            <h2 className="text-[#FFFFFF] mb-6">Frequently Asked Questions</h2>
            <p className="text-[#C5D0DA] text-lg leading-relaxed">
              Everything you need to know about payments and billing
            </p>
          </div>

          {/* FAQ Items */}
          <div className="space-y-5">
            {[
              {
                question: "What payment methods do you accept?",
                answer: "We accept all major payment methods through Razorpay including Credit Cards (Visa, Mastercard, American Express), Debit Cards, UPI, Net Banking, and popular digital wallets. All payments are processed securely with industry-standard encryption."
              },
              {
                question: "How does billing work for subscriptions?",
                answer: "Your subscription is billed automatically at the start of each billing cycle (monthly or annually). You'll receive an invoice via email after each successful payment. You can view all your invoices and payment history in your account dashboard. Razorpay ensures automatic renewals so your service continues uninterrupted."
              },
              {
                question: "Can I upgrade or downgrade my plan anytime?",
                answer: "Yes! You can upgrade or downgrade your plan at any time from your account settings. When upgrading, you'll be charged a prorated amount for the remainder of your billing cycle. When downgrading, the change will take effect at the start of your next billing cycle, and you'll receive a credit for the unused portion."
              },
              {
                question: "What is your refund policy?",
                answer: "We offer a 14-day money-back guarantee for first-time subscribers. If you're not satisfied with Infinall, contact our support team within 14 days of your initial purchase for a full refund. Refunds are processed through Razorpay and typically take 5-7 business days to reflect in your account. Please note that refunds after the 14-day period are evaluated on a case-by-case basis."
              },
              {
                question: "Is my payment information secure?",
                answer: "Absolutely! We use Razorpay as our payment processor, which is PCI DSS Level 1 compliant - the highest level of payment security certification. Your payment information is encrypted and never stored on our servers. Razorpay handles all sensitive data with bank-level security, including 2-factor authentication and fraud detection systems."
              },
              {
                question: "How do I cancel my subscription?",
                answer: "You can cancel your subscription anytime from your account settings. Once canceled, you'll continue to have access to your plan features until the end of your current billing period. No further charges will be made after cancellation. If you have any issues, our support team is available 24/7 to assist you through the process."
              }
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.5 + (index * 0.05) }}
                className="relative bg-white/[0.02] backdrop-blur-xl rounded-2xl overflow-hidden border border-white/[0.08] hover:border-[#00C2FF]/30 transition-all duration-300"
              >
                {/* Question Button */}
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left group"
                >
                  <span className="text-[#FFFFFF] pr-8 group-hover:text-[#00C2FF] transition-colors duration-300">
                    {faq.question}
                  </span>
                  <motion.div
                    animate={{ rotate: openFaqIndex === index ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                    className="flex-shrink-0"
                  >
                    <ChevronDown className={`w-5 h-5 transition-colors duration-300 ${
                      openFaqIndex === index ? 'text-[#00C2FF]' : 'text-[#C5D0DA]'
                    }`} />
                  </motion.div>
                </button>

                {/* Answer */}
                <AnimatePresence>
                  {openFaqIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 pt-0">
                        <div className="border-t border-white/[0.08] pt-4">
                          <p className="text-[#C5D0DA] leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>

          {/* Contact Support */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="text-center mt-24"
          >
            <p className="text-[#C5D0DA] mb-8 text-lg">
              Still have questions? Our support team is here to help.
            </p>
            <button className="group relative px-8 py-4 bg-white/[0.02] backdrop-blur-xl rounded-full overflow-hidden hover:bg-white/[0.04] transition-all duration-500 border border-white/[0.08] hover:border-[#00C2FF]/50 hover:shadow-[0_0_30px_rgba(0,194,255,0.3)]">
              <div className="absolute inset-0 bg-gradient-to-r from-[#00C2FF]/10 via-[#007DBE]/5 to-[#00C2FF]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <span className="relative z-10 text-[#FFFFFF] group-hover:text-[#00C2FF] transition-colors duration-300">
                Contact Support
              </span>
            </button>
          </motion.div>
        </motion.div>
      </div>

      {/* Footer Section */}
      <FooterSection />
    </div>
  );
}