'use client';

import { useState } from 'react';
import { HeroSection } from '../components/HeroSection';

export default function HeroPage() {
  const [selectedPrompt, setSelectedPrompt] = useState('');

  const handleSendPrompt = () => {
    console.log('Sending prompt:', selectedPrompt);
  };

  return (
    <div className="min-h-screen bg-black">
      <HeroSection
        selectedPrompt={selectedPrompt}
        onPromptChange={setSelectedPrompt}
        onSendPrompt={handleSendPrompt}
      />
    </div>
  );
}