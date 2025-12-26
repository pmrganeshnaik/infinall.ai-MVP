import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { OTPModal } from './OTPModal';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBackToLogin: () => void;
}

export function ForgotPasswordModal({ isOpen, onClose, onBackToLogin }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showOTPModal, setShowOTPModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      // Generate OTP and send via Brevo
      const response = await fetch('/api/send-reset-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      if (!response.ok) throw new Error('Failed to send reset email');

      setMessage('Password reset code sent! Check your inbox.');
      setTimeout(() => setShowOTPModal(true), 1500);
    } catch (error: any) {
      setError(error.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop with Starfield */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
          >
            {/* Starfield Stars */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-[5%] left-[10%] w-1 h-1 bg-white rounded-full opacity-60 animate-pulse"></div>
              <div className="absolute top-[15%] left-[80%] w-1 h-1 bg-white rounded-full opacity-40"></div>
              <div className="absolute top-[25%] left-[20%] w-0.5 h-0.5 bg-white rounded-full opacity-50 animate-pulse"></div>
              <div className="absolute top-[35%] left-[70%] w-1 h-1 bg-white rounded-full opacity-70"></div>
              <div className="absolute top-[45%] left-[15%] w-0.5 h-0.5 bg-white rounded-full opacity-60"></div>
              <div className="absolute top-[55%] left-[85%] w-1 h-1 bg-white rounded-full opacity-50 animate-pulse"></div>
              <div className="absolute top-[65%] left-[30%] w-0.5 h-0.5 bg-white rounded-full opacity-40"></div>
              <div className="absolute top-[75%] left-[60%] w-1 h-1 bg-white rounded-full opacity-60"></div>
              <div className="absolute top-[85%] left-[40%] w-0.5 h-0.5 bg-white rounded-full opacity-50"></div>
              <div className="absolute top-[12%] left-[50%] w-1 h-1 bg-white rounded-full opacity-45 animate-pulse"></div>
            </div>
          </motion.div>

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-[101] p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-md relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Form Card */}
              <div className="relative bg-black/40 backdrop-blur-xl border border-[#00C2FF]/30 rounded-3xl p-8 md:p-10 shadow-2xl overflow-hidden">
                {/* Starfield effect */}
                <div className="absolute inset-0 pointer-events-none z-0">
                  <div className="absolute top-[10%] left-[5%] w-1 h-1 bg-white rounded-full opacity-60"></div>
                  <div className="absolute top-[25%] left-[85%] w-1 h-1 bg-white rounded-full opacity-40"></div>
                  <div className="absolute top-[45%] left-[12%] w-0.5 h-0.5 bg-white rounded-full opacity-50"></div>
                  <div className="absolute top-[65%] left-[75%] w-1 h-1 bg-white rounded-full opacity-70"></div>
                  <div className="absolute top-[35%] left-[55%] w-0.5 h-0.5 bg-white rounded-full opacity-60"></div>
                  <div className="absolute top-[80%] left-[25%] w-1 h-1 bg-white rounded-full opacity-50"></div>
                </div>

                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors z-10"
                >
                  <X className="w-6 h-6" />
                </button>

                {/* Back Button */}
                <button
                  onClick={onBackToLogin}
                  className="absolute top-6 left-6 text-gray-400 hover:text-[#00C2FF] transition-colors z-10"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>

                {/* Header */}
                <div className="text-center mb-8 relative z-10">
                  <h1 className="text-4xl text-white mb-3" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Reset Password
                  </h1>
                  <p className="text-gray-300">
                    Enter your email to receive a password reset link
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                  {/* Success Message */}
                  {message && (
                    <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl text-sm">
                      {message}
                    </div>
                  )}

                  {/* Error Message */}
                  {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm">
                      {error}
                    </div>
                  )}

                  {/* Email Field */}
                  <div>
                    <label className="block text-white mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00C2FF]" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        className="w-full pl-12 pr-4 py-4 bg-black/40 border border-[#00C2FF]/30 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:border-[#00C2FF] focus:ring-2 focus:ring-[#00C2FF]/20 focus:bg-black/60 transition-all backdrop-blur-sm"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-[#007DBE] to-[#00C2FF] hover:from-[#00C2FF] hover:to-[#72D4FF] text-white py-4 rounded-xl transition-all shadow-lg shadow-[#00C2FF]/30 hover:shadow-[#00C2FF]/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Sending...' : 'Send Reset Link'}
                  </motion.button>
                </form>

                {/* Back to Login Link */}
                <div className="mt-8 text-center relative z-10">
                  <p className="text-gray-300">
                    Remember your password?{' '}
                    <button
                      onClick={onBackToLogin}
                      className="text-[#00C2FF] hover:text-[#72D4FF] transition-colors"
                    >
                      Back to login
                    </button>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* OTP Modal */}
          <OTPModal
            isOpen={showOTPModal}
            onClose={() => setShowOTPModal(false)}
            email={email}
            type="reset"
            onSuccess={() => {
              setShowOTPModal(false);
              onClose();
            }}
          />
        </>
      )}
    </AnimatePresence>
  );
}