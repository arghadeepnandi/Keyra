import React from 'react';
import { Building2, X, Users, Sparkles, HeartHandshake, Compass } from 'lucide-react';

interface AboutModalProps {
  onClose: () => void;
  onOpenJourney?: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ onClose, onOpenJourney }) => {
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain custom-scrollbar bg-black/95 backdrop-blur-xl flex justify-center items-center py-8 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass bg-zinc-950/95 max-w-3xl w-full rounded-2xl p-8 relative border border-white/15 shadow-2xl z-10 max-h-[85vh] overflow-y-auto my-auto">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Building2 size={24} className="text-white" />
            <h2 
              style={{ fontFamily: "'Instrument Serif', serif" }}
              className="text-3xl text-white font-normal"
            >
              About Keyra
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white liquid-glass rounded-full p-2 cursor-pointer transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-6 text-white/80 text-sm leading-relaxed">
          {/* Official Co-Founders Card */}
          <section className="liquid-glass rounded-xl p-5 border border-indigo-500/30 bg-indigo-500/10 space-y-2">
            <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider">Official Co-Founders</div>
            <div className="text-base font-bold text-white">Arghadeep Nandi & Rohit</div>
            <p className="text-white/70 text-xs leading-relaxed">
              Keyra was conceived and built as a 2-person team by official co-founders & fullstack developers <strong>Arghadeep Nandi</strong> and <strong>Rohit</strong> to unify API access with zero setup overhead.
            </p>
          </section>

          {/* Who we are */}
          <section className="liquid-glass rounded-xl p-5 border border-white/5 space-y-2">
            <h3 className="text-white font-semibold text-base flex items-center gap-2">
              <Users size={18} className="text-indigo-400" />
              Who we are
            </h3>
            <p>
              Keyra is a developer platform built to remove the single most annoying part of building anything — getting access to the APIs you need, fast, without the runaround.
            </p>
            <p className="text-white/70">
              Arghadeep and Rohit kept losing hours to the same problem: hunting for API keys, comparing rate limits across five tabs, and hoping the free tier picked wouldn't die mid-project. So the two of us built the tool we wished existed — one place, every key, zero friction.
            </p>
          </section>

          {/* What we do */}
          <section className="liquid-glass rounded-xl p-5 border border-white/5 space-y-2">
            <h3 className="text-white font-semibold text-base flex items-center gap-2">
              <Sparkles size={18} className="text-amber-400" />
              What we do
            </h3>
            <p className="text-white/80">
              We give developers instant access to verified, production-ready API keys across categories like AI, Weather, Finance, and Geolocation — free to start, simple to scale. No terminal setup, no digging through documentation, no guesswork about which provider actually works.
            </p>
          </section>

          {/* What we believe */}
          <section className="liquid-glass rounded-xl p-5 border border-white/5 space-y-2">
            <h3 className="text-white font-semibold text-base flex items-center gap-2">
              <HeartHandshake size={18} className="text-rose-400" />
              What we believe
            </h3>
            <p className="text-white/80">
              Good tools shouldn't require a manual. We build for the person opening their laptop at midnight trying to ship something before a deadline — not for enterprise procurement teams. Simple, honest, and fast is the whole philosophy.
            </p>
          </section>

          {/* Where we're headed */}
          <section className="liquid-glass rounded-xl p-5 border border-white/5 space-y-2">
            <h3 className="text-white font-semibold text-base flex items-center gap-2">
              <Compass size={18} className="text-emerald-400" />
              Where we're headed
            </h3>
            <p className="text-white/80">
              Arghadeep and Rohit are building Keyra in the open — every API we add, every improvement we ship, comes from real developers telling us what's still broken. If you've got feedback, we're listening.
            </p>
          </section>

          {/* Button to view Journey */}
          {onOpenJourney && (
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => {
                  onClose();
                  onOpenJourney();
                }}
                className="liquid-glass rounded-full px-6 py-2.5 text-white text-xs font-medium hover:bg-white/10 transition-all cursor-pointer flex items-center gap-2"
              >
                <span>View Our Journey →</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
