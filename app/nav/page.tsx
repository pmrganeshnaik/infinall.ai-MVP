'use client';

import { Navigation } from '../components/Navigation';

export default function NavPage() {
  return (
    <div className="min-h-screen bg-black">
      <Navigation
        onLogoClick={() => console.log('Logo clicked')}
        onNavigateToPricing={() => console.log('Navigate to pricing')}
        onNavigateToAIAgents={() => console.log('Navigate to AI agents')}
        onNavigateToEnterprise={() => console.log('Navigate to enterprise')}
        onNavigateToCommunity={() => console.log('Navigate to community')}
        onNavigateToLogin={() => window.location.href = '/signup'}
        onNavigateToSignup={() => window.location.href = '/signin'}
      />
      <div className="pt-48 text-center">
        <h1 className="text-white text-4xl">Navigation Demo</h1>
        <p className="text-gray-400 mt-4">Test the navigation buttons above</p>
      </div>
    </div>
  );
}