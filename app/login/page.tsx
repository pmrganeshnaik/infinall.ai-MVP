'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Key, User, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';

const LoadingSpinner = () => (<Loader2 className="animate-spin mr-2 w-5 h-5" />);
const ErrorIcon = () => (<AlertTriangle className="text-red-500 w-6 h-6" />);
const SuccessIcon = () => (<CheckCircle className="text-green-500 w-6 h-6" />);

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <AuthForm />
    </div>
  );
}

const AuthForm: React.FC = () => {
  // Access the authentication functions from the global context
  const { signIn, signUp } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const resetMessage = () => setMessage(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessage();
    setLoading(true);

    if (isLogin) {
      // Handle Sign In
      const result = await signIn({ email, password });
      
      if (result.error) {
        setMessage({ type: 'error', text: result.error.message });
      } else {
        // Successful login will automatically redirect via app/login/page.tsx useEffect
        setMessage({ type: 'success', text: 'Login successful!' });
      }

    } else {
      // Handle Sign Up
      const signUpResult = await signUp({ email, password });
      
      if (signUpResult.error) {
        setMessage({ type: 'error', text: signUpResult.error.message });
      } else if (signUpResult.confirmationRequired) {
        // Supabase default: requires email verification
        setMessage({ 
            type: 'success', 
            text: 'Sign up successful! Please check your email for a confirmation link.' 
        });
      } else {
        // Successful sign-up (if email confirmation is disabled) will auto-redirect
        setMessage({ type: 'success', text: 'Sign up successful! Welcome!' });
      }
    }

    setLoading(false);
  };

  const title = isLogin ? 'Sign In' : 'Create Account';
  const buttonText = isLogin ? 'Log In' : 'Sign Up';

  return (
    <div className="p-8 w-full max-w-md bg-white rounded-xl shadow-2xl space-y-6">
      <h2 className="text-3xl font-extrabold text-gray-900 text-center font-inter">{title}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Email Input */}
        <div>
          <label htmlFor="email" className="sr-only">Email address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => { setEmail(e.target.value); resetMessage(); }}
              className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm transition duration-150"
              placeholder="Email address"
            />
          </div>
        </div>

        {/* Password Input */}
        <div>
          <label htmlFor="password" className="sr-only">Password</label>
          <div className="relative">
            <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(e) => { setPassword(e.target.value); resetMessage(); }}
              className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm transition duration-150"
              placeholder="Password"
            />
          </div>
        </div>
        
        {/* Message Box */}
        {message && (
          <div className={`flex items-start p-3 rounded-lg text-sm ${
            message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            <div className="pt-0.5 mr-2">
                {message.type === 'error' ? <ErrorIcon /> : <SuccessIcon />}
            </div>
            <span className="flex-1">{message.text}</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 disabled:opacity-50"
        >
          {loading ? <LoadingSpinner /> : buttonText}
        </button>
      </form>

      {/* Toggle Link */}
      <div className="text-center">
        <button
          onClick={() => { setIsLogin(!isLogin); resetMessage(); }}
          className="text-sm text-indigo-600 hover:text-indigo-500 font-medium transition duration-150"
        >
          {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
        </button>
      </div>
    </div>
  );
};