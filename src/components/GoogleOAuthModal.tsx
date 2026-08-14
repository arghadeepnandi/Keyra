import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, CheckCircle2, Lock, ArrowRight, User as UserIcon } from 'lucide-react';

interface GoogleOAuthModalProps {
  onClose: () => void;
  onAuthorize: (name: string, email: string) => void;
}

export const GoogleOAuthModal: React.FC<GoogleOAuthModalProps> = ({ onClose, onAuthorize }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid Google Account email address.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      onAuthorize(name.trim() || email.split('@')[0], email.trim());
      setLoading(false);
    }, 600);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[200] overflow-y-auto bg-black/90 backdrop-blur-md flex justify-center items-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-zinc-950 border border-zinc-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden text-zinc-100 relative animate-in fade-in zoom-in-95 duration-200">
        {/* Google Header */}
        <div className="p-6 text-center border-b border-zinc-800 bg-zinc-900/60 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
          
          {/* Multi-color Google Logo Icon */}
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg border border-white/20">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
            </div>
            <div className="text-zinc-600 font-bold text-lg">⚡</div>
            <div className="w-12 h-12 rounded-full bg-indigo-950 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold text-xl shadow-lg">
              K
            </div>
          </div>
          
          <h2 className="text-xl font-bold text-white tracking-tight">Sign in with Google</h2>
          <p className="text-xs text-zinc-400 mt-1">Choose an account to continue to <span className="text-white font-semibold">Keyra API Hub</span></p>
        </div>

        {/* Permissions Notice */}
        <div className="px-6 py-3.5 bg-zinc-900/30 border-b border-zinc-800 space-y-1.5">
          <div className="text-[11px] font-semibold text-zinc-400 flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-blue-400" /> Google Authentication Scope
          </div>
          <p className="text-xs text-zinc-300">
            Keyra will receive your Google profile name, verified email address, and avatar image.
          </p>
        </div>

        {/* Google Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Full Name (Google Account Name)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Rivera"
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Google Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. alex.rivera@gmail.com"
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none transition-colors"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-xl py-3 px-4 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-900/30 active:scale-[0.98]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Continue with Google <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              Cancel & Return to Keyra
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-3 bg-zinc-900 border-t border-zinc-800 text-center text-[11px] text-zinc-500 flex items-center justify-center gap-1">
          <Lock size={12} /> Encrypted via Google Identity Services
        </div>
      </div>
    </div>,
    document.body
  );
};
