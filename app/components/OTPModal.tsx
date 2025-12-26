import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowLeft } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface OTPModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  email: string;
  type?: 'signup' | 'reset';
}

export function OTPModal({ isOpen, onClose, onSuccess, email, type = 'signup' }: OTPModalProps) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) return;

    setIsLoading(true);
    try {
      if (type === 'reset') {
        // Verify reset OTP
        const response = await fetch('/api/verify-reset-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp: otpCode })
        });
        
        if (!response.ok) throw new Error('Invalid code');
        
        // Redirect to reset password page with token
        window.location.href = `/reset-password?email=${encodeURIComponent(email)}&token=${otpCode}`;
      } else {
        // Verify signup OTP with custom API
        const response = await fetch('/api/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp: otpCode })
        });
        
        if (!response.ok) throw new Error('Invalid code');
        
        onSuccess();
      }
    } catch (error: any) {
      alert(error.message || 'Invalid OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = () => {
    setOtp(['', '', '', '', '', '']);
    // Simulate resending OTP
    alert('OTP resent to your email');
  };

  useEffect(() => {
    if (isOpen) {
      inputRefs.current[0]?.focus();
    }
  }, [isOpen]);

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
                </div>

                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors z-10"
                >
                  <X className="w-6 h-6" />
                </button>

                {/* Header */}
                <div className="text-center mb-8 relative z-10">
                  <h1 className="text-4xl text-white mb-3" style={{ fontFamily: 'Montserrat, sans-serif' }}>
                    Verify Email
                  </h1>
                  <p className="text-gray-300">
                    Enter the 6-digit code sent to
                  </p>
                  <p className="text-[#00C2FF] mt-1">{email}</p>
                </div>

                {/* OTP Input */}
                <div className="mb-8 relative z-10">
                  <div className="flex justify-center gap-3">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => inputRefs.current[index] = el}
                        type="text"
                        value={digit}
                        onChange={(e) => handleChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className="w-12 h-12 text-center text-xl bg-black/40 border border-[#00C2FF]/30 rounded-xl text-white focus:outline-none focus:border-[#00C2FF] focus:ring-2 focus:ring-[#00C2FF]/20 transition-all backdrop-blur-sm"
                        maxLength={1}
                      />
                    ))}
                  </div>
                </div>

                {/* Verify Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleVerify}
                  disabled={otp.join('').length !== 6 || isLoading}
                  className="w-full bg-gradient-to-r from-[#007DBE] to-[#00C2FF] hover:from-[#00C2FF] hover:to-[#72D4FF] text-white py-4 rounded-xl transition-all shadow-lg shadow-[#00C2FF]/30 hover:shadow-[#00C2FF]/50 disabled:opacity-50 disabled:cursor-not-allowed relative z-10"
                >
                  {isLoading ? 'Verifying...' : 'Verify'}
                </motion.button>

                {/* Resend Link */}
                <div className="mt-6 text-center relative z-10">
                  <p className="text-gray-300 text-sm">
                    Didn't receive the code?{' '}
                    <button
                      onClick={handleResend}
                      className="text-[#00C2FF] hover:text-[#72D4FF] transition-colors"
                    >
                      Resend
                    </button>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}