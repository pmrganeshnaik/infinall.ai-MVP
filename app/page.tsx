'use client';

import { Navigation } from './components/Navigation';
import { HeroSection } from './components/HeroSection';
import { ShowcaseSection } from './components/ShowcaseSection';
import { ProjectsSection } from './components/ProjectsSection';
import { WorkflowSection } from './components/WorkflowSection';
import { FooterSection } from './components/FooterSection';
import { PricingPage } from './pages/PricingPage';
import { AIAgentsPage } from './pages/AIAgentsPage';
import { CodingAgentPage } from './pages/CodingAgentPage';
import { ContentAgentPage } from './pages/ContentAgentPage';
import { EnterprisePage } from './pages/EnterprisePage';
import { CommunityPage } from './pages/CommunityPage';
import { LoginModal } from './components/LoginModal';
import { SignupModal } from './components/SignupModal';
import { SplashScreen } from './components/SplashScreen';
import { Dashboard } from './components/Dashboard';
import { SaaSDashboard } from './components/SaaSDashboard';
import { Starfield } from './components/Starfield';
import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';

export default function App() {
  const [selectedPrompt, setSelectedPrompt] = useState('');
  const [pendingPrompt, setPendingPrompt] = useState('');
  const [currentPage, setCurrentPage] = useState<'home' | 'pricing' | 'ai-agents' | 'coding-agent' | 'content-agent' | 'enterprise' | 'community' | 'dashboard' | 'saas-dashboard'>(() => {
    if (typeof window !== 'undefined') {
      const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
      const path = window.location.pathname;
      if (isLoggedIn) return 'dashboard';
      if (path === '/pricing') return 'pricing';
      if (path === '/ai-agents') return 'ai-agents';
      if (path === '/enterprise') return 'enterprise';
      if (path === '/community') return 'community';
      if (path === '/saas-dashboard') return 'saas-dashboard';
    }
    return 'home';
  });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [showSplashScreen, setShowSplashScreen] = useState(false);
  const [username, setUsername] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('username') || '';
    }
    return '';
  });



  const handlePromptClick = (prompt: string) => {
    setSelectedPrompt(prompt);
    // Scroll to top to show the input
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateURL = (page: string) => {
    if (page === 'dashboard') {
      window.history.pushState({}, '', '/dashboard');
    } else {
      const url = page === 'home' ? '/' : `/${page}`;
      window.history.pushState({}, '', url);
    }
  };

  // Check login status on mount and handle routing
  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const savedUsername = localStorage.getItem('username');
    
    if (isLoggedIn && savedUsername) {
      setCurrentPage('dashboard');
      setUsername(savedUsername);
      updateURL('dashboard');
    }
    
    const handlePopState = () => {
      const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
      
      if (isLoggedIn) {
        setCurrentPage('dashboard');
        updateURL('dashboard');
      } else {
        const path = window.location.pathname;
        if (path === '/pricing') setCurrentPage('pricing');
        else if (path === '/ai-agents') setCurrentPage('ai-agents');
        else if (path === '/enterprise') setCurrentPage('enterprise');
        else if (path === '/community') setCurrentPage('community');
        else if (path === '/saas-dashboard') setCurrentPage('saas-dashboard');
        else setCurrentPage('home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigateToPricing = () => {
    setCurrentPage('pricing');
    updateURL('pricing');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigateToAIAgents = () => {
    setCurrentPage('ai-agents');
    updateURL('ai-agents');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigateToCodingAgent = () => {
    setCurrentPage('coding-agent');
    updateURL('coding-agent');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigateToContentAgent = () => {
    setCurrentPage('content-agent');
    updateURL('content-agent');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigateToEnterprise = () => {
    setCurrentPage('enterprise');
    updateURL('enterprise');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigateToCommunity = () => {
    setCurrentPage('community');
    updateURL('community');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigateToLogin = () => {
    setShowLoginModal(true);
    setShowSignupModal(false);
  };

  const handleNavigateToSignup = () => {
    setShowSignupModal(true);
    setShowLoginModal(false);
  };

  const handleCloseModals = () => {
    setShowLoginModal(false);
    setShowSignupModal(false);
  };

  const handleLogin = (email: string) => {
    // Extract username from email (part before @)
    const userName = email.split('@')[0];
    setUsername(userName);
    localStorage.setItem('username', userName);
    localStorage.setItem('isLoggedIn', 'true');
    setShowLoginModal(false);
    setCurrentPage('dashboard');
    updateURL('dashboard');
  };

  const handleSendPrompt = () => {
    if (selectedPrompt.trim()) {
      if (selectedPrompt.toLowerCase().includes('saas') || selectedPrompt.toLowerCase().includes('dashboard') || selectedPrompt.toLowerCase().includes('analytics')) {
        setCurrentPage('saas-dashboard');
        updateURL('saas-dashboard');
      } else if (!username) {
        // User not logged in - save prompt and show login modal
        setPendingPrompt(selectedPrompt);
        setShowLoginModal(true);
      } else {
        // User logged in - go to dashboard
        setPendingPrompt(selectedPrompt);
        setCurrentPage('dashboard');
        updateURL('dashboard');
      }
    }
  };



  const handleLogout = () => {
    setUsername('');
    localStorage.removeItem('username');
    localStorage.removeItem('isLoggedIn');
    setCurrentPage('home');
    updateURL('home');
    setSelectedPrompt('');
    setPendingPrompt('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHome = () => {
    setCurrentPage('home');
    updateURL('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToAgents = () => {
    setCurrentPage('ai-agents');
    updateURL('ai-agents');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (currentPage === 'dashboard') {
    return <Dashboard username={username} onLogout={handleLogout} initialPrompt={pendingPrompt} />;
  }

  if (currentPage === 'saas-dashboard') {
    return <SaaSDashboard onBackToHome={handleBackToHome} />;
  }

  if (currentPage === 'pricing') {
    return (
      <>
        <PricingPage 
          onBackToHome={handleBackToHome} 
          onNavigateToPricing={handleNavigateToPricing}
          onNavigateToAIAgents={handleNavigateToAIAgents}
          onNavigateToEnterprise={handleNavigateToEnterprise}
        />
        <LoginModal 
          isOpen={showLoginModal}
          onClose={handleCloseModals}
          onSwitchToSignup={handleNavigateToSignup}
          onLogin={handleLogin}
        />
        <SignupModal 
          isOpen={showSignupModal}
          onClose={handleCloseModals}
          onSwitchToLogin={handleNavigateToLogin}
          onSignupSuccess={handleLogin}
        />
      </>
    );
  }

  if (currentPage === 'ai-agents') {
    return (
      <>
        <AIAgentsPage 
          onBackToHome={handleBackToHome} 
          onNavigateToCodingAgent={handleNavigateToCodingAgent}
          onNavigateToContentAgent={handleNavigateToContentAgent}
          onNavigateToPricing={handleNavigateToPricing}
          onNavigateToAIAgents={handleNavigateToAIAgents}
          onNavigateToEnterprise={handleNavigateToEnterprise}
        />
        <LoginModal 
          isOpen={showLoginModal}
          onClose={handleCloseModals}
          onSwitchToSignup={handleNavigateToSignup}
          onLogin={handleLogin}
        />
        <SignupModal 
          isOpen={showSignupModal}
          onClose={handleCloseModals}
          onSwitchToLogin={handleNavigateToLogin}
          onSignupSuccess={handleLogin}
        />
      </>
    );
  }

  if (currentPage === 'coding-agent') {
    return (
      <>
        <CodingAgentPage 
          onBackToHome={handleBackToHome} 
          onBackToAgents={handleBackToAgents}
          onNavigateToPricing={handleNavigateToPricing}
          onNavigateToAIAgents={handleNavigateToAIAgents}
          onNavigateToEnterprise={handleNavigateToEnterprise}
        />
        <LoginModal 
          isOpen={showLoginModal}
          onClose={handleCloseModals}
          onSwitchToSignup={handleNavigateToSignup}
          onLogin={handleLogin}
        />
        <SignupModal 
          isOpen={showSignupModal}
          onClose={handleCloseModals}
          onSwitchToLogin={handleNavigateToLogin}
          onSignupSuccess={handleLogin}
        />
      </>
    );
  }

  if (currentPage === 'content-agent') {
    return (
      <>
        <ContentAgentPage 
          onBackToHome={handleBackToHome} 
          onBackToAgents={handleBackToAgents}
          onNavigateToPricing={handleNavigateToPricing}
          onNavigateToAIAgents={handleNavigateToAIAgents}
          onNavigateToEnterprise={handleNavigateToEnterprise}
        />
        <LoginModal 
          isOpen={showLoginModal}
          onClose={handleCloseModals}
          onSwitchToSignup={handleNavigateToSignup}
          onLogin={handleLogin}
        />
        <SignupModal 
          isOpen={showSignupModal}
          onClose={handleCloseModals}
          onSwitchToLogin={handleNavigateToLogin}
          onSignupSuccess={handleLogin}
        />
      </>
    );
  }

  if (currentPage === 'enterprise') {
    return (
      <>
        <EnterprisePage 
          onBackToHome={handleBackToHome}
          onNavigateToPricing={handleNavigateToPricing}
          onNavigateToAIAgents={handleNavigateToAIAgents}
          onNavigateToEnterprise={handleNavigateToEnterprise}
          onNavigateToCommunity={handleNavigateToCommunity}
        />
        <LoginModal 
          isOpen={showLoginModal}
          onClose={handleCloseModals}
          onSwitchToSignup={handleNavigateToSignup}
          onLogin={handleLogin}
        />
        <SignupModal 
          isOpen={showSignupModal}
          onClose={handleCloseModals}
          onSwitchToLogin={handleNavigateToLogin}
          onSignupSuccess={handleLogin}
        />
      </>
    );
  }

  if (currentPage === 'community') {
    return (
      <>
        <CommunityPage 
          onBackToHome={handleBackToHome}
          onNavigateToPricing={handleNavigateToPricing}
          onNavigateToAIAgents={handleNavigateToAIAgents}
          onNavigateToEnterprise={handleNavigateToEnterprise}
          onNavigateToCommunity={handleNavigateToCommunity}
          onNavigateToLogin={handleNavigateToLogin}
          onNavigateToSignup={handleNavigateToSignup}
        />
        <LoginModal 
          isOpen={showLoginModal}
          onClose={handleCloseModals}
          onSwitchToSignup={handleNavigateToSignup}
          onLogin={handleLogin}
        />
        <SignupModal 
          isOpen={showSignupModal}
          onClose={handleCloseModals}
          onSwitchToLogin={handleNavigateToLogin}
          onSignupSuccess={handleLogin}
        />
      </>
    );
  }

  return (
    <>
      <Starfield />
      <div className="min-h-screen overflow-y-auto bg-transparent relative z-10">
        <Navigation 
          onNavigateToPricing={handleNavigateToPricing} 
          onNavigateToAIAgents={handleNavigateToAIAgents}
          onNavigateToEnterprise={handleNavigateToEnterprise}
          onNavigateToCommunity={handleNavigateToCommunity}
          onNavigateToLogin={handleNavigateToLogin}
          onNavigateToSignup={handleNavigateToSignup}
          onLogoClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
        />
        <HeroSection 
          selectedPrompt={selectedPrompt} 
          onPromptChange={setSelectedPrompt} 
          onSendPrompt={handleSendPrompt}
          onNavigateToPricing={handleNavigateToPricing}
          onNavigateToAIAgents={handleNavigateToAIAgents}
          onNavigateToEnterprise={handleNavigateToEnterprise}
          onNavigateToCommunity={handleNavigateToCommunity}
          onNavigateToLogin={handleNavigateToLogin}
          onNavigateToSignup={handleNavigateToSignup}
          onLogoClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />
        <ShowcaseSection onPromptClick={handlePromptClick} />
        <ProjectsSection />
        <WorkflowSection />
        <FooterSection 
          onNavigateToPricing={handleNavigateToPricing}
          onNavigateToEnterprise={handleNavigateToEnterprise}
          onNavigateToAIAgents={handleNavigateToAIAgents}
          onNavigateToCommunity={handleNavigateToCommunity}
        />
      </div>
      <LoginModal 
        isOpen={showLoginModal}
        onClose={handleCloseModals}
        onSwitchToSignup={handleNavigateToSignup}
        onLogin={handleLogin}
      />
      <SignupModal 
        isOpen={showSignupModal}
        onClose={handleCloseModals}
        onSwitchToLogin={handleNavigateToLogin}
        onSignupSuccess={handleLogin}
      />
      <AnimatePresence>
        {showSplashScreen && (
          <SplashScreen username={username} onComplete={handleSplashComplete} />
        )}
      </AnimatePresence>
    </>
  );
}