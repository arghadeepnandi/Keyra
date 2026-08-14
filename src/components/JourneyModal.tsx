import React from 'react';
import { Milestone, X, AlertTriangle, Wrench, CheckCircle2, Rocket, ArrowRight } from 'lucide-react';

interface JourneyModalProps {
  onClose: () => void;
}

export const JourneyModal: React.FC<JourneyModalProps> = ({ onClose }) => {
  const timeline = [
    {
      period: '2023',
      title: 'The Spark',
      icon: <AlertTriangle size={18} className="text-amber-400" />,
      content:
        'Arghadeep Nandi and Rohit, two fullstack developers working on side projects, hit the same wall: every build needed an API key, and every key meant lost hours across scattered docs and rate-limit traps.',
    },
    {
      period: 'Early builds',
      title: 'The 2-Person Build',
      icon: <Wrench size={18} className="text-indigo-400" />,
      content:
        'What started as a weekend fix between Arghadeep and Rohit turned into something bigger. As official co-founders, the two of us began architecting a single unified proxy gateway for Weather, Crypto, AI, and Geolocation APIs.',
    },
    {
      period: 'Testing',
      title: 'Breaking It, Refining It',
      icon: <Milestone size={18} className="text-purple-400" />,
      content:
        'Arghadeep and Rohit tested early builds with fellow developers and classmates, iterated on multi-tier access control (Starter, Pro, Master), optimized edge latencies, and kept only what made development frictionless.',
    },
    {
      period: 'Today',
      title: 'Going Live',
      icon: <CheckCircle2 size={18} className="text-emerald-400" />,
      content:
        'Keyra is what came out the other side — founded and built by Arghadeep Nandi and Rohit who were in your shoes: staring at a blank editor, just wanting an API that works instantly.',
    },
    {
      period: 'Future',
      title: "What's Next",
      icon: <Rocket size={18} className="text-cyan-400" />,
      content:
        'Expanding category proxies, auto-failover routing, and building in the open. Arghadeep and Rohit are just getting started.',
    },
  ];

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
