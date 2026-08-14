import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Zap, Sparkles, Crown, ArrowRight, ShieldCheck, HelpCircle, X } from 'lucide-react';
import { User } from '../types.ts';

interface PricingSectionProps {
  user?: User | null;
  onOpenAuth?: (mode: 'login' | 'register') => void;
  onUpgradeSuccess?: (updatedUser: User, msg: string) => void;
  token?: string | null;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  user,
  onOpenAuth,
  onUpgradeSuccess,
  token,
}) => {
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [upgradingTier, setUpgradingTier] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  React.useEffect(() => {
    if (showComparisonModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showComparisonModal]);

  const handleTierAction = async (tier: 'starter' | 'pro' | 'master') => {
    if (!user) {
      if (onOpenAuth) onOpenAuth('register');
      return;
    }

    if (tier === 'starter') {
      setNotification('You are already enrolled in the Starter Key tier!');
      setTimeout(() => setNotification(null), 4000);
      return;
    }

    setUpgradingTier(tier);
    setNotification(null);

    try {
      const res = await fetch('/api/user/upgrade', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ tier })
      });
      const data = await res.json();
      if (data.success) {
        setNotification(data.message || `Successfully upgraded to ${tier.toUpperCase()} tier!`);
        if (onUpgradeSuccess && data.user) {
          onUpgradeSuccess(data.user, data.message);
        }
      } else {
        setNotification(data.error || 'Upgrade failed. Please try again.');
      }
    } catch (err) {
      setNotification('Error upgrading plan. Please check server connection.');
    } finally {
      setUpgradingTier(null);
      setTimeout(() => setNotification(null), 5000);
    }
  };

  return (
    <section id="pricing-section" className="relative py-24 px-4 sm:px-6 z-10 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Heading */}
        <div className="text-center mb-12">
          <h2
            style={{ fontFamily: "'Instrument Serif', serif" }}
            className="text-4xl md:text-5xl text-white text-center mb-4 tracking-tight"
          >
            Pick your access level
          </h2>
          <p className="text-white/60 text-center max-w-xl mx-auto text-base sm:text-lg font-light leading-relaxed">
            Start free. Upgrade when you outgrow the limit — not before.
          </p>
        </div>

        {/* Upgrade Toast Notification */}
        {notification && (
          <div className="max-w-xl mx-auto mb-8 liquid-glass p-4 rounded-xl border border-indigo-500/30 text-indigo-200 text-center text-sm font-medium animate-fade-in shadow-xl flex items-center justify-center gap-2">
            <Sparkles size={16} className="text-amber-400" />
            <span>{notification}</span>
          </div>
        )}

        {/* Three Pricing Cards Grid */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
          
          {/* Card 1 — Starter Key */}
          <div className="liquid-glass rounded-2xl p-8 flex flex-col justify-between border border-white/10 hover:border-white/20 transition-all duration-300 relative group">
            <div>
              <div className="h-7 mb-4">
                <span className="text-xs font-semibold text-white/40 uppercase tracking-wider">Tier 01</span>
              </div>
              <h3 className="text-2xl text-white font-semibold mb-2">Starter Key</h3>
              <p className="text-white/50 text-xs mb-6 min-h-[32px]">
                For testing ideas and side projects
              </p>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-bold text-white">₹0</span>
                <span className="text-white/40 text-sm">/forever</span>
              </div>

              {/* Features list */}
              <ul className="space-y-3.5 mb-8 text-white/80 text-sm">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span>1,000 API calls/month</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span>1 active API key</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span>Access to all live categories</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span>Community support</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleTierAction('starter')}
              className="liquid-glass hover:bg-white/10 text-white font-medium rounded-full py-3 w-full text-center transition-all duration-200 cursor-pointer border border-white/20 text-sm shadow-md"
            >
              {user?.tier === 'starter' || user?.plan === 'free' ? 'Current Tier' : 'Get Started Free'}
            </button>
          </div>

          {/* Card 2 — Pro Key (Middle Card, Elevated) */}
          <div className="liquid-glass rounded-2xl p-8 flex flex-col justify-between md:scale-105 border border-white/30 shadow-[0_0_40px_rgba(255,255,255,0.12)] relative z-20 bg-gradient-to-b from-white/[0.07] via-white/[0.03] to-transparent">
            {/* "Most Popular" Badge Pill */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="bg-white text-black text-xs font-semibold px-3.5 py-1 rounded-full shadow-lg tracking-wide uppercase">
                Most Popular
              </span>
            </div>

            <div>
              <div className="h-7 mb-4">
                <span className="text-xs font-semibold text-amber-300/80 uppercase tracking-wider flex items-center gap-1">
                  <Zap size={12} /> Recommended
                </span>
              </div>
              <h3 className="text-2xl text-white font-semibold mb-2">Pro Key</h3>
              <p className="text-white/60 text-xs mb-6 min-h-[32px]">
                For developers shipping real projects
              </p>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-bold text-white">₹400</span>
                <span className="text-white/50 text-sm">/month</span>
              </div>

              {/* Features list */}
              <ul className="space-y-3.5 mb-8 text-white/90 text-sm">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center shrink-0">
                    <Check size={12} />
                  </span>
                  <span className="font-medium text-white">15,000 API calls/month</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-amber-400 text-black flex items-center justify-center shrink-0">
                    <Check size={12} />
                  </span>
                  <span>Up to 5 active API keys</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span>Priority quota refresh</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span>Email support</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span className="text-white/70 text-xs">Everything in Starter Key</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleTierAction('pro')}
              disabled={upgradingTier === 'pro'}
              className="bg-white text-black font-semibold rounded-full py-3.5 w-full text-center hover:bg-white/90 transition-all duration-200 cursor-pointer text-sm shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.99] flex items-center justify-center gap-2"
            >
              {upgradingTier === 'pro' ? (
                <span>Upgrading...</span>
              ) : user?.tier === 'pro' ? (
                'Current Active Plan'
              ) : (
                <>
                  <span>Upgrade to Pro</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>

          {/* Card 3 — Master Key */}
          <div className="liquid-glass rounded-2xl p-8 flex flex-col justify-between border border-white/10 hover:border-white/20 transition-all duration-300 relative group">
            <div>
              <div className="h-7 mb-4">
                <span className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider flex items-center gap-1">
                  <Crown size={12} /> Enterprise Workloads
                </span>
              </div>
              <h3 className="text-2xl text-white font-semibold mb-2">Master Key</h3>
              <p className="text-white/50 text-xs mb-6 min-h-[32px]">
                For teams and production workloads
              </p>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-bold text-white">₹800</span>
                <span className="text-white/40 text-sm">/month</span>
              </div>

              {/* Features list */}
              <ul className="space-y-3.5 mb-8 text-white/80 text-sm">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                    <Check size={12} />
                  </span>
                  <span className="font-medium text-white">50,000 API calls/month</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                    <Check size={12} />
                  </span>
                  <span className="font-medium text-white">Unlimited active API keys</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span>Auto-failover priority routing</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span>Priority support (faster response time)</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                    <Check size={12} />
                  </span>
                  <span className="text-white/70 text-xs">Everything in Pro Key</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleTierAction('master')}
              disabled={upgradingTier === 'master'}
              className="liquid-glass hover:bg-white/10 text-white font-medium rounded-full py-3 w-full text-center transition-all duration-200 cursor-pointer border border-white/20 text-sm shadow-md flex items-center justify-center gap-2"
            >
              {upgradingTier === 'master' ? (
                <span>Upgrading...</span>
              ) : user?.tier === 'master' || user?.plan === 'paid' ? (
                'Current Active Plan'
              ) : (
                'Get Master Key'
              )}
            </button>
          </div>

        </div>

        {/* Note Below Cards */}
        <div className="mt-8 text-center space-y-3">
          <p className="text-white/40 text-xs text-center">
            Prices in INR. Cancel anytime. No hidden fees.
          </p>
          <div>
            <button
              onClick={() => setShowComparisonModal(true)}
              className="text-xs text-white/70 hover:text-white underline underline-offset-4 font-medium transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              Compare all features →
            </button>
          </div>
        </div>
      </div>

      {/* Comparison Table Modal */}
      {showComparisonModal && createPortal(
        <div
          className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain custom-scrollbar bg-black/95 backdrop-blur-xl flex justify-center items-center py-10 px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowComparisonModal(false);
          }}
        >
          <div className="liquid-glass bg-zinc-950/95 max-w-4xl w-full rounded-2xl p-6 sm:p-8 relative border border-white/15 shadow-2xl z-[101] my-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div>
                <h3 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white">
                  Tier Feature Comparison Matrix
                </h3>
                <p className="text-white/50 text-xs mt-1">Detailed feature comparison across Keyra access levels</p>
              </div>
              <button
                onClick={() => setShowComparisonModal(false)}
                className="liquid-glass p-2 rounded-full text-white/60 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-white/60 uppercase tracking-wider">
                    <th className="py-3 px-4 font-medium">Feature</th>
                    <th className="py-3 px-4 font-medium text-center">Starter Key</th>
                    <th className="py-3 px-4 font-medium text-center text-amber-300">Pro Key</th>
                    <th className="py-3 px-4 font-medium text-center text-purple-300">Master Key</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-white/80">
                  <tr>
                    <td className="py-3 px-4 font-medium text-white">Monthly Price</td>
                    <td className="py-3 px-4 text-center">₹0 / forever</td>
                    <td className="py-3 px-4 text-center text-amber-300 font-semibold">₹400 / mo</td>
                    <td className="py-3 px-4 text-center text-purple-300 font-semibold">₹800 / mo</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-white">Monthly API Calls Limit</td>
                    <td className="py-3 px-4 text-center">1,000 calls</td>
                    <td className="py-3 px-4 text-center font-semibold">15,000 calls</td>
                    <td className="py-3 px-4 text-center font-semibold">50,000 calls</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-white">Active API Keys Limit</td>
                    <td className="py-3 px-4 text-center">1 Key</td>
                    <td className="py-3 px-4 text-center font-semibold">5 Keys</td>
                    <td className="py-3 px-4 text-center font-semibold">Unlimited Keys</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-white">Category Proxy Access</td>
                    <td className="py-3 px-4 text-center">All Categories</td>
                    <td className="py-3 px-4 text-center">All Categories</td>
                    <td className="py-3 px-4 text-center">All Categories + Priority</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-white">Latency SLA Target</td>
                    <td className="py-3 px-4 text-center">&lt; 150ms</td>
                    <td className="py-3 px-4 text-center">&lt; 50ms</td>
                    <td className="py-3 px-4 text-center font-semibold text-emerald-300">&lt; 20ms Edge Routing</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-white">Auto-Failover Priority</td>
                    <td className="py-3 px-4 text-center text-white/30">—</td>
                    <td className="py-3 px-4 text-center text-white/50">Standard</td>
                    <td className="py-3 px-4 text-center text-purple-300 font-medium">Automatic Instant Failover</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-white">Analytics Breakdown</td>
                    <td className="py-3 px-4 text-center">Basic Count</td>
                    <td className="py-3 px-4 text-center">Detailed Charts</td>
                    <td className="py-3 px-4 text-center">Realtime Export + Logs</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium text-white">Support Channels</td>
                    <td className="py-3 px-4 text-center">Community Discord</td>
                    <td className="py-3 px-4 text-center">Email Support</td>
                    <td className="py-3 px-4 text-center text-amber-300 font-medium">Priority 24/7 Support</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setShowComparisonModal(false)}
                className="bg-white text-black font-semibold rounded-full px-6 py-2 text-xs hover:bg-white/90 transition-colors cursor-pointer"
              >
                Close Comparison
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
};
