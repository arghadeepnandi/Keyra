import React, { useState } from 'react';
import { ApiEndpoint } from '../types.ts';
import { Check, Copy, ExternalLink, Zap, CloudLightning, Coins, RefreshCw, Brain, MapPin, ShoppingBag, QrCode, Palette } from 'lucide-react';

interface ApiCatalogProps {
  searchQuery: string;
  activeCategory: string;
  onSelectApi: (api: ApiEndpoint) => void;
}

const renderApiIcon = (id: string) => {
  switch (id) {
    case 'weather-realtime':
      return <CloudLightning size={20} className="text-cyan-400" />;
    case 'finance-crypto':
      return <Coins size={20} className="text-amber-400" />;
    case 'finance-currency':
      return <RefreshCw size={20} className="text-emerald-400" />;
    case 'ai-summarizer':
      return <Brain size={20} className="text-purple-400" />;
    case 'travel-geo':
      return <MapPin size={20} className="text-rose-400" />;
    case 'ecommerce-catalog':
      return <ShoppingBag size={20} className="text-blue-400" />;
    case 'util-qrcode':
      return <QrCode size={20} className="text-indigo-400" />;
    case 'ai-image-prompt':
      return <Palette size={20} className="text-pink-400" />;
    default:
      return <Zap size={20} className="text-amber-400" />;
  }
};

const DEFAULT_APIS: ApiEndpoint[] = [
  {
    id: 'weather-realtime',
    name: 'Realtime Weather & Forecast API',
    category: 'weather',
    icon: 'CloudLightning',
    image: 'https://images.unsplash.com/photo-1592210454359-9043f067919b?auto=format&fit=crop&w=800&q=80',
    endpoint: '/api/v1/proxy/weather',
    method: 'GET',
    tier: 'free',
    accuracy: '99.9%',
    latency: '35ms',
    description: 'Hyper-accurate live weather conditions, 3-day forecast, air quality index, and UV index by city.',
  },
  {
    id: 'finance-crypto',
    name: 'Crypto Market Live Feed API',
    category: 'finance',
    icon: 'Coins',
    image: '/images/crypto.png',
    endpoint: '/api/v1/proxy/finance/crypto',
    method: 'GET',
    tier: 'free',
    accuracy: '100%',
    latency: '22ms',
    description: 'Real-time Bitcoin, Ethereum, Solana, and BNB prices, 24h percentage changes, and market capitalization.',
  },
  {
    id: 'finance-currency',
    name: 'Global Currency Exchange API',
    category: 'finance',
    icon: 'RefreshCw',
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
    endpoint: '/api/v1/proxy/finance/currency',
    method: 'GET',
    tier: 'free',
    accuracy: '99.8%',
    latency: '28ms',
    description: 'Instant fiat currency conversion rates for USD, EUR, GBP, INR, JPY, CAD, and AUD.',
  },
  {
    id: 'ai-summarizer',
    name: 'AI Text Summarizer & Sentiment API',
    category: 'ai',
    icon: 'Brain',
    image: '/images/summarizer.png',
    endpoint: '/api/v1/proxy/ai/summarize',
    method: 'POST',
    tier: 'premium',
    accuracy: '99.5%',
    latency: '85ms',
    description: 'Neural NLP engine that summarizes long articles, extracts key phrases, and calculates sentiment score.',
  },
  {
    id: 'travel-geo',
    name: 'IP Geolocation & City Metadata API',
    category: 'travel',
    icon: 'MapPin',
    image: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=800&q=80',
    endpoint: '/api/v1/proxy/travel/geolocation',
    method: 'GET',
    tier: 'free',
    accuracy: '99.7%',
    latency: '18ms',
    description: 'Lookup country, city, coordinates, ISP, and timezone data for any IPv4 or IPv6 address.',
  },
  {
    id: 'ecommerce-catalog',
    name: 'E-Commerce Product Catalog API',
    category: 'ecommerce',
    icon: 'ShoppingBag',
    image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=800&q=80',
    endpoint: '/api/v1/proxy/ecommerce/products',
    method: 'GET',
    tier: 'free',
    accuracy: '100%',
    latency: '15ms',
    description: 'Mock product catalog containing developer gear, electronics, ratings, stock, and pricing.',
  },
  {
    id: 'util-qrcode',
    name: 'Instant SVG QR Code Generator API',
    category: 'ecommerce',
    icon: 'QrCode',
    image: '/images/qrcode.png',
    endpoint: '/api/v1/proxy/util/qrcode',
    method: 'GET',
    tier: 'free',
    accuracy: '100%',
    latency: '12ms',
    description: 'Generate customizable, high-resolution SVG/PNG QR codes for URLs, WiFi credentials, and vCards.',
  },
  {
    id: 'ai-image-prompt',
    name: 'AI Image Prompt Enhancer API',
    category: 'ai',
    icon: 'Palette',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    endpoint: '/api/v1/proxy/ai/enhance-prompt',
    method: 'POST',
    tier: 'premium',
    accuracy: '98.9%',
    latency: '70ms',
    description: 'Transforms simple prompts into detailed, high-quality prompts for Stable Diffusion, Midjourney, and DALL-E.',
  },
];

