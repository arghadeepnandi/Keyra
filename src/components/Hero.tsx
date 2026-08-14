import React, { useEffect, useRef, useState } from 'react';
import { Globe, ArrowRight, Instagram, Twitter, User as UserIcon, Shield, Flame, LogOut } from 'lucide-react';
import { User } from '../types.ts';
import { AVATAR_PRESETS, renderPresetAvatarIcon } from './UserProfileModal';
import KeyraLogo from './KeyraLogo';

interface HeroProps {
  user?: User | null;
  onOpenAuth?: (mode: 'login' | 'register') => void;
  onLogout?: () => void;
  onNavigateCatalog?: () => void;
  onOpenDocs?: () => void;
  onOpenAbout?: () => void;
  onOpenJourney?: () => void;
  onOpenProfile?: () => void;
  onOpenAdmin?: () => void;
  onOpenStatus?: () => void;
  onOpenChangelog?: () => void;
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
}

export const Hero: React.FC<HeroProps> = ({
  user,
  onOpenAuth,
  onLogout,
  onNavigateCatalog,
  onOpenDocs,
  onOpenAbout,
  onOpenJourney,
  onOpenProfile,
  onOpenAdmin,
  onOpenStatus,
  onOpenChangelog,
  searchQuery = '',
  setSearchQuery,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fadingOutRef = useRef<boolean>(false);
  const animFrameIdRef = useRef<number | null>(null);
  const currentOpacityRef = useRef<number>(0);
  const [localQuery, setLocalQuery] = useState(searchQuery);

  // Cancel any running rAF animation
  const cancelRunningAnim = () => {
    if (animFrameIdRef.current !== null) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
  };

  // Custom JS rAF Fade Engine
  const fadeTo = (targetOpacity: number, durationMs: number = 500, onComplete?: () => void) => {
    cancelRunningAnim();
    const video = videoRef.current;
    if (!video) return;

    const startOpacity = currentOpacityRef.current;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);

      // Linear interpolation from startOpacity to targetOpacity
      const nextOpacity = startOpacity + (targetOpacity - startOpacity) * progress;
      currentOpacityRef.current = nextOpacity;
      video.style.opacity = nextOpacity.toString();

      if (progress < 1) {
        animFrameIdRef.current = requestAnimationFrame(step);
      } else {
        animFrameIdRef.current = null;
        if (onComplete) onComplete();
      }
    };

    animFrameIdRef.current = requestAnimationFrame(step);
  };

  const startFadeIn = () => {
    fadeTo(1, 500);
  };

  const startFadeOut = (onComplete?: () => void) => {
    fadingOutRef.current = true;
    fadeTo(0, 500, onComplete);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.style.opacity = '0';
    currentOpacityRef.current = 0;

    const handleLoadedData = () => {
      video.play().then(() => {
        startFadeIn();
      }).catch((err) => console.log('Video autoplay deferred:', err));
    };

    const handleTimeUpdate = () => {
      if (!video.duration || isNaN(video.duration)) return;
      const remainingTime = video.duration - video.currentTime;

      if (remainingTime <= 0.55 && !fadingOutRef.current) {
        startFadeOut();
      }
    };

    const handleEnded = () => {
      if (video) {
        video.style.opacity = '0';
        currentOpacityRef.current = 0;
      }
      fadingOutRef.current = false;

      setTimeout(() => {
        if (video) {
          video.currentTime = 0;
          video.play().then(() => {
            startFadeIn();
          }).catch(() => {});
        }
      }, 100);
    };

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    if (video.readyState >= 2) {
      video.play().then(() => {
        startFadeIn();
      }).catch(() => {});
    }

    return () => {
      cancelRunningAnim();
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (setSearchQuery) {
      setSearchQuery(localQuery);
    }
    if (onNavigateCatalog) {
      onNavigateCatalog();
    }
  };

  const renderUserAvatarIcon = (avId?: string) => {
    if (avId && (avId.startsWith('http') || avId.startsWith('data:'))) {
      return <img src={avId} alt="Avatar" className="w-6 h-6 rounded-full object-cover border border-white/20 shadow-sm" />;
    }
    return renderPresetAvatarIcon(avId, 22);
  };

  return (
    <div className="relative min-h-screen bg-black overflow-hidden flex flex-col justify-between">
      {/* Background Video */}
      <video
        ref={videoRef}
        muted
        autoPlay
        playsInline
        className="absolute inset-0 w-full h-full object-cover translate-y-[17%] pointer-events-none"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_115001_bcdaa3b4-03de-47e7-ad63-ae3e392c32d4.mp4"
      />

      {/* Navigation bar */}
      <nav className="relative z-20 pl-6 pr-6 py-6 w-full">
        <div className="liquid-glass rounded-full px-6 py-3 flex items-center justify-between max-w-6xl mx-auto">
          {/* Left side */}
          <div className="flex items-center gap-6">
            <div className="cursor-pointer group" onClick={onNavigateCatalog}>
              <KeyraLogo size="md" />
            </div>

            <div className="hidden lg:flex items-center gap-6">
              <a href="#pricing-section" className="text-white/80 hover:text-white transition-colors text-sm font-medium">
                Pricing
              </a>
              <a href="#faq-section" className="text-white/80 hover:text-white transition-colors text-sm font-medium">
                FAQ
              </a>
              <button onClick={onOpenAbout} className="text-white/80 hover:text-white transition-colors text-sm font-medium cursor-pointer">
                About
              </button>
              <button onClick={onOpenJourney} className="text-white/80 hover:text-white transition-colors text-sm font-medium cursor-pointer">
                Journey
              </button>
              <button onClick={onOpenDocs} className="text-white/80 hover:text-white transition-colors text-sm font-medium cursor-pointer">
                Docs
              </button>
              {onOpenChangelog && (
                <button onClick={onOpenChangelog} className="text-amber-300/90 hover:text-amber-300 transition-colors text-sm font-medium cursor-pointer flex items-center gap-1">
                  Updates
                </button>
              )}
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {onOpenStatus && (
              <button
                onClick={onOpenStatus}
                className="hidden sm:flex items-center gap-2 liquid-glass rounded-full px-3 py-1 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/10 transition-colors border border-emerald-500/30 cursor-pointer"
                title="View Operational Infrastructure Status"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Operational</span>
              </button>
            )}

            {(user?.isAdmin || user?.isFounder) && (
              <button
                onClick={onOpenAdmin}
                className="liquid-glass rounded-full px-3.5 py-1.5 text-amber-300 text-xs font-semibold hover:bg-amber-500/20 transition-all flex items-center gap-1.5 border border-amber-500/40 cursor-pointer shadow-lg shadow-amber-500/10"
              >
                <Shield size={14} className="text-amber-400" /> Admin
              </button>
            )}
            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={onOpenProfile}
                  className="liquid-glass rounded-full px-4 py-1.5 text-white text-xs font-medium hover:bg-white/10 transition-all flex items-center gap-2 border border-white/15 cursor-pointer"
                >
                  {renderUserAvatarIcon(user.avatar)}
                  <span className="truncate max-w-[100px]">{user.name.split(' ')[0]}</span>
                  <span className="bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-0.5">
                    <Flame size={10} className="text-amber-400" /> {user.streakCount || 1}
                  </span>
                </button>

                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="liquid-glass rounded-full px-3.5 py-1.5 text-rose-300 text-xs font-semibold hover:bg-rose-500/20 transition-all flex items-center gap-1.5 border border-rose-500/30 cursor-pointer shadow-md"
                    title="Log Out & Switch Account"
                  >
                    <LogOut size={13} /> Log Out
                  </button>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => onOpenAuth?.('register')}
                  className="text-white hover:text-white/80 transition-colors text-sm font-medium cursor-pointer"
                >
                  Sign Up
                </button>
                <button
                  onClick={() => onOpenAuth?.('login')}
                  className="liquid-glass rounded-full px-6 py-2 text-white text-sm font-medium hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero content area (relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center -translate-y-[20%]) */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center -translate-y-[20%]">
        <h1
          style={{ fontFamily: "'Instrument Serif', serif" }}
          className="text-5xl md:text-6xl lg:text-7xl text-white mb-8 tracking-tight whitespace-nowrap"
        >
          Built for the curious
        </h1>

        <div className="max-w-xl w-full space-y-4">
          <form onSubmit={handleSearchSubmit} className="liquid-glass rounded-full pl-6 pr-2 py-2 flex items-center gap-3">
            <input
              type="text"
              value={localQuery}
              onChange={(e) => {
                setLocalQuery(e.target.value);
                if (setSearchQuery) setSearchQuery(e.target.value);
              }}
              placeholder="Explore the APIs..."
              className="w-full bg-transparent text-white placeholder:text-white/40 text-base outline-none border-none focus:outline-none focus:ring-0"
            />
            <button
              type="submit"
              aria-label="Explore the APIs"
              className="bg-white rounded-full p-3 text-black hover:bg-white/90 transition-transform active:scale-95 flex-shrink-0 flex items-center justify-center cursor-pointer shadow-md"
            >
              <ArrowRight size={20} />
            </button>
          </form>

          {/* Catchy Slogan */}
          <p className="text-white text-sm leading-relaxed px-4 font-medium tracking-wide">
            Fresh data. Ironclad reliability. Stay informed with every request.
          </p>

          <div className="flex justify-center gap-4">
            <button
              onClick={onNavigateCatalog}
              className="liquid-glass rounded-full px-8 py-3 text-white text-sm font-medium hover:bg-white/5 transition-colors cursor-pointer"
            >
              Our Manifesto
            </button>
            <button
              onClick={onOpenJourney}
              className="liquid-glass rounded-full px-8 py-3 text-white text-sm font-medium hover:bg-white/5 transition-colors cursor-pointer"
            >
              Our Journey
            </button>
          </div>
        </div>
      </main>

      {/* Social icons footer (relative z-10 flex justify-center gap-4 pb-12) */}
      <footer className="relative z-10 flex justify-center gap-4 pb-12">
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          className="liquid-glass rounded-full p-4 text-white/80 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center cursor-pointer"
        >
          <Instagram size={20} />
        </a>
        <a
          href="https://twitter.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Twitter"
          className="liquid-glass rounded-full p-4 text-white/80 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center cursor-pointer"
        >
          <Twitter size={20} />
        </a>
        <a
          href="https://omniapi.dev"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Website"
          className="liquid-glass rounded-full p-4 text-white/80 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center cursor-pointer"
        >
          <Globe size={20} />
        </a>
      </footer>
    </div>
  );
};
