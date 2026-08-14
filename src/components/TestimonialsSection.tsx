import React from 'react';
import { Star, Github, Quote } from 'lucide-react';

interface Testimonial {
  name: string;
  role: string;
  company: string;
  avatar: string;
  github: string;
  quote: string;
  stars: number;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Arghadeep Nandi",
    role: "Co-Founder & Fullstack Developer",
    company: "Keyra",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    github: "github.com/arghadeepnandi",
    quote: "Rohit and I started Keyra as a 2-person team because we were tired of managing scattered API keys and limits across multiple dashboards. We built the single gateway we needed.",
    stars: 5
  },
  {
    name: "Rohit",
    role: "Co-Founder & Fullstack Developer",
    company: "Keyra",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    github: "github.com/rohit-dev",
    quote: "We designed Keyra from scratch as official co-founders to give developers instant, zero-friction proxy access with sub-30ms latencies and clear tier limits.",
    stars: 5
  },
  {
    name: "Priya Sharma",
    role: "Frontend Engineer",
    company: "Early Tester",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    github: "github.com/priyasharma-dev",
    quote: "What Arghadeep and Rohit built saves our team hours of reverse proxy setup for client demos. The Pro Key tier gives us all the headroom we need.",
    stars: 5
  }
];

export const TestimonialsSection: React.FC = () => {
  return (
    <section id="testimonials-section" className="relative py-20 px-4 sm:px-6 z-10">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-white/10 text-xs text-indigo-300 mb-3">
            <Quote size={12} />
            <span>Co-Founders & Community</span>
          </div>
          <h2
            style={{ fontFamily: "'Instrument Serif', serif" }}
            className="text-4xl sm:text-5xl text-white font-normal"
          >
            Built by developers, for developers
          </h2>
          <p className="text-white/60 text-sm mt-3 max-w-lg mx-auto">
            Meet the co-founders behind Keyra and see what early builders think about unified proxy access.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, idx) => (
            <div
              key={idx}
              className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between hover:border-white/20 transition-all duration-300 group"
            >
              <div>
                <div className="flex items-center gap-1 mb-4 text-amber-400">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
                <p className="text-white/80 text-sm leading-relaxed mb-6 italic">
                  "{t.quote}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover border border-white/20"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-white font-semibold text-sm truncate">{t.name}</div>
                  <div className="text-white/50 text-xs truncate">{t.role} • {t.company}</div>
                </div>
                <a
                  href={`https://${t.github}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/40 hover:text-white transition-colors p-1"
                  title="GitHub Profile"
                >
                  <Github size={16} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
