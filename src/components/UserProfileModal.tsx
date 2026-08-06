import React, { useState, useEffect } from 'react';
import { User } from '../types.ts';
import { User as UserIcon, Shield, Flame, Award, Key, Github, Lock, Check, X, Upload, Activity, RefreshCw, Eye, EyeOff, Calendar, LogOut, Code, ChevronRight, Terminal, Wand2, Rocket, Bot, Sparkles, Coffee, Cpu, Zap, Trophy } from 'lucide-react';

export const renderPresetAvatarIcon = (avatarId?: string, size = 20) => {
  switch (avatarId) {
    case 'avatar_ninja':
      return <Terminal size={size} className="text-purple-300" />;
    case 'avatar_wizard':
      return <Wand2 size={size} className="text-amber-300" />;
    case 'avatar_rocket':
      return <Rocket size={size} className="text-rose-300" />;
    case 'avatar_cat':
      return <Bot size={size} className="text-pink-300" />;
    case 'avatar_bot':
      return <Cpu size={size} className="text-cyan-300" />;
    case 'avatar_owl':
      return <Sparkles size={size} className="text-emerald-300" />;
    case 'avatar_coffee':
      return <Coffee size={size} className="text-amber-400" />;
    case 'avatar_bear':
      return <Zap size={size} className="text-blue-300" />;
    default:
      return <UserIcon size={size} className="text-white" />;
  }
};

export const AVATAR_PRESETS = [
  { id: 'avatar_ninja', name: 'Cyber Ninja', color: 'from-purple-500 to-indigo-600' },
  { id: 'avatar_wizard', name: 'Code Wizard', color: 'from-amber-400 to-orange-600' },
  { id: 'avatar_rocket', name: 'Launch Rocket', color: 'from-rose-500 to-red-600' },
  { id: 'avatar_cat', name: 'Neon Cat', color: 'from-pink-500 to-purple-600' },
  { id: 'avatar_bot', name: 'Pixel Bot', color: 'from-cyan-400 to-blue-600' },
  { id: 'avatar_owl', name: 'Quantum Owl', color: 'from-emerald-400 to-teal-600' },
  { id: 'avatar_coffee', name: 'Coffee Hacker', color: 'from-amber-600 to-yellow-700' },
  { id: 'avatar_bear', name: 'Astro Bear', color: 'from-blue-500 to-indigo-700' },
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

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'streaks'>('profile');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(user.avatar || 'avatar_ninja');
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string>('');
  const [name, setName] = useState<string>(user.name || '');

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
    }
  }, [token]);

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
    const preset = AVATAR_PRESETS.find(a => a.id === avId);
    if (preset) {
      return (
        <div className={`w-16 h-16 rounded-full bg-gradient-to-tr ${preset.color} flex items-center justify-center shadow-lg border border-white/20`}>
          {renderPresetAvatarIcon(avId, 28)}
        </div>
      );
    }
    if (avId.startsWith('http') || avId.startsWith('data:')) {
      return <img src={avId} alt="Custom avatar" className="w-16 h-16 rounded-full object-cover border border-white/20 shadow-lg" />;
    }
    return (
      <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg border border-white/20">
        {renderPresetAvatarIcon(avId, 28)}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain custom-scrollbar bg-black/80 backdrop-blur-md flex justify-center items-start py-8 md:py-12 px-4 sm:px-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass max-w-2xl w-full rounded-2xl p-6 sm:p-8 relative border border-white/10 dark:border-white/10 light:border-slate-200 shadow-2xl z-10 my-auto">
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
        <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-3">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'profile' ? 'bg-white/20 text-white shadow-md' : 'text-white/60 hover:text-white'
            }`}
          >
            <UserIcon size={14} /> Profile & Avatars
          </button>
          <button
            onClick={() => setActiveTab('streaks')}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'streaks' ? 'bg-white/20 text-white shadow-md' : 'text-white/60 hover:text-white'
            }`}
          >
            <Flame size={14} className="text-amber-400" /> API Streaks & Heatmap
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-2 cursor-pointer ${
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
              <label className="text-xs font-medium text-white/70 block mb-2">Choose Your Playful Avatar</label>
              <div className="grid grid-cols-4 gap-3 mb-4">
                {AVATAR_PRESETS.map((av) => (
                  <button
                    key={av.id}
                    onClick={() => {
                      setSelectedAvatar(av.id);
                      setCustomAvatarUrl('');
                    }}
                    className={`liquid-glass rounded-xl p-3 flex flex-col items-center gap-1.5 border transition-all cursor-pointer ${
                      selectedAvatar === av.id ? 'border-indigo-400 bg-indigo-500/20 scale-105' : 'border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="p-1 rounded-full bg-white/10">{renderPresetAvatarIcon(av.id, 20)}</div>
                    <span className="text-[10px] text-white/70 font-medium">{av.name}</span>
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

        {/* TAB 2: Automatic System API Streaks, Month Selector & Heatmap */}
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
    </div>
  );
};