export const ApiCatalog: React.FC<ApiCatalogProps> = ({
  searchQuery,
  activeCategory,
  onSelectApi,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredApis = DEFAULT_APIS.filter((api) => {
    const matchesCategory = activeCategory === 'all' || api.category === activeCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      api.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      api.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      api.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopyEndpoint = (id: string, endpoint: string) => {
    navigator.clipboard.writeText(endpoint);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section id="api-catalog-section" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 border-b border-white/10 pb-6 gap-4">
        <div>
          <h2 
            style={{ fontFamily: "'Instrument Serif', serif" }}
            className="text-4xl md:text-5xl text-white font-normal tracking-tight"
          >
            Available API Endpoints
          </h2>
          <p className="text-white/60 text-sm mt-2">
            Verified, high-uptime endpoints ready to integrate in seconds.
          </p>
        </div>
        <div className="liquid-glass rounded-full px-4 py-1.5 text-xs text-white/70 self-start md:self-auto">
          Showing {filteredApis.length} APIs
        </div>
      </div>

      {/* Grid of Liquid Glass API Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredApis.map((api) => (
          <div
            key={api.id}
            className="liquid-glass rounded-2xl flex flex-col justify-between hover:bg-white/[0.03] transition-all border border-white/10 hover:border-white/25 group shadow-2xl overflow-hidden"
          >
            <div>
              {/* Image Banner Header */}
              {api.image && (
                <div className="relative h-44 w-full overflow-hidden border-b border-white/10 bg-gradient-to-tr from-indigo-900/60 via-purple-900/60 to-black">
                  <img
                    src={api.image}
                    alt={api.name}
                    onError={(e) => {
                      // Hide broken image smoothly if offline/network blocked
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                  
                  {/* Top Overlay Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
                    <span className="text-xl p-1.5 rounded-xl bg-black/60 backdrop-blur-md border border-white/15 shadow-md">
                      {renderApiIcon(api.id)}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/15">
                      {api.method}
                    </span>
                  </div>

                  <div className="absolute top-3 right-3 z-10">
                    <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold backdrop-blur-md ${
                      api.tier === 'free' 
                        ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
                        : 'bg-purple-500/30 text-purple-300 border border-purple-500/40'
                    }`}>
                      {api.tier.toUpperCase()}
                    </span>
                  </div>
                </div>
              )}

              {/* Card Main Body */}
              <div className="p-6">
                {!api.image && (
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl p-2 rounded-xl bg-white/5 dark:bg-white/5 light:bg-slate-100 border border-white/10 dark:border-white/10 light:border-slate-200 group-hover:scale-110 transition-transform">
                        {renderApiIcon(api.id)}
                      </span>
                      <span className="text-xs uppercase tracking-wider font-semibold text-white/50 dark:text-white/50 light:text-slate-600 bg-white/5 dark:bg-white/5 light:bg-slate-100 px-2.5 py-1 rounded-md">
                        {api.method}
                      </span>
                    </div>

                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                      api.tier === 'free' 
                        ? 'bg-emerald-500/10 text-emerald-400 dark:text-emerald-400 light:text-emerald-700 border border-emerald-500/20'
                        : 'bg-purple-500/10 text-purple-400 dark:text-purple-400 light:text-purple-700 border border-purple-500/20'
                    }`}>
                      {api.tier.toUpperCase()}
                    </span>
                  </div>
                )}

                {/* API Name */}
                <h3 className="text-lg font-semibold text-white dark:text-white light:text-slate-900 mb-2 group-hover:text-indigo-400 transition-colors">
                  {api.name}
                </h3>

                {/* Description */}
                <p className="text-white/60 dark:text-white/60 light:text-slate-600 text-xs leading-relaxed mb-4 line-clamp-3">
                  {api.description}
                </p>
              </div>
            </div>

            <div className="px-6 pb-6">
              {/* Endpoint Pill */}
              <div className="liquid-glass rounded-xl px-3 py-2 flex items-center justify-between gap-2 mb-4 bg-black/50 dark:bg-black/50 light:bg-slate-100 text-xs font-mono text-white/80 dark:text-white/80 light:text-slate-800 border border-white/10 dark:border-white/10 light:border-slate-200">
                <span className="truncate">{api.endpoint}</span>
                <button
                  onClick={() => handleCopyEndpoint(api.id, api.endpoint)}
                  className="text-white/50 dark:text-white/50 light:text-slate-600 hover:text-white dark:hover:text-white light:hover:text-slate-900 transition-colors p-1 cursor-pointer"
                  title="Copy Endpoint"
                >
                  {copiedId === api.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                </button>
              </div>

              {/* Card Footer: Latency & Try Button */}
              <div className="flex items-center justify-between pt-2 border-t border-white/5 dark:border-white/5 light:border-slate-200">
                <div className="flex items-center gap-3 text-[11px] text-white/50 dark:text-white/50 light:text-slate-600">
                  <span className="flex items-center gap-1">
                    <Zap size={12} className="text-amber-400" /> {api.latency}
                  </span>
                  <span>Acc: {api.accuracy}</span>
                </div>

                <button
                  onClick={() => onSelectApi(api)}
                  className="text-xs text-white/90 dark:text-white/90 light:text-slate-900 font-medium hover:opacity-80 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform cursor-pointer"
                >
                  <span>Test API</span>
                  <ExternalLink size={12} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
