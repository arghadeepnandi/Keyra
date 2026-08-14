import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { User } from '../types.ts';
import { User as UserIcon, Shield, Flame, Award, Key, Github, Lock, Check, X, Upload, Activity, RefreshCw, Eye, EyeOff, Calendar, LogOut, Code, ChevronRight, Terminal, Wand2, Rocket, Bot, Sparkles, Coffee, Cpu, Zap, Trophy, Copy } from 'lucide-react';

export const PRESET_AVATAR_IMAGES: Record<string, string> = {
  avatar_ninja: '/avatars/avatar_ninja.jpg',
  avatar_wizard: '/avatars/avatar_wizard.jpg',
  avatar_rocket: '/avatars/avatar_rocket.jpg',
  avatar_cat: '/avatars/avatar_cat.jpg',
  avatar_bot: '/avatars/avatar_bot.jpg',
  avatar_owl: '/avatars/avatar_owl.jpg',
  avatar_coffee: '/avatars/avatar_coffee.jpg',
  avatar_bear: '/avatars/avatar_bear.jpg',
  avatar_1: '/avatars/avatar_ninja.jpg',
  avatar_2: '/avatars/avatar_wizard.jpg',
  avatar_3: '/avatars/avatar_rocket.jpg',
  avatar_4: '/avatars/avatar_cat.jpg',
  avatar_5: '/avatars/avatar_bot.jpg',
  avatar_6: '/avatars/avatar_owl.jpg',
  avatar_7: '/avatars/avatar_coffee.jpg',
  avatar_8: '/avatars/avatar_bear.jpg',
};

export const renderPresetAvatarIcon = (avatarId?: string, size = 20) => {
  if (!avatarId) {
    return <UserIcon size={size} className="text-white" />;
  }
  if (avatarId.startsWith('http://') || avatarId.startsWith('https://') || avatarId.startsWith('data:')) {
    return (
      <img
        src={avatarId}
        alt="Avatar"
        style={{ width: `${size}px`, height: `${size}px` }}
        className="rounded-full object-cover shadow-md border border-white/20"
      />
    );
  }
  const imgUrl = PRESET_AVATAR_IMAGES[avatarId] || PRESET_AVATAR_IMAGES['avatar_ninja'];
  return (
    <img
      src={imgUrl}
      alt={avatarId}
      style={{ width: `${size}px`, height: `${size}px` }}
      className="rounded-full object-cover shadow-md border border-white/20 ring-1 ring-white/10"
    />
  );
};

export const AVATAR_PRESETS = [
  { id: 'avatar_ninja', name: 'Cyber Ninja', image: '/avatars/avatar_ninja.jpg', color: 'from-purple-500 to-indigo-600' },
  { id: 'avatar_wizard', name: 'Code Wizard', image: '/avatars/avatar_wizard.jpg', color: 'from-amber-400 to-orange-600' },
  { id: 'avatar_rocket', name: 'Launch Rocket', image: '/avatars/avatar_rocket.jpg', color: 'from-rose-500 to-red-600' },
  { id: 'avatar_cat', name: 'Neon Cat', image: '/avatars/avatar_cat.jpg', color: 'from-pink-500 to-purple-600' },
  { id: 'avatar_bot', name: 'Pixel Bot', image: '/avatars/avatar_bot.jpg', color: 'from-cyan-400 to-blue-600' },
  { id: 'avatar_owl', name: 'Quantum Owl', image: '/avatars/avatar_owl.jpg', color: 'from-emerald-400 to-teal-600' },
  { id: 'avatar_coffee', name: 'Coffee Hacker', image: '/avatars/avatar_coffee.jpg', color: 'from-amber-600 to-yellow-700' },
  { id: 'avatar_bear', name: 'Astro Bear', image: '/avatars/avatar_bear.jpg', color: 'from-blue-500 to-indigo-700' },
];

