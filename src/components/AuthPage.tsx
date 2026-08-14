import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { User } from '../types.ts';
import { ArrowLeft, Lock, Mail, User as UserIcon, Github, KeyRound, Check, Eye, EyeOff, Sparkles, Zap } from 'lucide-react';
import { AVATAR_PRESETS, renderPresetAvatarIcon } from './UserProfileModal';
import { GithubOAuthModal } from './GithubOAuthModal';
import { GoogleOAuthModal } from './GoogleOAuthModal';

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
  
  // Interactive OAuth Dialog Modals
  const [showGithubModal, setShowGithubModal] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  // Forgot Password fields
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotMsg, setForgotMsg] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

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
    try {
      const configRes = await fetch('/api/auth/github/url');
      const configData = await configRes.json();

      if (configData.success && configData.configured && configData.url) {
        const width = 600;
        const height = 700;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;
        
        window.open(
          configData.url,
          'GitHub OAuth',
          `width=${width},height=${height},top=${top},left=${left},scrollbars=yes`
        );

        const handleMessage = async (event: MessageEvent) => {
          if (event.data && event.data.type === 'OAUTH_SUCCESS' && event.data.token) {
            window.removeEventListener('message', handleMessage);
            const token = event.data.token;
            const userRes = await fetch('/api/auth/me', {
              headers: { Authorization: `Bearer ${token}` }
            });
            const userData = await userRes.json();
            if (userData.success) {
              setIsTransitioning(true);
              setTimeout(() => {
                onSuccess(userData.user, token);
              }, 400);
            }
          }
        };
        window.addEventListener('message', handleMessage);
        return;
      }

      setShowGithubModal(true);
    } catch (err: any) {
      setShowGithubModal(true);
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    try {
      const configRes = await fetch('/api/auth/google/url');
      const configData = await configRes.json();

      if (configData.success && configData.configured && configData.url) {
        const width = 600;
        const height = 700;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;
        
        window.open(
          configData.url,
          'Google OAuth',
          `width=${width},height=${height},top=${top},left=${left},scrollbars=yes`
        );

        const handleMessage = async (event: MessageEvent) => {
          if (event.data && event.data.type === 'OAUTH_SUCCESS' && event.data.token) {
            window.removeEventListener('message', handleMessage);
            const token = event.data.token;
            const userRes = await fetch('/api/auth/me', {
              headers: { Authorization: `Bearer ${token}` }
            });
            const userData = await userRes.json();
            if (userData.success) {
              setIsTransitioning(true);
              setTimeout(() => {
                onSuccess(userData.user, token);
              }, 400);
            }
          }
        };
        window.addEventListener('message', handleMessage);
        return;
      }

      setShowGoogleModal(true);
    } catch (err: any) {
      setShowGoogleModal(true);
    }
  };

  const handleGithubAuthorize = async (githubUsername: string) => {
    setShowGithubModal(false);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ githubUsername }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'GitHub Authentication failed.');
      }
      setIsTransitioning(true);
      setTimeout(() => {
        onSuccess(data.user, data.token);
      }, 400);
    } catch (err: any) {
      setError(err.message || 'GitHub Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuthorize = async (googleName: string, googleEmail: string) => {
    setShowGoogleModal(false);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/social-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'google',
          name: googleName,
          email: googleEmail,
          avatar: 'avatar_ninja',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Google Authentication failed.');
      }
      setIsTransitioning(true);
      setTimeout(() => {
        onSuccess(data.user, data.token);
      }, 400);
    } catch (err: any) {
      setError(err.message || 'Google Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => setIsOpen(true), 20);
    return () => {
      document.body.style.overflow = '';
      clearTimeout(timer);
    };
  }, []);

  const handleCloseModal = () => {
    setIsOpen(false);
    setTimeout(() => {
      onClose();
    }, 400);
  };

  React.useEffect(() => {
    const handleKeyDown = (evt: KeyboardEvent) => {
      if (evt.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return createPortal(
    <div
      className={`modal ${isOpen && !isTransitioning ? 'is-open' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseModal();
      }}
    >
      <div className="modal-container">
        {/* Custom SVG Close Button */}
        <button onClick={handleCloseModal} className="icon-button close-button" title="Close modal">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">
            <path d="M 25 3 C 12.86158 3 3 12.86158 3 25 C 3 37.13842 12.86158 47 25 47 C 37.13842 47 47 37.13842 47 25 C 47 12.86158 37.13842 3 25 3 z M 25 5 C 36.05754 5 45 13.94246 45 25 C 45 36.05754 36.05754 45 25 45 C 13.94246 45 5 36.05754 5 25 C 5 13.94246 13.94246 5 25 5 z M 16.990234 15.990234 A 1.0001 1.0001 0 0 0 16.292969 17.707031 L 23.585938 25 L 16.292969 32.292969 A 1.0001 1.0001 0 1 0 17.707031 33.707031 L 25 26.414062 L 32.292969 33.707031 A 1.0001 1.0001 0 1 0 33.707031 32.292969 L 26.414062 25 L 33.707031 17.707031 A 1.0001 1.0001 0 0 0 32.980469 15.990234 A 1.0001 1.0001 0 0 0 32.292969 16.292969 L 25 23.585938 L 17.707031 16.292969 A 1.0001 1.0001 0 0 0 16.990234 15.990234 z"></path>
          </svg>
        </button>

        {/* Modal Left Content */}
        <div className="modal-left">
          <h1 className="modal-title">
            {mode === 'register' ? 'Join Keyra Hub' : mode === 'forgot' ? 'Reset Password' : 'Welcome Back!'}
          </h1>
          <p className="modal-desc">
            {mode === 'register'
              ? 'Create your developer account and access live API gateways.'
              : mode === 'forgot'
              ? 'Enter your registered email to reset your account password.'
              : 'Sign in to access your developer portal and API keys.'}
          </p>

          {/* Error / Alert Messages */}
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

          {/* Social Login Options */}
          {mode !== 'forgot' && (
            <div className="mb-4 space-y-2">
              <button
                onClick={handleGoogleAuth}
                disabled={loading}
                type="button"
                className="w-full bg-white/5 hover:bg-white/10 text-white rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-center gap-2 border border-white/15 transition-all cursor-pointer shadow-sm"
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
                type="button"
                className="w-full bg-white/5 hover:bg-white/10 text-white rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-center gap-2 border border-white/15 transition-all cursor-pointer shadow-sm"
              >
                <Github size={15} /> Continue with GitHub
              </button>

              <div className="flex items-center gap-3 my-2">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-white/40 text-[10px] uppercase font-semibold">Or with Credentials</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="input-block">
                <label className="input-label">Developer Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                />
              </div>
            )}

            {mode === 'register' && (
              <div className="mb-2.5">
                <label className="input-label block mb-1">Choose Realistic Avatar</label>
                <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar py-1.5 px-0.5">
                  {AVATAR_PRESETS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setSelectedAvatar(av.id)}
                      title={av.name}
                      className={`shrink-0 rounded-xl p-1.5 flex items-center gap-2 border transition-all cursor-pointer ${
                        selectedAvatar === av.id
                          ? 'border-indigo-400 bg-indigo-500/30 ring-2 ring-indigo-500/40 shadow-md shadow-indigo-500/20'
                          : 'border-white/10 bg-black/40 hover:border-white/30 hover:bg-white/5'
                      }`}
                    >
                      <img src={av.image} alt={av.name} className="w-7 h-7 rounded-full object-cover border border-white/20 shadow-sm" />
                      <span className="text-[11px] text-white/90 font-medium whitespace-nowrap pr-1">{av.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="input-block">
              <label className="input-label">
                {mode === 'register' ? 'Email Address' : 'Email or Username'}
              </label>
              <input
                type={mode === 'register' ? 'email' : 'text'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === 'register' ? 'alex@omniapi.dev' : 'admin or developer email'}
              />
            </div>

            {mode !== 'forgot' && (
              <div className="input-block">
                <label className="input-label">Password</label>
                <div className="relative flex items-center justify-between">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-white/40 hover:text-white transition-colors cursor-pointer text-xs ml-2"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'forgot' && forgotStep === 2 && (
              <>
                <div className="input-block">
                  <label className="input-label">Verification Code (Demo: 123456)</label>
                  <input
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="123456"
                  />
                </div>

                <div className="input-block">
                  <label className="input-label">New Password</label>
                  <div className="relative flex items-center justify-between">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="text-white/40 hover:text-white transition-colors cursor-pointer text-xs ml-2"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="modal-buttons">
              {mode === 'login' ? (
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(null); setForgotMsg(null); }}
                  className="text-xs text-indigo-300 hover:underline cursor-pointer bg-transparent border-0"
                >
                  Forgot your password?
                </button>
              ) : <div />}

              <button
                type="submit"
                disabled={loading}
                className="input-button"
              >
                {loading
                  ? 'Processing...'
                  : mode === 'register'
                  ? 'Sign Up'
                  : mode === 'forgot'
                  ? forgotStep === 1
                    ? 'Send Code'
                    : 'Confirm Reset'
                  : 'Login'}
              </button>
            </div>
          </form>

          {/* Footer Navigation */}
          <p className="sign-up">
            {mode === 'register' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(null); }}
                  className="cursor-pointer bg-transparent border-0"
                >
                  Log in now
                </button>
              </>
            ) : (
              <>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('register'); setError(null); }}
                  className="cursor-pointer bg-transparent border-0"
                >
                  Sign up now
                </button>
              </>
            )}
          </p>
        </div>

        {/* Modal Right Image Banner */}
        <div className="modal-right">
          <img
            src="https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?ixlib=rb-0.3.5&ixid=eyJhcHBfaWQiOjEyMDd9&s=dfd2ec5a01006fd8c4d7592a381d3776&auto=format&fit=crop&w=1000&q=80"
            alt="Developer Portal"
          />
        </div>
      </div>
      {showGithubModal && (
        <GithubOAuthModal
          onClose={() => setShowGithubModal(false)}
          onAuthorize={handleGithubAuthorize}
        />
      )}
      {showGoogleModal && (
        <GoogleOAuthModal
          onClose={() => setShowGoogleModal(false)}
          onAuthorize={handleGoogleAuthorize}
        />
      )}
    </div>,
    document.body
  );
};

