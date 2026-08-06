import React from 'react';
import { Flame, Sparkles, Award, X } from 'lucide-react';

interface StreakBadgeModalProps {
  badge: {
    id: string;
    days: number;
    title: string;
    desc: string;
  };
  onClose: () => void;
}

export const StreakBadgeModal: React.FC<StreakBadgeModalProps> = ({ badge, onClose }) => {
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass max-w-md w-full rounded-2xl p-8 relative border border-amber-400/40 shadow-2xl z-10 text-center space-y-6 bg-gradient-to-b from-amber-500/10 via-black to-black my-auto">
        <button onClick={onClose} className="absolute right-4 top-4 text-white/50 hover:text-white p-2">
          <X size={18} />
        </button>

        {/* Animated Badge Icon */}
        <div className="relative mx-auto w-24 h-24 rounded-full bg-gradient-to-tr from-amber-400 via-orange-500 to-red-600 flex items-center justify-center shadow-2xl shadow-amber-500/50 animate-bounce">
          <Flame size={44} className="text-white" />
          <div className="absolute -top-1 -right-1 bg-white text-black text-xs font-black p-1.5 rounded-full shadow-lg">
            <Sparkles size={14} className="text-amber-500" />
          </div>
        </div>

        <div>
          <div className="text-amber-400 text-xs font-bold uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
            <Award size={14} /> New Streak Badge Unlocked!
          </div>
          <h2 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white font-normal mb-2">
            {badge.title}
          </h2>
          <p className="text-white/70 text-sm leading-relaxed">
            {badge.desc} Keep making daily API requests to build your continuous developer streak!
          </p>
        </div>

        <div className="liquid-glass rounded-xl p-3 border border-amber-400/20 bg-amber-400/5 text-amber-300 text-xs font-medium flex items-center justify-center gap-1.5">
          <Flame size={14} className="text-amber-400" /> {badge.days}-Day Active Streak Active
        </div>

        <button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-bold text-sm rounded-full py-3 transition-all shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          Claim Badge & Continue
        </button>
      </div>
    </div>
  );
};
