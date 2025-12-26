'use client';

import { FooterSection } from '../components/FooterSection';

export default function FooterPage() {
  return (
    <div className="min-h-screen bg-black">
      <FooterSection
        darkMode={true}
        onNavigateToPricing={() => console.log('Navigate to pricing')}
        onNavigateToEnterprise={() => console.log('Navigate to enterprise')}
        onNavigateToAIAgents={() => console.log('Navigate to AI agents')}
        onNavigateToCommunity={() => console.log('Navigate to community')}
      />
    </div>
  );
}