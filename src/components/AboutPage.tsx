import React from 'react';
import { Users, Sparkles, HeartHandshake, Compass, ArrowLeft, ArrowRight, Shield, Terminal, Code } from 'lucide-react';
import { User } from '../types.ts';
import KeyraLogo from './KeyraLogo';

interface AboutPageProps {
  user: User | null;
  onNavigateHome: () => void;
  onNavigateJourney: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout?: () => void;
  onOpenProfile?: () => void;
  onOpenAdmin?: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  user,
  onNavigateHome,
  onNavigateJourney,
  onOpenAuth,
  onLogout,
  onOpenProfile,
  onOpenAdmin,
}) => {
  return (
    <div className="min-h-screen bg-black text-white relative overflow-y-auto selection:bg-white/20 selection:text-white">
      {/* Ambient background glows */}
      <div className="fixed top-1/4 left-1/4 w-[600px] h-[600px] bg-indigo-900/20 blur-[140px] pointer-events-none rounded-full" />
      <div className="fixed bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-900/20 blur-[140px] pointer-events-none rounded-full" />

      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-30 px-6 py-5 w-full bg-black/60 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="cursor-pointer group" onClick={onNavigateHome}>
            <KeyraLogo size="lg" />
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={onNavigateHome}
              className="text-white/70 hover:text-white transition-colors text-sm font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={16} /> Back to App
            </button>
            <button
              onClick={onNavigateJourney}
              className="liquid-glass rounded-full px-5 py-2 text-white text-sm font-medium hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer border border-white/15"
            >
              Our Journey <ArrowRight size={14} />
            </button>
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="liquid-glass rounded-full px-4 py-2 text-amber-300 text-xs font-semibold hover:bg-amber-500/20 transition-all flex items-center gap-1.5 border border-amber-500/40 cursor-pointer shadow-lg shadow-amber-500/10"
              >
                <Shield size={14} className="text-amber-400" /> Admin Panel
              </button>
            )}
            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={onOpenProfile}
                  className="liquid-glass rounded-full px-4 py-1.5 text-white text-xs font-medium hover:bg-white/10 transition-all flex items-center gap-2 border border-white/15 cursor-pointer"
                >
                  <span className="truncate max-w-[100px]">{user.name.split(' ')[0]}</span>
                </button>
                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="liquid-glass rounded-full px-3.5 py-1.5 text-rose-300 text-xs font-semibold hover:bg-rose-500/20 transition-colors border border-rose-500/30 cursor-pointer"
                  >
                    Log Out
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => onOpenAuth('login')}
                className="liquid-glass rounded-full px-6 py-2 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Banner Header */}
      <header className="relative z-10 max-w-4xl mx-auto px-6 pt-16 pb-12 text-center">
        <span className="px-3.5 py-1 rounded-full liquid-glass border border-white/10 text-xs text-indigo-300 uppercase tracking-widest font-semibold inline-block mb-4">
          About Keyra
        </span>
        <h1 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-5xl md:text-6xl text-white font-normal tracking-tight mb-6">
          Founded by developers, for developers.
        </h1>
        <p className="text-white/70 text-lg md:text-xl font-light max-w-2xl mx-auto leading-relaxed">
          Removing friction from API integration so you can focus on building what matters.
        </p>
      </header>

      {/* Main Content Sections */}
      <main className="relative z-10 max-w-4xl mx-auto px-6 pb-24 space-y-8">
        
        {/* Official Co-Founders Card */}
        <section className="liquid-glass rounded-3xl p-8 md:p-10 border border-indigo-500/30 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-transparent space-y-6 shadow-2xl">
          <div className="flex items-center gap-3 text-indigo-300 text-xs font-semibold tracking-widest uppercase">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <Code size={16} className="text-indigo-300" />
            </div>
            <span>Official Co-Founders</span>
          </div>

          <h2 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white font-normal">
            The 2-Person Team Behind Keyra
          </h2>

          <p className="text-white/80 text-base leading-relaxed">
            Keyra was conceived, founded, and built by <strong>Arghadeep Nandi</strong> and <strong>Rohit</strong> — two fullstack developers who turned a shared frustration into a unified developer platform.
          </p>

          <div className="grid md:grid-cols-2 gap-4 pt-2">
            <div className="liquid-glass rounded-2xl p-5 border border-white/10 space-y-2">
              <div className="text-lg font-bold text-white">Arghadeep Nandi</div>
              <div className="text-xs text-amber-300 font-medium">Co-Founder & Fullstack Developer</div>
              <p className="text-white/60 text-xs leading-relaxed">
                Leads gateway architecture, API proxy routing, rate-limit engine design, and backend infrastructure.
              </p>
            </div>

            <div className="liquid-glass rounded-2xl p-5 border border-white/10 space-y-2">
              <div className="text-lg font-bold text-white">Rohit</div>
              <div className="text-xs text-purple-300 font-medium">Co-Founder & Fullstack Developer</div>
              <p className="text-white/60 text-xs leading-relaxed">
                Leads developer UI experience, system design, authentication logic, and frontend analytics.
              </p>
            </div>
          </div>
        </section>

        {/* Section 1: Who we are */}
        <section className="liquid-glass rounded-3xl p-8 md:p-10 border border-white/10 space-y-4 shadow-2xl hover:border-white/20 transition-all">
          <div className="flex items-center gap-3 text-indigo-400 text-sm font-semibold tracking-wider uppercase">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <Users size={20} className="text-indigo-400" />
            </div>
            <span>Our Origin Story</span>
          </div>
          <h2 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white font-normal">
            Removing the single most annoying part of software development.
          </h2>
          <p className="text-white/80 text-base leading-relaxed">
            Keyra is a developer platform built to remove the single most annoying part of building anything — getting access to the APIs you need, fast, without the runaround.
          </p>
          <p className="text-white/70 text-sm leading-relaxed">
            Arghadeep and Rohit kept losing hours to the same problem: hunting for API keys, comparing rate limits across five tabs, and hoping the free tier picked wouldn't die mid-project. So the two of us built the tool we wished existed — one place, every key, zero friction.
          </p>
        </section>

        {/* Section 2: What we do */}
        <section className="liquid-glass rounded-3xl p-8 md:p-10 border border-white/10 space-y-4 shadow-2xl hover:border-white/20 transition-all">
          <div className="flex items-center gap-3 text-amber-400 text-sm font-semibold tracking-wider uppercase">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
              <Sparkles size={20} className="text-amber-400" />
            </div>
            <span>What we do</span>
          </div>
          <h2 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white font-normal">
            Instant, verified API key gateway access.
          </h2>
          <p className="text-white/80 text-base leading-relaxed">
            We give developers instant access to verified, production-ready API keys across categories like AI, Weather, Finance, and Geolocation — free to start, simple to scale. No terminal setup, no digging through documentation, no guesswork about which provider actually works.
          </p>
        </section>

        {/* Section 3: What we believe */}
        <section className="liquid-glass rounded-3xl p-8 md:p-10 border border-white/10 space-y-4 shadow-2xl hover:border-white/20 transition-all">
          <div className="flex items-center gap-3 text-rose-400 text-sm font-semibold tracking-wider uppercase">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center">
              <HeartHandshake size={20} className="text-rose-400" />
            </div>
            <span>What we believe</span>
          </div>
          <h2 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white font-normal">
            Good tools shouldn't require a manual.
          </h2>
          <p className="text-white/80 text-base leading-relaxed">
            We build for the person opening their laptop at midnight trying to ship something before a deadline — not for enterprise procurement teams. Simple, honest, and fast is the whole philosophy.
          </p>
        </section>

        {/* Section 4: Where we're headed */}
        <section className="liquid-glass rounded-3xl p-8 md:p-10 border border-white/10 space-y-4 shadow-2xl hover:border-white/20 transition-all">
          <div className="flex items-center gap-3 text-emerald-400 text-sm font-semibold tracking-wider uppercase">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <Compass size={20} className="text-emerald-400" />
            </div>
            <span>Where we're headed</span>
          </div>
          <h2 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white font-normal">
            Building in the open with developers.
          </h2>
          <p className="text-white/80 text-base leading-relaxed">
            Arghadeep and Rohit are building Keyra in the open — every API we add, every improvement we ship, comes from real developers telling us what's still broken. If you've got feedback, we're listening.
          </p>
        </section>

        {/* Bottom Banner Navigation */}
        <div className="liquid-glass rounded-3xl p-8 border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-indigo-500/10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h3 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-2xl text-white">
              Explore Our Timeline & Milestones
            </h3>
            <p className="text-white/60 text-sm">
              See how Keyra evolved from Arghadeep & Rohit's idea into a live developer platform.
            </p>
          </div>
          <button
            onClick={onNavigateJourney}
            className="bg-white text-black font-semibold rounded-full px-6 py-3 text-sm hover:bg-white/90 transition-all cursor-pointer shrink-0 shadow-xl flex items-center gap-2"
          >
            <span>View Journey Timeline</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </main>
    </div>
  );
};
