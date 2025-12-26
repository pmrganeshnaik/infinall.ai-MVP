'use client';

import { useState } from 'react';
import { HeroSection } from '../components/HeroSection';
import { FooterSection } from '../components/FooterSection';

export default function UIPage() {
  const [selectedPrompt, setSelectedPrompt] = useState('');

  return (
    <div className="min-h-screen bg-black">
      <HeroSection
        selectedPrompt={selectedPrompt}
        onPromptChange={setSelectedPrompt}
        onSendPrompt={() => console.log('Sending:', selectedPrompt)}
      />
      <FooterSection darkMode={true} />
    </div>
  );
}