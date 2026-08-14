import React, { useEffect } from 'react';
import { Sparkles, Calendar, Tag, X, CheckCircle2 } from 'lucide-react';

interface Release {
  version: string;
  date: string;
  title: string;
  badge: string;
  changes: string[];
}

const RELEASES: Release[] = [
  {
    version: "v1.3.0",
    date: "August 2026",
    title: "Multi-Tier Access Levels & Usage Analytics",
    badge: "Latest Release",
    changes: [
      "Introduced 3 Access Tiers: Starter Key (₹0), Pro Key (₹400/mo), and Master Key (₹800/mo).",
      "Added visual usage breakdown analytics and calls-over-time charts per key.",
      "Added active API key limits (1 key for Starter, 5 keys for Pro, Unlimited for Master).",
      "Updated proxy rate limit middleware with tier quota enforcement (1k / 15k / 50k calls)."
    ]
  },
  {
    version: "v1.2.0",
    date: "July 2026",
    title: "API Developer Streaks & Gamification",
    badge: "Feature Update",
    changes: [
      "Added daily API development streak tracking and GitHub-style activity heatmaps.",
      "Introduced celebratory streak badge unlock popups (2-Day Flame, 3-Day Master).",
      "Custom avatar presets with Code Wizard, Cyber Ninja, Pixel Bot, and custom URLs."
    ]
  },
  {
    version: "v1.0.0",
    date: "June 2026",
    title: "Initial Gateway Launch",
    badge: "Major",
    changes: [
      "Live reverse proxy gateway for Weather, Finance, AI Summarizer, and Geolocation APIs.",
      "Instant token generation with X-Omni-API-Key header authentication.",
      "Public API catalog with interactive testing modals."
    ]
  }
];

interface ChangelogModalProps {
  onClose: () => void;
}

export const ChangelogModal: React.FC<ChangelogModalProps> = ({ onClose }) => {
  useEffect(() => {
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
      <div className="liquid-glass bg-zinc-950/95 max-w-2xl w-full rounded-2xl p-6 sm:p-8 relative border border-white/15 shadow-2xl z-10 my-auto">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div className="flex items-center gap-3">
            <Sparkles size={22} className="text-amber-400" />
            <div>
              <h3 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white">
                Product Changelog
              </h3>
              <p className="text-white/50 text-xs">Recent features, performance updates, and proxy enhancements</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="liquid-glass p-2 rounded-full text-white/60 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          {RELEASES.map((rel, idx) => (
            <div key={idx} className="liquid-glass rounded-xl p-5 border border-white/10 relative">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-white bg-white/10 px-2.5 py-0.5 rounded-md">
                    {rel.version}
                  </span>
                  <span className="text-amber-300 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                    {rel.badge}
                  </span>
                </div>
                <div className="text-white/40 text-xs flex items-center gap-1">
                  <Calendar size={12} />
                  <span>{rel.date}</span>
                </div>
              </div>

              <h4 className="text-white font-semibold text-base mb-3">{rel.title}</h4>

              <ul className="space-y-2 text-white/70 text-xs">
                {rel.changes.map((c, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
