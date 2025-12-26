'use client';

import { LoginModal } from '../components/LoginModal';

export default function LoginPage() {
  return (
    <LoginModal
      isOpen={true}
      onClose={() => window.history.back()}
      onSwitchToSignup={() => window.location.href = '/signup'}
      onLogin={(email) => console.log('Login:', email)}
    />
  );
}