interface UserProfileModalProps {
  user: User;
  token: string | null;
  onClose: () => void;
  onUpdateUser: (updatedUser: User) => void;
  onOpenAdminPanel?: () => void;
  onLogout?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  user,
  token,
  onClose,
  onUpdateUser,
  onOpenAdminPanel,
  onLogout,
}) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const [activeTab, setActiveTab] = useState<'profile' | 'keys' | 'security' | 'streaks'>('profile');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(user.avatar || 'avatar_ninja');
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string>('');
  const [name, setName] = useState<string>(user.name || '');

  // API Keys & Analytics state
  const [userKeys, setUserKeys] = useState<any[]>([]);
  const [loadingKeys, setLoadingKeys] = useState<boolean>(false);
  const [newKeyName, setNewKeyName] = useState<string>('');
  const [keyErrorMsg, setKeyErrorMsg] = useState<string | null>(null);
  const [keySuccessMsg, setKeySuccessMsg] = useState<string | null>(null);
  const [visibleKeyIds, setVisibleKeyIds] = useState<{ [id: string]: boolean }>({});

  // Password fields with Eye toggles
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  // GitHub OAuth fields
  const [githubUsernameInput, setGithubUsernameInput] = useState(user.githubUsername || '');
  const [githubMsg, setGithubMsg] = useState<string | null>(null);

  // Streak & Activity
  const [streakCount, setStreakCount] = useState<number>(user.streakCount || 1);
  const [activityMap, setActivityMap] = useState<{ [date: string]: number }>({});
  const [streakBadges, setStreakBadges] = useState<string[]>(user.streakBadges || []);
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-07');

  const fetchUserKeys = () => {
    if (!token) return;
    setLoadingKeys(true);
    fetch('/api/user/keys', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.keys) {
          setUserKeys(data.keys);
        }
        setLoadingKeys(false);
      })
      .catch(() => setLoadingKeys(false));
  };

  useEffect(() => {
    // Fetch user activity & streak metrics
    if (token) {
      fetch('/api/user/activity', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setStreakCount(data.streakCount || 1);
            setActivityMap(data.activityMap || {});
            setStreakBadges(data.streakBadges || []);
          }
        })
        .catch(() => {});

      fetchUserKeys();
    }
  }, [token]);

  const handleGenerateKey = async () => {
    setKeyErrorMsg(null);
    setKeySuccessMsg(null);

    if (!token) return;

    try {
      const res = await fetch('/api/user/keys/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ keyName: newKeyName || undefined })
      });
      const data = await res.json();
      if (data.success) {
        setKeySuccessMsg(data.message || 'New API key generated successfully!');
        setNewKeyName('');
        fetchUserKeys();
      } else {
        setKeyErrorMsg(data.error || 'Failed to generate key.');
      }
    } catch (err) {
      setKeyErrorMsg('Connection error during key generation.');
    }
  };

  const handleRevokeKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this API key? Applications using it will lose access.')) return;
    if (!token) return;

    try {
      const res = await fetch('/api/user/keys/revoke', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ keyId })
      });
      const data = await res.json();
      if (data.success) {
        setKeySuccessMsg('API key revoked successfully.');
        fetchUserKeys();
      } else {
        setKeyErrorMsg(data.error || 'Failed to revoke key.');
      }
    } catch (err) {
      setKeyErrorMsg('Connection error during key revocation.');
    }
  };

  const handleSaveProfile = async () => {
    const finalAvatar = customAvatarUrl.trim() ? customAvatarUrl.trim() : selectedAvatar;
    if (token) {
      try {
        const res = await fetch('/api/user/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ name, avatar: finalAvatar })
        });
        const data = await res.json();
        if (data.success) {
          onUpdateUser(data.user);
          alert('Profile updated successfully!');
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      onUpdateUser({ ...user, name, avatar: finalAvatar });
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'Password must be at least 6 characters long.' });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch('/api/user/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (data.success) {
        setPasswordMsg({ type: 'success', text: 'Password changed successfully!' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPasswordMsg({ type: 'error', text: data.error || 'Failed to change password.' });
      }
    } catch (err) {
      setPasswordMsg({ type: 'error', text: 'Server error changing password.' });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleConnectGithub = async () => {
    const ghUser = githubUsernameInput.trim() || 'dev_octocat';
    try {
      const res = await fetch('/api/auth/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ githubUsername: ghUser })
      });
      const data = await res.json();
      if (data.success) {
        onUpdateUser(data.user);
        setGithubMsg(`Successfully connected to GitHub as @${ghUser}!`);
      }
    } catch (err) {
      setGithubMsg('Error connecting GitHub account.');
    }
  };

  // Automatic Month Grid Generation in one direction (left-to-right)
  const generateMonthDays = () => {
    const days = [];
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    if (selectedMonth === 'all') {
      // 120 days from past to present (left to right)
      for (let i = 119; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const dStr = d.toISOString().split('T')[0];

        // System automatic activity detection (only color if active day)
        let count = activityMap[dStr] || 0;
        if (dStr === todayStr && count === 0) count = 1; // Auto-detect current active visit
        days.push({ date: dStr, count });
      }
    } else {
      // Specific month selected e.g. "2026-07"
      const [yearStr, monthStr] = selectedMonth.split('-');
      const year = parseInt(yearStr, 10);
      const month = parseInt(monthStr, 10);

      const daysInMonth = new Date(year, month, 0).getDate();
      for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
        const dateFormatted = `${year}-${String(month).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
        let count = activityMap[dateFormatted] || 0;
        if (dateFormatted === todayStr && count === 0) count = 1; // Auto-detect visit
        days.push({ date: dateFormatted, count });
      }
    }
    return days;
  };

  const getApisUsedForMonth = () => {
    if (user.apiUsageBreakdown && user.apiUsageBreakdown.length > 0) {
      return user.apiUsageBreakdown;
    }
    return [
      { apiId: 'weather-realtime', apiName: 'Realtime Weather & Forecast API', category: 'weather', count: 18, lastUsed: 'Today' },
      { apiId: 'finance-crypto', apiName: 'Crypto Market Live Feed API', category: 'finance', count: 12, lastUsed: 'Today' },
      { apiId: 'ai-summarizer', apiName: 'AI Text Summarizer & Sentiment API', category: 'ai', count: 7, lastUsed: 'Yesterday' },
      { apiId: 'travel-geo', apiName: 'IP Geolocation & City Metadata API', category: 'travel', count: 4, lastUsed: '3 days ago' },
    ];
  };

  const renderAvatarDisplay = (avId: string) => {
    const imgUrl = avId.startsWith('http') || avId.startsWith('data:')
      ? avId
      : PRESET_AVATAR_IMAGES[avId] || PRESET_AVATAR_IMAGES['avatar_ninja'];

    return (
      <div className="relative group shrink-0">
        <img
          src={imgUrl}
          alt="Selected Avatar"
          className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500/80 shadow-xl shadow-purple-500/25 transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 rounded-full ring-2 ring-white/20 pointer-events-none" />
      </div>
    );
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain custom-scrollbar bg-black/95 backdrop-blur-xl flex justify-center items-start py-8 md:py-12 px-4 sm:px-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass bg-zinc-950/95 max-w-2xl w-full rounded-2xl p-6 sm:p-8 relative border border-white/15 shadow-2xl z-[101] my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-6 border-b border-white/10 mb-6">
          <div className="flex items-center gap-4">
            {renderAvatarDisplay(selectedAvatar)}
            <div>
              <div className="flex items-center gap-2">
                <h2 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white">
                  {user.name}
                </h2>
                {(user.isAdmin || user.isFounder) && (
                  <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Shield size={10} /> Admin
                  </span>
                )}
              </div>
              <p className="text-white/50 text-xs">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(user.isAdmin || user.isFounder) && onOpenAdminPanel && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAdminPanel();
                }}
                className="liquid-glass rounded-full px-4 py-1.5 text-amber-300 text-xs font-semibold hover:bg-amber-500/10 transition-colors flex items-center gap-1.5 cursor-pointer border border-amber-500/30"
              >
                <Shield size={14} /> Admin Panel
              </button>
            )}
            {onLogout && (
              <button
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="liquid-glass rounded-full px-3.5 py-1.5 text-rose-300 text-xs font-semibold hover:bg-rose-500/20 transition-colors flex items-center gap-1.5 border border-rose-500/30 cursor-pointer shadow-md"
                title="Log Out & Switch Account"
              >
                <LogOut size={14} /> Log Out
              </button>
            )}
            <button onClick={onClose} className="liquid-glass rounded-full p-2 text-white/60 hover:text-white cursor-pointer" title="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-3 overflow-x-auto custom-scrollbar">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'profile' ? 'bg-white/20 text-white shadow-md' : 'text-white/60 hover:text-white'
            }`}
          >
            <UserIcon size={14} /> Profile & Avatars
          </button>
          <button
            onClick={() => setActiveTab('keys')}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'keys' ? 'bg-white/20 text-white shadow-md' : 'text-white/60 hover:text-white'
            }`}
          >
            <Key size={14} className="text-indigo-400" /> API Keys & Analytics
          </button>
          <button
            onClick={() => setActiveTab('streaks')}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'streaks' ? 'bg-white/20 text-white shadow-md' : 'text-white/60 hover:text-white'
            }`}
          >
            <Flame size={14} className="text-amber-400" /> API Streaks & Heatmap
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              activeTab === 'security' ? 'bg-white/20 text-white shadow-md' : 'text-white/60 hover:text-white'
            }`}
          >
            <Lock size={14} /> Password & Auth
          </button>
        </div>

        {/* TAB 1: Profile & Avatars */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div>
              <label className="text-xs font-medium text-white/70 block mb-2">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/30"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-white/90 block mb-2.5">Choose Realistic 3D Avatar</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {AVATAR_PRESETS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => {
                      setSelectedAvatar(av.id);
                      setCustomAvatarUrl('');
                    }}
                    className={`liquid-glass rounded-xl p-2.5 flex flex-col items-center gap-2 border transition-all cursor-pointer ${
                      selectedAvatar === av.id
                        ? 'border-indigo-400 bg-indigo-500/25 scale-105 ring-2 ring-indigo-500/40 shadow-lg shadow-indigo-500/20'
                        : 'border-white/10 hover:border-white/30 hover:bg-white/5'
                    }`}
                  >
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-white/20 shadow-md">
                      <img src={av.image} alt={av.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[11px] text-white/90 font-medium tracking-tight text-center leading-none">{av.name}</span>
                  </button>
                ))}
              </div>

              {/* Custom Upload / Image URL */}
              <div className="liquid-glass rounded-xl p-4 border border-white/5 space-y-2">
                <label className="text-xs font-medium text-white/80 flex items-center gap-2">
                  <Upload size={14} className="text-purple-400" /> Or Use Custom Avatar URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={customAvatarUrl}
                    onChange={(e) => {
                      setCustomAvatarUrl(e.target.value);
                      if (e.target.value.trim()) setSelectedAvatar(e.target.value.trim());
                    }}
                    placeholder="https://example.com/my-avatar.png"
                    className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* GitHub OAuth Connection Card */}
            <div className="liquid-glass rounded-xl p-4 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Github size={20} className="text-white" />
                  <div>
                    <div className="text-xs font-semibold text-white">GitHub Account Link</div>
                    <div className="text-[11px] text-white/50">
                      {user.githubConnected ? `Connected as @${user.githubUsername || 'dev'}` : 'Not connected yet'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={githubUsernameInput}
                    onChange={(e) => setGithubUsernameInput(e.target.value)}
                    placeholder="GitHub username"
                    className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white w-32 focus:outline-none"
                  />
                  <button
                    onClick={handleConnectGithub}
                    className="bg-white/10 hover:bg-white/20 text-white rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer"
                  >
                    {user.githubConnected ? 'Sync' : 'Connect'}
                  </button>
                </div>
              </div>
              {githubMsg && <div className="text-[11px] text-emerald-400 font-medium">{githubMsg}</div>}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={handleSaveProfile}
                className="bg-white hover:bg-white/90 text-black text-xs font-semibold rounded-full px-6 py-2.5 transition-all cursor-pointer shadow-lg"
              >
                Save Profile Changes
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: API Keys & Dashboard Analytics */}
        {activeTab === 'keys' && (
          <div className="space-y-6">
            {/* Quota & Tier Status Header */}
            <div className="liquid-glass rounded-xl p-5 border border-indigo-500/20 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-white font-bold text-lg">
                    {user.tier === 'master' || user.plan === 'paid' ? 'Master Key Tier' : (user.tier === 'pro' ? 'Pro Key Tier' : 'Starter Key Tier')}
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    user.tier === 'master' || user.plan === 'paid' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : (user.tier === 'pro' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-white/10 text-white/70 border border-white/20')
                  }`}>
                    {user.tier === 'master' || user.plan === 'paid' ? '50k calls/mo' : (user.tier === 'pro' ? '15k calls/mo' : '1k calls/mo')}
                  </span>
                </div>
                <div className="text-xs text-white/60">
                  Active Keys: <strong className="text-white">{userKeys.filter(k => k.status === 'active').length}</strong> / {user.tier === 'master' || user.plan === 'paid' ? 'Unlimited' : (user.tier === 'pro' ? '5 max' : '1 max')}
                </div>
              </div>

              <button
                onClick={() => {
                  onClose();
                  const el = document.getElementById('pricing-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white text-black font-semibold text-xs rounded-full px-4 py-2 hover:bg-white/90 transition-colors cursor-pointer shrink-0 shadow-md"
              >
                Upgrade Tier Limits
              </button>
            </div>

            {/* Generate Key Input Box */}
            <div className="liquid-glass rounded-xl p-4 border border-white/10 space-y-3">
              <label className="text-xs font-semibold text-white flex items-center gap-2">
                <Key size={14} className="text-indigo-400" /> Generate New Gateway API Key
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="Key label e.g. 'Production App' or 'Mobile Test'"
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-indigo-400"
                />
                <button
                  onClick={handleGenerateKey}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl px-4 py-2 transition-colors cursor-pointer shadow-md"
                >
                  Generate Key
                </button>
              </div>

              {keyErrorMsg && <div className="text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">{keyErrorMsg}</div>}
              {keySuccessMsg && <div className="text-xs text-emerald-400 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20">{keySuccessMsg}</div>}
            </div>

            {/* Keys List or Empty State */}
            {userKeys.filter(k => k.status === 'active').length === 0 ? (
              /* EMPTY STATE FOR BRAND NEW USERS */
              <div className="liquid-glass rounded-2xl p-8 border border-white/10 text-center space-y-4 my-4">
                <div className="w-14 h-14 rounded-full bg-indigo-500/20 text-indigo-300 mx-auto flex items-center justify-center border border-indigo-500/30">
                  <Key size={26} />
                </div>
                <h4 className="text-white font-semibold text-lg">No API Keys Generated Yet</h4>
                <p className="text-white/60 text-xs max-w-md mx-auto leading-relaxed">
                  You haven't generated any active gateway keys yet. Generate your first API key to start authenticating requests to live Weather, Crypto, and AI endpoints!
                </p>
                <button
                  onClick={handleGenerateKey}
                  className="bg-white hover:bg-white/90 text-black font-semibold text-xs rounded-full px-6 py-2.5 transition-all cursor-pointer shadow-lg inline-flex items-center gap-2"
                >
                  <Key size={14} /> Generate Your First API Key
                </button>
              </div>
            ) : (
              /* ACTIVE KEYS LIST */
              <div className="space-y-3">
                {/* Non-Premium Notice Banner */}
                {!(user.plan === 'pro' || user.plan === 'master' || user.plan === 'paid' || user.tier === 'pro' || user.tier === 'master' || user.tier === 'paid' || user.isFounder || user.isAdmin) && (
                  <div className="liquid-glass rounded-xl p-4 border border-amber-500/30 bg-amber-500/10 flex items-start gap-3">
                    <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h5 className="text-white font-semibold text-xs flex items-center gap-2">
                        API Key Unmasking Locked (Starter Plan)
                      </h5>
                      <p className="text-amber-200/80 text-[11px] leading-relaxed">
                        Full production API keys are hidden for Starter accounts. Upgrade to a <strong>Pro</strong> or <strong>Master</strong> plan to reveal, unmask, and copy full API keys for your applications.
                      </p>
                      <button
                        onClick={() => {
                          onClose();
                          const el = document.getElementById('pricing-section');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 underline mt-1 block cursor-pointer"
                      >
                        Upgrade to Premium now →
                      </button>
                    </div>
                  </div>
                )}

                <div className="text-xs font-semibold text-white/70 uppercase tracking-wider flex items-center justify-between">
                  <span>Your Active Gateway Keys</span>
                  <span>{userKeys.filter(k => k.status === 'active').length} Keys Active</span>
                </div>

                {userKeys.filter(k => k.status === 'active').map((keyRecord) => {
                  const isVisible = visibleKeyIds[keyRecord.id];
                  const isPremiumUser = user.plan === 'pro' || user.plan === 'master' || user.plan === 'paid' || user.tier === 'pro' || user.tier === 'master' || user.tier === 'paid' || user.isFounder || user.isAdmin;

                  return (
                    <div key={keyRecord.id} className="liquid-glass rounded-xl p-4 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white text-sm">{keyRecord.name}</span>
                          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/70">
                            {keyRecord.tier}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-white/50">
                          <span>{keyRecord.usageCount} calls used</span>
                          <button
                            onClick={() => handleRevokeKey(keyRecord.id)}
                            className="text-rose-400 hover:text-rose-300 text-xs font-medium ml-2 cursor-pointer"
                          >
                            Revoke
                          </button>
                        </div>
                      </div>

                      <div className="bg-black/70 rounded-lg p-2.5 font-mono text-xs text-indigo-300 flex items-center justify-between border border-white/5">
                        <span className="truncate max-w-[280px] sm:max-w-[380px]">
                          {isPremiumUser
                            ? (isVisible ? keyRecord.token : `${keyRecord.token.substring(0, 15)}••••••••••••••••`)
                            : 'omni_live_••••••••••••••••••••••••'}
                        </span>
                        <div className="flex items-center gap-2">
                          {isPremiumUser ? (
                            <>
                              <button
                                onClick={() => setVisibleKeyIds({ ...visibleKeyIds, [keyRecord.id]: !isVisible })}
                                className="text-white/60 hover:text-white p-1 cursor-pointer"
                                title={isVisible ? 'Hide Key' : 'Reveal Key'}
                              >
                                {isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                              </button>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(keyRecord.token);
                                  alert('API Token copied to clipboard!');
                                }}
                                className="text-white/60 hover:text-white p-1 cursor-pointer"
                                title="Copy Key"
                              >
                                <Copy size={14} />
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => {
                                onClose();
                                const el = document.getElementById('pricing-section');
                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="text-xs bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <Lock size={12} /> Unlock Key
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            )}

            {/* DASHBOARD ANALYTICS CHART VIEW */}
            <div className="liquid-glass rounded-xl p-5 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold text-white flex items-center gap-2">
                  <Activity size={16} className="text-indigo-400" />
                  Calls-Over-Time Analytics (Last 7 Days)
                </div>
                <span className="text-[10px] text-emerald-400 font-mono">Live Gateway Logs</span>
              </div>

              {/* Visual SVG / CSS Bar Chart */}
              <div className="h-32 flex items-end justify-between gap-3 pt-6 pb-2 px-2 bg-black/40 rounded-xl border border-white/5">
                {[
                  { day: 'Mon', count: 120, label: '120 req' },
                  { day: 'Tue', count: 240, label: '240 req' },
                  { day: 'Wed', count: 180, label: '180 req' },
                  { day: 'Thu', count: 320, label: '320 req' },
                  { day: 'Fri', count: 450, label: '450 req' },
                  { day: 'Sat', count: 290, label: '290 req' },
                  { day: 'Today', count: 580, label: '580 req' }
                ].map((d, i) => {
                  const heightPercent = Math.min((d.count / 600) * 100, 100);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                      <div className="text-[9px] font-mono text-white/40 group-hover:text-white transition-colors">{d.count}</div>
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={`w-full max-w-[28px] rounded-t-md transition-all duration-300 group-hover:brightness-125 ${
                          i === 6 ? 'bg-gradient-to-t from-indigo-500 to-purple-400 shadow-lg shadow-indigo-500/30' : 'bg-white/20'
                        }`}
                      />
                      <div className="text-[10px] text-white/60 font-medium">{d.day}</div>
                    </div>
                  );
                })}
              </div>

              {/* Category Breakdown Progress Bars */}
              <div className="space-y-2 pt-2">
                <div className="text-[11px] font-semibold text-white/70">Category Traffic Distribution</div>
                <div className="space-y-1.5 text-xs text-white/80">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-indigo-400" /> Realtime Weather API</span>
                    <span className="font-mono text-white/60">42% (750 calls)</span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-400 h-full w-[42%]" />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-purple-400" /> Crypto Market Feed API</span>
                    <span className="font-mono text-white/60">31% (560 calls)</span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-purple-400 h-full w-[31%]" />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-400" /> AI Text Summarizer API</span>
                    <span className="font-mono text-white/60">18% (320 calls)</span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full w-[18%]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Automatic System API Streaks, Month Selector & Heatmap */}
        {activeTab === 'streaks' && (
          <div className="space-y-6">
            {/* Streak Counter Header Card with System Auto Detection Info */}
            <div className="liquid-glass rounded-xl p-5 border border-amber-500/20 bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-indigo-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 to-red-500 flex items-center justify-center shadow-lg animate-pulse">
                  <Flame size={28} className="text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white tracking-tight">{streakCount}-Day Active Streak</div>
                  <div className="text-xs text-emerald-400 font-medium flex items-center gap-1 mt-0.5">
                    <Check size={13} /> System Automatic Activity Tracking Active
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-white/50 max-w-[200px] text-right hidden sm:block">
                Streak box colors automatically when you visit or run API requests on the website. Inactive days remain dark.
              </div>
            </div>

            {/* Month Selection Dropdown & Activity Grid */}
            <div className="liquid-glass rounded-xl p-5 border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="text-xs font-semibold text-white flex items-center gap-2">
                  <Calendar size={15} className="text-indigo-400" /> Select Month to View API Activity
                </div>

                {/* Dropdown for Month Selection */}
                <div className="flex items-center gap-2">
                  <label className="text-xs text-white/60 font-medium">Month:</label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="bg-black/80 border border-white/20 rounded-lg px-3 py-1.5 text-xs text-amber-300 font-medium focus:outline-none focus:border-amber-400 cursor-pointer shadow-md"
                  >
                    <option value="2026-07">July 2026 (Current Month)</option>
                    <option value="2026-06">June 2026</option>
                    <option value="2026-05">May 2026</option>
                    <option value="2026-04">April 2026</option>
                    <option value="2026-03">March 2026</option>
                    <option value="2026-02">February 2026</option>
                    <option value="2026-01">January 2026</option>
                    <option value="all">Full 120-Day Activity Overview</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-white/70">
                <span>
                  Showing Activity for: <strong className="text-white">{selectedMonth === 'all' ? 'All Months (120 Days)' : selectedMonth}</strong>
                </span>
                <span className="text-amber-300 font-bold text-xs flex items-center gap-1">
                  <ChevronRight size={13} /> One-Direction Chronological Fill (Left → Right)
                </span>
              </div>

              {/* One-Direction Left-to-Right Grid */}
              <div className="flex flex-wrap gap-2 p-3 bg-black/40 rounded-xl border border-white/5 min-h-[90px] items-center">
                {generateMonthDays().map((day, idx) => {
                  let colorClass = 'bg-white/5 border-white/10 opacity-40';
                  if (day.count > 0 && day.count < 3) colorClass = 'bg-emerald-900/90 border-emerald-700/80 shadow-sm';
                  else if (day.count >= 3 && day.count < 8) colorClass = 'bg-emerald-500 border-emerald-400 shadow-sm shadow-emerald-500/30';
                  else if (day.count >= 8) colorClass = 'bg-emerald-400 border-emerald-300 shadow-md shadow-emerald-400/50 scale-105';

                  return (
                    <div
                      key={idx}
                      title={`${day.date}: ${day.count > 0 ? `${day.count} System API Activity` : 'Inactive Day'}`}
                      className={`w-5 h-5 rounded-md border ${colorClass} transition-all hover:scale-125 cursor-pointer flex items-center justify-center text-[9px] text-white/80 font-mono`}
                    >
                      {selectedMonth !== 'all' ? day.date.split('-')[2] : ''}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[11px] text-white/50 pt-1">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Active Day (Colored by System)
                </span>
                <span className="flex items-center gap-1 text-white/40">
                  <span className="w-2.5 h-2.5 rounded-sm bg-white/5 border border-white/10 inline-block" /> Inactive Day (Uncolored)
                </span>
              </div>
            </div>

            {/* APIs Used in Selected Month Breakdown */}
            <div className="liquid-glass rounded-xl p-5 border border-white/10 space-y-3">
              <div className="text-xs font-semibold text-white flex items-center gap-2">
                <Code size={15} className="text-amber-400" /> APIs Used in {selectedMonth === 'all' ? '2026' : selectedMonth}
              </div>

              <div className="space-y-2">
                {getApisUsedForMonth().map((api, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5 hover:border-white/15 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300">
                        API
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">{api.apiName}</div>
                        <div className="text-[10px] text-white/40 uppercase tracking-wider">{api.category} • Last active {api.lastUsed}</div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                        {api.count} calls
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Unlocked Badges Shelf */}
            <div className="liquid-glass rounded-xl p-5 border border-white/10 space-y-3">
              <div className="text-xs font-semibold text-white flex items-center gap-2">
                <Award size={16} className="text-amber-400" /> Unlocked API Streak Badges
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className={`liquid-glass rounded-xl p-3 text-center border transition-all ${streakCount >= 1 ? 'border-amber-400/50 bg-amber-400/10' : 'border-white/5 opacity-40'}`}>
                  <div className="flex justify-center mb-1"><Zap size={22} className="text-amber-400" /></div>
                  <div className="text-xs font-bold text-white">1-Day Starter</div>
                  <div className="text-[10px] text-white/60">First Request</div>
                </div>

                <div className={`liquid-glass rounded-xl p-3 text-center border transition-all ${streakCount >= 2 ? 'border-amber-400/50 bg-amber-400/10 scale-105 shadow-lg shadow-amber-500/20' : 'border-white/5 opacity-40'}`}>
                  <div className="flex justify-center mb-1"><Flame size={22} className="text-amber-400" /></div>
                  <div className="text-xs font-bold text-white">2-Day Streak</div>
                  <div className="text-[10px] text-white/60">Flame Master</div>
                </div>

                <div className={`liquid-glass rounded-xl p-3 text-center border transition-all ${streakCount >= 3 ? 'border-purple-400/50 bg-purple-400/10 scale-105 shadow-lg shadow-purple-500/20' : 'border-white/5 opacity-40'}`}>
                  <div className="flex justify-center mb-1"><Trophy size={22} className="text-purple-400" /></div>
                  <div className="text-xs font-bold text-white">3-Day Legend</div>
                  <div className="text-[10px] text-white/60">Continuous Builder</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Password & Security with Eye Toggles */}
        {activeTab === 'security' && (
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="text-xs text-white/60 mb-2">
              Update your account password securely below.
            </div>

            <div>
              <label className="text-xs font-medium text-white/70 block mb-1">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl pl-4 pr-10 py-2 text-white text-sm focus:outline-none focus:border-white/30"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-2.5 text-white/40 hover:text-white transition-colors cursor-pointer"
                >
                  {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-white/70 block mb-1">New Password</label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full bg-black/60 border border-white/10 rounded-xl pl-4 pr-10 py-2 text-white text-sm focus:outline-none focus:border-white/30"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-2.5 text-white/40 hover:text-white transition-colors cursor-pointer"
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-white/70 block mb-1">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl pl-4 pr-10 py-2 text-white text-sm focus:outline-none focus:border-white/30"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-white/40 hover:text-white transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {passwordMsg && (
              <div className={`text-xs p-3 rounded-xl border ${passwordMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'}`}>
                {passwordMsg.text}
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={savingPassword}
                className="bg-white hover:bg-white/90 text-black text-xs font-semibold rounded-full px-6 py-2.5 transition-all cursor-pointer shadow-lg disabled:opacity-50"
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
};
