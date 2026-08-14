import React, { useState } from 'react';
import { Hero } from './components/Hero';
import { ApiCatalog } from './components/ApiCatalog';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { AuthPage } from './components/AuthPage';
import { ApiTestModal } from './components/ApiTestModal';
import { DocsModal } from './components/DocsModal';
import { SystemStatusModal } from './components/SystemStatusModal';
import { ChangelogModal } from './components/ChangelogModal';
import { AboutPage } from './components/AboutPage';
import { JourneyPage } from './components/JourneyPage';
import { UserProfileModal } from './components/UserProfileModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { StreakBadgeModal } from './components/StreakBadgeModal';
import { ApiEndpoint, User } from './types.ts';

export function App() {
  const [currentView, setCurrentView] = useState<'home' | 'about' | 'journey'>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showDocs, setShowDocs] = useState<boolean>(false);
  const [showProfile, setShowProfile] = useState<boolean>(false);
  const [showAdmin, setShowAdmin] = useState<boolean>(false);
  const [showStatus, setShowStatus] = useState<boolean>(false);
  const [showChangelog, setShowChangelog] = useState<boolean>(false);
  const [activeStreakBadge, setActiveStreakBadge] = useState<{ id: string; days: number; title: string; desc: string } | null>(null);
  const [selectedApi, setSelectedApi] = useState<ApiEndpoint | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  React.useEffect(() => {
    // 1. Check URL query params for OAuth redirect callback
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get('token');
    const authError = urlParams.get('auth_error');

    if (authError) {
      alert(`Authentication Error: ${authError}`);
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    const tokenToUse = tokenFromUrl || localStorage.getItem('omni_auth_token');

    if (tokenToUse) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${tokenToUse}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.user) {
            setUser(data.user);
            setAuthToken(tokenToUse);
            localStorage.setItem('omni_auth_token', tokenToUse);
          } else {
            localStorage.removeItem('omni_auth_token');
          }
        })
        .catch(() => {
          localStorage.removeItem('omni_auth_token');
        });

      if (tokenFromUrl) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleAuthSuccess = (userData: User, token: string) => {
    setUser(userData);
    setAuthToken(token);
    localStorage.setItem('omni_auth_token', token);
    setShowAuthModal(false);

    const userId = userData.id || userData.email || 'usr';
    const streak = userData.streakCount || 1;
    const badgeKey = `omni_streak_badge_seen_${userId}_${streak}`;

    // Only display celebratory popup 1 time ever per badge level
    if (!localStorage.getItem(badgeKey)) {
      if (streak >= 3) {
        setActiveStreakBadge({
          id: badgeKey,
          days: streak,
          title: `${streak}-Day API Master Badge Unlocked!`,
          desc: `Congratulations! You maintained a continuous ${streak}-day API development streak on Keyra.`
        });
      } else if (streak === 2) {
        setActiveStreakBadge({
          id: badgeKey,
          days: 2,
          title: '2-Day Streak Flame Unlocked!',
          desc: 'Great work! You made active API requests 2 days in a row.'
        });
      }
    }
  };

  const handleCloseStreakBadge = () => {
    if (activeStreakBadge) {
      localStorage.setItem(activeStreakBadge.id, 'true');
    }
    setActiveStreakBadge(null);
  };

  const handleLogout = () => {
    setUser(null);
    setAuthToken(null);
    localStorage.removeItem('omni_auth_token');
    setShowProfile(false);
    setShowAdmin(false);
  };

  const handleOpenAdmin = () => {
    if (user && (user.isAdmin || user.role === 'admin' || user.isFounder)) {
      setShowAdmin(true);
    } else {
      handleOpenAuth('login');
    }
  };

  return (
    <div className="min-h-screen bg-black dark:bg-black light:bg-slate-50 text-white dark:text-white light:text-slate-900 font-sans selection:bg-indigo-500/20 relative overflow-x-hidden transition-colors duration-300">
      {/* View 1: Main Home View */}
      {currentView === 'home' && (
        <>
          <Hero
            user={user}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenAuth={handleOpenAuth}
            onLogout={handleLogout}
            onNavigateCatalog={() => {
              const el = document.getElementById('api-catalog-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenDocs={() => setShowDocs(true)}
            onOpenAbout={() => setCurrentView('about')}
            onOpenJourney={() => setCurrentView('journey')}
            onOpenProfile={() => setShowProfile(true)}
            onOpenAdmin={handleOpenAdmin}
            onOpenStatus={() => setShowStatus(true)}
            onOpenChangelog={() => setShowChangelog(true)}
          />

          <ApiCatalog
            searchQuery={searchQuery}
            activeCategory={activeCategory}
            onSelectApi={(api) => setSelectedApi(api)}
          />

          <PricingSection
            user={user}
            onOpenAuth={handleOpenAuth}
            onUpgradeSuccess={(updatedUser) => setUser({ ...user, ...updatedUser })}
            token={authToken}
          />

          <FaqSection />

          <TestimonialsSection />

          <footer className="relative z-10 border-t border-white/10 dark:border-white/10 light:border-slate-200 py-8 text-center text-xs text-white/40 dark:text-white/40 light:text-slate-500 bg-black dark:bg-black light:bg-slate-100 transition-colors">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>© 2026 Keyra Marketplace, Inc. All rights reserved.</div>
              <div className="flex gap-6 items-center flex-wrap justify-center">
                <button onClick={() => setCurrentView('about')} className="hover:text-white dark:hover:text-white light:hover:text-slate-900 transition-colors cursor-pointer">
                  About Page
                </button>
                <button onClick={() => setCurrentView('journey')} className="hover:text-white dark:hover:text-white light:hover:text-slate-900 transition-colors cursor-pointer">
                  Journey Page
                </button>
                <button onClick={() => setShowDocs(true)} className="hover:text-white dark:hover:text-white light:hover:text-slate-900 transition-colors cursor-pointer">
                  Documentation
                </button>
                <button onClick={() => setShowStatus(true)} className="hover:text-emerald-400 transition-colors cursor-pointer flex items-center gap-1 text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Status
                </button>
                <button onClick={() => setShowChangelog(true)} className="hover:text-amber-300 transition-colors cursor-pointer">
                  Changelog
                </button>
                <button onClick={handleOpenAdmin} className="text-amber-300 light:text-amber-700 hover:opacity-80 transition-colors font-semibold cursor-pointer flex items-center gap-1">
                  Admin Panel
                </button>
                {user ? (
                  <div className="flex items-center gap-3">
                    <button onClick={() => setShowProfile(true)} className="hover:text-white dark:hover:text-white light:hover:text-slate-900 transition-colors cursor-pointer text-amber-300 light:text-amber-700 font-semibold">
                      Account ({user.name.split(' ')[0]})
                    </button>
                    <button onClick={handleLogout} className="text-rose-300 light:text-rose-600 hover:opacity-80 transition-colors cursor-pointer font-medium">
                      Log Out
                    </button>
                  </div>
                ) : (
                  <button onClick={() => handleOpenAuth('login')} className="hover:text-white dark:hover:text-white light:hover:text-slate-900 transition-colors cursor-pointer">
                    Account
                  </button>
                )}
              </div>
            </div>
          </footer>
        </>
      )}

      {/* View 2: Dedicated About Page */}
      {currentView === 'about' && (
        <AboutPage
          user={user}
          onNavigateHome={() => setCurrentView('home')}
          onNavigateJourney={() => setCurrentView('journey')}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
          onOpenProfile={() => setShowProfile(true)}
          onOpenAdmin={handleOpenAdmin}
        />
      )}

      {/* View 3: Dedicated Journey Page */}
      {currentView === 'journey' && (
        <JourneyPage
          user={user}
          onNavigateHome={() => setCurrentView('home')}
          onNavigateAbout={() => setCurrentView('about')}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
          onOpenProfile={() => setShowProfile(true)}
          onOpenAdmin={handleOpenAdmin}
        />
      )}

      {/* Modals & Overlays */}
      {showAuthModal && (
        <AuthPage
          initialMode={authMode}
          onSuccess={handleAuthSuccess}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {selectedApi && (
        <ApiTestModal
          api={selectedApi}
          user={user}
          onClose={() => setSelectedApi(null)}
          onOpenAuth={() => {
            setSelectedApi(null);
            handleOpenAuth('register');
          }}
        />
      )}

      {showDocs && (
        <DocsModal onClose={() => setShowDocs(false)} />
      )}

      {showStatus && (
        <SystemStatusModal onClose={() => setShowStatus(false)} />
      )}

      {showChangelog && (
        <ChangelogModal onClose={() => setShowChangelog(false)} />
      )}

      {showProfile && user && (
        <UserProfileModal
          user={user}
          token={authToken}
          onClose={() => setShowProfile(false)}
          onUpdateUser={(updated) => setUser({ ...user, ...updated })}
          onOpenAdminPanel={() => setShowAdmin(true)}
          onLogout={handleLogout}
        />
      )}

      {showAdmin && (
        <AdminPanelModal
          token={authToken}
          onClose={() => setShowAdmin(false)}
        />
      )}

      {activeStreakBadge && (
        <StreakBadgeModal
          badge={activeStreakBadge}
          onClose={handleCloseStreakBadge}
        />
      )}
    </div>
  );
}

export default App;
