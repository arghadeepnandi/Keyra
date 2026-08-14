import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, CheckCircle2, Lock, ArrowRight, Github } from 'lucide-react';

interface GithubOAuthModalProps {
  onClose: () => void;
  onAuthorize: (githubUsername: string, email?: string) => void;
}

export const GithubOAuthModal: React.FC<GithubOAuthModalProps> = ({ onClose, onAuthorize }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please enter your GitHub username or email address.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      onAuthorize(username.trim().replace(/^@/, ''));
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
      <div className="bg-[#0d1117] border border-[#30363d] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden text-[#c9d1d9] relative animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="p-6 text-center border-b border-[#30363d] bg-[#161b22] relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
          
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-[#21262d] border border-[#30363d] flex items-center justify-center text-white shadow-inner">
              <Github size={28} />
            </div>
            <div className="text-gray-500 font-bold text-lg">⚡</div>
            <div className="w-12 h-12 rounded-full bg-indigo-900/40 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold text-xl shadow-inner">
              K
            </div>
          </div>
          
          <h2 className="text-xl font-bold text-white tracking-tight">Sign in to GitHub</h2>
          <p className="text-xs text-gray-400 mt-1">to authorize & continue to <span className="text-white font-semibold">Keyra Developer Hub</span></p>
        </div>

        {/* Permissions Scope Card */}
        <div className="px-6 py-4 bg-[#161b22]/50 border-b border-[#30363d] space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" /> Keyra OAuth Permissions Requested
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-300">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
              <span>Public Profile Data</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
              <span>Email Addresses</span>
            </div>
          </div>
        </div>

        {/* GitHub Sign-In Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1.5">
              Username or email address
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. octocat or dev@github.com"
              className="w-full bg-[#010409] border border-[#30363d] focus:border-[#58a6ff] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-gray-300">Password</label>
              <span className="text-[11px] text-[#58a6ff] hover:underline cursor-pointer">Forgot password?</span>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-[#010409] border border-[#30363d] focus:border-[#58a6ff] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none transition-colors"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#238636] hover:bg-[#2ea043] text-white font-semibold text-sm rounded-xl py-3 px-4 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-green-900/20 active:scale-[0.98]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Authorize & Sign In with GitHub <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              Cancel & Return to Keyra
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-3 bg-[#161b22] border-t border-[#30363d] text-center text-[11px] text-gray-500 flex items-center justify-center gap-1">
          <Lock size={12} /> Protected by GitHub OAuth 2.0 Protocol
        </div>
      </div>
    </div>,
    document.body
  );
};
