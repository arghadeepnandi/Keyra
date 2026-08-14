import React from 'react';
import { Globe, ArrowLeft, Milestone, AlertTriangle, Wrench, CheckCircle2, Rocket, ArrowRight, LogOut, Shield } from 'lucide-react';
import { User } from '../types.ts';
import KeyraLogo from './KeyraLogo';

interface JourneyPageProps {
  user: User | null;
  onNavigateHome: () => void;
  onNavigateAbout: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout?: () => void;
  onOpenProfile?: () => void;
  onOpenAdmin?: () => void;
}

export const JourneyPage: React.FC<JourneyPageProps> = ({
  user,
  onNavigateHome,
  onNavigateAbout,
  onOpenAuth,
  onLogout,
  onOpenProfile,
  onOpenAdmin,
}) => {
  const timeline = [
    {
      period: '2023',
      title: 'The Spark',
      icon: <AlertTriangle size={20} className="text-amber-400" />,
      content:
        'Arghadeep Nandi and Rohit, two fullstack developers working on side projects, hit the same wall: every build needed an API key, and every key meant lost hours across scattered docs and rate-limit traps. What should\'ve taken 5 minutes was eating entire nights.',
    },
    {
      period: 'Early builds',
      title: 'The 2-Person Build',
      icon: <Wrench size={20} className="text-indigo-400" />,
      content:
        'What started as a weekend fix between Arghadeep and Rohit turned into something bigger. As official co-founders, the two of us began architecting a single unified proxy gateway for Weather, Crypto, AI, and Geolocation APIs.',
    },
    {
      period: 'Testing',
      title: 'Breaking It, Refining It',
      icon: <Milestone size={20} className="text-purple-400" />,
      content:
        'Arghadeep and Rohit tested early builds with fellow developers and classmates, iterated on multi-tier access control (Starter, Pro, Master), optimized edge latencies to under 30ms, and kept only what made development frictionless.',
    },
    {
      period: 'Today',
      title: 'Going Live',
      icon: <CheckCircle2 size={20} className="text-emerald-400" />,
      content:
        'Keyra is what came out the other side — founded and built by Arghadeep Nandi and Rohit who were in your shoes: staring at a blank editor, just wanting an API that works instantly.',
    },
    {
      period: 'Future',
      title: "What's Next",
      icon: <Rocket size={20} className="text-cyan-400" />,
      content:
        'Expanding category proxies, auto-failover routing, and building in the open. Arghadeep and Rohit are just getting started.',
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white relative overflow-y-auto selection:bg-white/20 selection:text-white">
      {/* Background Orbs */}
      <div className="fixed top-1/4 right-1/4 w-[600px] h-[600px] bg-purple-900/20 blur-[140px] pointer-events-none rounded-full" />
      <div className="fixed bottom-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-900/20 blur-[140px] pointer-events-none rounded-full" />

      {/* Top Navbar */}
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
              onClick={onNavigateAbout}
              className="liquid-glass rounded-full px-5 py-2 text-white text-sm font-medium hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer border border-white/15"
            >
              About Company <ArrowRight size={14} />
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
                  className="liquid-glass rounded-full px-4 py-2 text-amber-300 text-xs font-semibold hover:bg-white/10 transition-colors border border-amber-500/30 cursor-pointer"
                >
                  Profile ({user.name.split(' ')[0]})
                </button>
                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="liquid-glass rounded-full px-4 py-2 text-rose-300 text-xs font-semibold hover:bg-rose-500/20 transition-colors border border-rose-500/30 flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut size={14} /> Log Out
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={() => onOpenAuth('login')}
                className="liquid-glass rounded-full px-5 py-2 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Page Hero Header */}
      <header className="relative z-10 max-w-4xl mx-auto px-6 pt-16 pb-12 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full liquid-glass border border-white/15 text-xs text-indigo-300 font-medium">
          <Milestone size={14} /> Our Journey
        </div>
        <h1
          style={{ fontFamily: "'Instrument Serif', serif" }}
          className="text-5xl md:text-6xl lg:text-7xl text-white tracking-tight leading-tight"
        >
          From student project to live platform.
        </h1>
        <p className="text-white/70 text-base md:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
          The story of how we built Keyra to fix our own API integration headaches.
        </p>
      </header>

      {/* Main Timeline Content */}
      <main className="relative z-10 max-w-3xl mx-auto px-6 pb-24">
        <div className="relative pl-8 md:pl-12 border-l-2 border-white/20 space-y-12">
          {timeline.map((item, idx) => (
            <div key={idx} className="relative group">
              {/* Timeline Node Icon */}
              <div className="absolute -left-[45px] md:-left-[61px] top-1.5 w-10 h-10 rounded-full bg-black border-2 border-white/40 flex items-center justify-center group-hover:border-white group-hover:scale-110 transition-all shadow-xl">
                {item.icon}
              </div>

              {/* Timeline Card */}
              <div className="liquid-glass rounded-3xl p-8 border border-white/10 space-y-3 shadow-2xl hover:border-white/20 transition-all">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300 uppercase tracking-widest">
                  <span>{item.period}</span>
                </div>

                <h2 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white font-normal">
                  {item.title}
                </h2>

                <p className="text-white/80 text-base leading-relaxed">
                  {item.content}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action Banner */}
        <div className="mt-16 liquid-glass rounded-3xl p-8 border border-amber-500/30 bg-gradient-to-r from-purple-500/10 via-amber-500/10 to-indigo-500/10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h3 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-2xl text-white">
              Ready to start building?
            </h3>
            <p className="text-white/60 text-sm">
              Get your verified API key in seconds with zero setup required.
            </p>
          </div>
          <button
            onClick={onNavigateHome}
            className="bg-white hover:bg-white/90 text-black text-xs font-bold rounded-full px-6 py-3 transition-all cursor-pointer shadow-xl"
          >
            Explore API Directory →
          </button>
        </div>
      </main>
    </div>
  );
};
