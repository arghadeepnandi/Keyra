import React, { useState } from 'react';
import { User } from '../types.ts';
import { ArrowLeft, Lock, Mail, User as UserIcon, Github, KeyRound, Check, Eye, EyeOff, Sparkles, Zap } from 'lucide-react';
import { AVATAR_PRESETS, renderPresetAvatarIcon } from './UserProfileModal';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
  onSuccess: (user: User, token: string) => void;
  onClose: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  onSuccess,
  onClose,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState('avatar_ninja');
  
  // Forgot Password fields
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotMsg, setForgotMsg] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'forgot') {
        if (forgotStep === 1) {
          const res = await fetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
          });
          const data = await res.json();
          if (!data.success) throw new Error(data.error || 'Failed to request reset code.');
          setForgotMsg(data.message);
          setForgotStep(2);
        } else {
          const res = await fetch('/api/auth/reset-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, code: resetCode, newPassword })
          });
          const data = await res.json();
          if (!data.success) throw new Error(data.error || 'Invalid reset code.');
          setForgotMsg('Password reset successfully! Please log in with your new password.');
          setMode('login');
          setForgotStep(1);
        }
        return;
      }

      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body = mode === 'register' 
        ? {
            name,
            email,
            password,
            avatar: selectedAvatar,
            githubProfile: `https://github.com/${email.split('@')[0] || 'dev'}`
          }
        : { email, username: email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      setIsTransitioning(true);
      setTimeout(() => {
        onSuccess(data.user, data.token);
      }, 400);

    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleGithubAuth = async () => {
    setError(null);
    setLoading(true);

    try {
      const ghUsername = email ? email.split('@')[0] : 'dev_octocat';
      const res = await fetch('/api/auth/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ githubUsername: ghUsername }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'GitHub OAuth failed.');
      }

      setIsTransitioning(true);
      setTimeout(() => {
        onSuccess(data.user, data.token);
      }, 400);
    } catch (err: any) {
      setError(err.message || 'GitHub OAuth failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/social-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'google',
          name: email ? email.split('@')[0] : 'Google Developer',
          email: email || 'developer.google@example.com',
          avatar: 'avatar_wizard',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Google authentication failed.');
      }

      setIsTransitioning(true);
      setTimeout(() => {
        onSuccess(data.user, data.token);
      }, 400);
    } catch (err: any) {
      setError(err.message || 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto overscroll-contain custom-scrollbar bg-black/80 backdrop-blur-xl flex justify-center items-start py-8 sm:py-12 px-4 sm:px-6 transition-all duration-300 ${
        isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Main Glass Card */}
      <div className="liquid-glass max-w-md w-full rounded-2xl p-6 sm:p-8 relative border border-white/10 dark:border-white/10 light:border-slate-200 shadow-2xl z-10 my-auto">
        {/* Back / Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 left-6 text-white/60 hover:text-white transition-colors flex items-center gap-1 text-xs cursor-pointer"
        >
          <ArrowLeft size={16} /> Back
        </button>

        {/* Header */}
        <div className="text-center mt-4 mb-6 space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/5 border border-white/10 mb-2">
            <Zap className="w-6 h-6 text-amber-400" />
          </div>
          <h2 
            style={{ fontFamily: "'Instrument Serif', serif" }}
            className="text-4xl text-white font-normal"
          >
            {mode === 'register' ? 'Join Keyra' : mode === 'forgot' ? 'Reset Password' : 'Welcome Back'}
          </h2>
          <p className="text-white/60 text-xs">
            {mode === 'register'
              ? 'Create your developer account & choose your avatar'
              : mode === 'forgot'
              ? 'Enter your registered email to recover your account'
              : 'Sign in to access your API keys (Admin: admin / admin123)'}
          </p>
        </div>

        {/* Error message alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs text-center">
            {error}
          </div>
        )}

        {forgotMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs text-center">
            {forgotMsg}
          </div>
        )}

        {/* Both Social Auth Buttons: Google & GitHub */}
        {mode !== 'forgot' && (
          <div className="mb-6 space-y-2.5">
            <button
              onClick={handleGoogleAuth}
              disabled={loading}
              className="w-full liquid-glass rounded-xl py-2.5 px-4 flex items-center justify-center gap-3 text-white text-xs font-semibold hover:bg-white/10 transition-all border border-white/15 cursor-pointer shadow-md"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              Continue with Google
            </button>

            <button
              onClick={handleGithubAuth}
              disabled={loading}
              className="w-full liquid-glass rounded-xl py-2.5 px-4 flex items-center justify-center gap-3 text-white text-xs font-semibold hover:bg-white/10 transition-all border border-white/15 cursor-pointer shadow-md"
            >
              <Github size={16} /> Continue with GitHub
            </button>

            <div className="flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-white/40 text-[10px] uppercase font-semibold">Or with Username / Email</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>
          </div>
        )}

        {/* Main Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="text-xs font-medium text-white/80 block mb-1">Developer Name</label>
              <div className="relative">
                <UserIcon size={16} className="absolute left-3.5 top-3 text-white/40" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full bg-black/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-white/30"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="text-xs font-medium text-white/80 block mb-1">Pick a Playful Avatar</label>
              <div className="grid grid-cols-4 gap-2 py-1">
                {AVATAR_PRESETS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setSelectedAvatar(av.id)}
                    className={`liquid-glass rounded-xl p-2 flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                      selectedAvatar === av.id ? 'border-amber-400 bg-amber-500/20' : 'border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="p-1 rounded-full bg-white/10">{renderPresetAvatarIcon(av.id, 16)}</div>
                    <span className="text-[9px] text-white/70">{av.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-white/80 block mb-1">
              {mode === 'register' ? 'Email Address' : 'Username or Email'}
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3 text-white/40" />
              <input
                type={mode === 'register' ? 'email' : 'text'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === 'register' ? 'alex@omniapi.dev' : 'admin or your email / username'}
                className="w-full bg-black/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-white/80">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                      setForgotMsg(null);
                    }}
                    className="text-[11px] text-amber-300 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-white/40" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-black/60 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-white/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-white/40 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          {mode === 'forgot' && forgotStep === 2 && (
            <>
              <div>
                <label className="text-xs font-medium text-white/80 block mb-1">Verification Code (Demo: 123456)</label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-3.5 top-3 text-white/40" />
                  <input
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="123456"
                    className="w-full bg-black/60 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-white/80 block mb-1">New Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3 text-white/40" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-black/60 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-white text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-3 text-white/40 hover:text-white transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white hover:bg-white/90 text-black font-bold text-xs rounded-full py-3 transition-all cursor-pointer shadow-lg disabled:opacity-50 mt-2"
          >
            {loading
              ? 'Processing...'
              : mode === 'register'
              ? 'Create Keyra Account'
              : mode === 'forgot'
              ? forgotStep === 1
                ? 'Send Reset Code'
                : 'Confirm Reset Password'
              : 'Sign In'}
          </button>
        </form>

        {/* Footer Mode Switcher */}
        <div className="mt-6 text-center text-xs text-white/60">
          {mode === 'register' ? (
            <>
              Already have an account?{' '}
              <button
                onClick={() => { setMode('login'); setError(null); }}
                className="text-white font-semibold hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <button
                onClick={() => { setMode('register'); setError(null); }}
                className="text-white font-semibold hover:underline cursor-pointer"
              >
                Create Account
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
