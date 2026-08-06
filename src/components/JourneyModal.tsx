import React from 'react';
import { Milestone, X, AlertTriangle, Wrench, CheckCircle2, Rocket, ArrowRight } from 'lucide-react';

interface JourneyModalProps {
  onClose: () => void;
}

export const JourneyModal: React.FC<JourneyModalProps> = ({ onClose }) => {
  const timeline = [
    {
      period: '2023',
      title: 'The Problem',
      icon: <AlertTriangle size={18} className="text-amber-400" />,
      content:
        'Two students, buried in coursework, hit the same wall over and over: every project needed an API key, and every API key meant lost hours across scattered docs and rate-limit surprises. What should\'ve taken minutes was eating entire evenings.',
    },
    {
      period: 'Early builds',
      title: 'The First Fix',
      icon: <Wrench size={18} className="text-indigo-400" />,
      content:
        'What started as a weekend fix for ourselves turned into something bigger. We began building a single place to find and use API keys — no terminal, no research spiral, just access.',
    },
    {
      period: 'Testing',
      title: 'Breaking It, Fixing It',
      icon: <Milestone size={18} className="text-purple-400" />,
      content:
        'We tested early versions on classmates and fellow devs, broke things constantly, rewrote the architecture more than once, and kept only what actually made someone\'s life easier.',
    },
    {
      period: 'Today',
      title: 'Going Live',
      icon: <CheckCircle2 size={18} className="text-emerald-400" />,
      content:
        'Keyra is what came out the other side — built by people who were exactly where you are now: staring at a blank terminal, just trying to get one API working.',
    },
    {
      period: 'Future',
      title: "What's Next",
      icon: <Rocket size={18} className="text-cyan-400" />,
      content:
        'More APIs, better reliability, and a platform that keeps getting simpler, not more complicated. This is just the starting point.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />

      <div className="liquid-glass max-w-3xl w-full rounded-2xl p-8 relative border border-white/10 shadow-2xl z-10 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Milestone size={24} className="text-white" />
            <h2 
              style={{ fontFamily: "'Instrument Serif', serif" }}
              className="text-3xl text-white font-normal"
            >
              Our Journey
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white liquid-glass rounded-full p-2 cursor-pointer transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Timeline List */}
        <div className="relative pl-6 border-l border-white/15 space-y-6">
          {timeline.map((item, index) => (
            <div key={index} className="relative group">
              {/* Timeline Dot */}
              <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-black border border-white/40 flex items-center justify-center group-hover:border-white transition-colors">
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>

              <div className="liquid-glass rounded-xl p-5 border border-white/5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-white/50 uppercase tracking-wider">
                  {item.icon}
                  <span>{item.period}</span>
                </div>
                <h3 className="text-white font-medium text-base">
                  {item.title}
                </h3>
                <p className="text-white/70 text-sm leading-relaxed">
                  {item.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
