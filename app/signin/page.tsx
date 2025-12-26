'use client';

import { SignupModal } from '../components/SignupModal';

export default function SignupPage() {
  return (
    <SignupModal
      isOpen={true}
      onClose={() => window.history.back()}
      onSwitchToLogin={() => window.location.href = '/signup'}
    />
  );
}