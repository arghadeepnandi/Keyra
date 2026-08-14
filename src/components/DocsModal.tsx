import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Book, Code, ShieldCheck, X, Copy, Check, Terminal, Layers, ExternalLink } from 'lucide-react';

interface DocsCategory {
  id: string;
  name: string;
  endpoint: string;
  method: string;
  description: string;
  headers: { key: string; value: string; desc: string }[];
  params: { name: string; type: string; required: boolean; desc: string }[];
  snippets: {
    curl: string;
    js: string;
    python: string;
  };
  sampleResponse: string;
}

const DOCS_CATEGORIES: DocsCategory[] = [
  {
    id: "weather",
    name: "Weather & Forecast API",
    endpoint: "/api/v1/proxy/weather",
    method: "GET",
    description: "Get real-time temperature, condition, humidity, and UV index data for any global city.",
    headers: [
      { key: "X-Omni-API-Key", value: "YOUR_KEYRA_API_KEY", desc: "Required API key authentication token" }
    ],
    params: [
      { name: "city", type: "string", required: false, desc: "City name (defaults to 'San Francisco')" }
    ],
    snippets: {
      curl: `curl -X GET "http://localhost:3000/api/v1/proxy/weather?city=London" \\
  -H "X-Omni-API-Key: YOUR_KEYRA_API_KEY"`,
      js: `fetch('http://localhost:3000/api/v1/proxy/weather?city=London', {
  headers: {
    'X-Omni-API-Key': 'YOUR_KEYRA_API_KEY'
  }
})
.then(res => res.json())
.then(data => console.log(data));`,
      python: `import requests

url = "http://localhost:3000/api/v1/proxy/weather"
headers = {"X-Omni-API-Key": "YOUR_KEYRA_API_KEY"}
params = {"city": "London"}

response = requests.get(url, headers=headers, params=params)
print(response.json())`
    },
    sampleResponse: `{
  "status": 200,
  "message": "API Key successfully authenticated & active",
  "provider": "OmniWeather Engine v2",
  "location": {
    "city": "London",
    "country": "UK",
    "lat": 51.5074,
    "lon": -0.1278
  },
  "current": {
    "temp_c": 19.4,
    "condition": "Partly Cloudy",
    "humidity": 62,
    "wind_kph": 12.8,
    "uv_index": 4
  }
}`
  },
  {
    id: "finance",
    name: "Crypto Market Live Feed API",
    endpoint: "/api/v1/proxy/finance/crypto",
    method: "GET",
    description: "Fetch live crypto prices, 24h price changes, market caps, and trading volumes.",
    headers: [
      { key: "X-Omni-API-Key", value: "YOUR_KEYRA_API_KEY", desc: "Required API key authentication token" }
    ],
    params: [
      { name: "symbol", type: "string", required: false, desc: "Trading pair ticker (defaults to 'BTC-USD')" }
    ],
    snippets: {
      curl: `curl -X GET "http://localhost:3000/api/v1/proxy/finance/crypto?symbol=ETH-USD" \\
  -H "X-Omni-API-Key: YOUR_KEYRA_API_KEY"`,
      js: `fetch('http://localhost:3000/api/v1/proxy/finance/crypto?symbol=ETH-USD', {
  headers: {
    'X-Omni-API-Key': 'YOUR_KEYRA_API_KEY'
  }
})
.then(res => res.json())
.then(data => console.log(data));`,
      python: `import requests

url = "http://localhost:3000/api/v1/proxy/finance/crypto"
headers = {"X-Omni-API-Key": "YOUR_KEYRA_API_KEY"}
params = {"symbol": "ETH-USD"}

response = requests.get(url, headers=headers, params=params)
print(response.json())`
    },
    sampleResponse: `{
  "status": 200,
  "symbol": "ETH-USD",
  "name": "Ethereum",
  "price": 3420.50,
  "change24h": "+4.12%",
  "marketCap": "$410.5B",
  "volume24h": "$18.4B",
  "timestamp": "2026-08-10T12:50:00Z"
}`
  },
  {
    id: "ai",
    name: "AI Text Summarizer & Sentiment API",
    endpoint: "/api/v1/proxy/ai/summarize",
    method: "POST",
    description: "Generate structured key summaries, bullet points, and sentiment scores for arbitrary text content.",
    headers: [
      { key: "Content-Type", value: "application/json", desc: "JSON body specification" },
      { key: "X-Omni-API-Key", value: "YOUR_KEYRA_API_KEY", desc: "Required API key authentication token" }
    ],
    params: [
      { name: "text", type: "string", required: true, desc: "Text payload to summarize" }
    ],
    snippets: {
      curl: `curl -X POST "http://localhost:3000/api/v1/proxy/ai/summarize" \\
  -H "Content-Type: application/json" \\
  -H "X-Omni-API-Key: YOUR_KEYRA_API_KEY" \\
  -d '{"text": "Keyra allows developers to test multiple API categories with a single key."}'`,
      js: `fetch('http://localhost:3000/api/v1/proxy/ai/summarize', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Omni-API-Key': 'YOUR_KEYRA_API_KEY'
  },
  body: JSON.stringify({ text: "Keyra allows developers to test multiple API categories..." })
})
.then(res => res.json())
.then(data => console.log(data));`,
      python: `import requests

url = "http://localhost:3000/api/v1/proxy/ai/summarize"
headers = {
    "Content-Type": "application/json",
    "X-Omni-API-Key": "YOUR_KEYRA_API_KEY"
}
payload = {"text": "Keyra allows developers to test multiple API categories..."}

response = requests.post(url, headers=headers, json=payload)
print(response.json())`
    },
    sampleResponse: `{
  "status": 200,
  "summary": "Keyra simplifies multi-category API testing through a single unified proxy key.",
  "sentiment": "Positive (0.94)",
  "wordCount": 11,
  "readingTimeSec": 3
}`
  },
  {
    id: "travel",
    name: "IP Geolocation & Metadata API",
    endpoint: "/api/v1/proxy/geo/ip",
    method: "GET",
    description: "Look up IP address geolocation, ISP network info, latitude/longitude, and timezone details.",
    headers: [
      { key: "X-Omni-API-Key", value: "YOUR_KEYRA_API_KEY", desc: "Required API key authentication token" }
    ],
    params: [
      { name: "ip", type: "string", required: false, desc: "Target IP address (defaults to client IP)" }
    ],
    snippets: {
      curl: `curl -X GET "http://localhost:3000/api/v1/proxy/geo/ip?ip=8.8.8.8" \\
  -H "X-Omni-API-Key: YOUR_KEYRA_API_KEY"`,
      js: `fetch('http://localhost:3000/api/v1/proxy/geo/ip?ip=8.8.8.8', {
  headers: {
    'X-Omni-API-Key': 'YOUR_KEYRA_API_KEY'
  }
})
.then(res => res.json())
.then(data => console.log(data));`,
      python: `import requests

url = "http://localhost:3000/api/v1/proxy/geo/ip"
headers = {"X-Omni-API-Key": "YOUR_KEYRA_API_KEY"}
params = {"ip": "8.8.8.8"}

response = requests.get(url, headers=headers, params=params)
print(response.json())`
    },
    sampleResponse: `{
  "status": 200,
  "ip": "8.8.8.8",
  "city": "Mountain View",
  "region": "California",
  "country": "United States",
  "isp": "Google LLC",
  "timezone": "America/Los_Angeles"
}`
  }
];

interface DocsModalProps {
  onClose: () => void;
}

export const DocsModal: React.FC<DocsModalProps> = ({ onClose }) => {
  const [activeCategory, setActiveCategory] = useState<string>("weather");
  const [snippetLang, setSnippetLang] = useState<'curl' | 'js' | 'python'>("js");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const currentCat = DOCS_CATEGORIES.find(c => c.id === activeCategory) || DOCS_CATEGORIES[0];

  const handleCopyCode = () => {
    const textToCopy = currentCat.snippets[snippetLang];
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain custom-scrollbar bg-black/95 backdrop-blur-xl flex justify-center items-start py-8 px-4 sm:px-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass bg-zinc-950/95 max-w-4xl w-full rounded-2xl p-6 sm:p-8 relative border border-white/15 shadow-2xl z-[101] my-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Book size={24} className="text-white" />
            <div>
              <h2 style={{ fontFamily: "'Instrument Serif', serif" }} className="text-3xl text-white font-normal">
                Keyra API Documentation
              </h2>
              <p className="text-white/50 text-xs">Complete endpoint reference, headers, and request snippets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white liquid-glass rounded-full p-2 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Global Auth Header Box */}
        <div className="liquid-glass rounded-xl p-4 mb-6 border border-white/10 bg-black/40">
          <h3 className="text-white font-semibold text-xs uppercase tracking-wider mb-2 flex items-center gap-2">
            <ShieldCheck size={16} className="text-indigo-400" />
            Gateway Authentication
          </h3>
          <p className="text-white/70 text-xs mb-3">
            Include your generated API Key token in the <code className="text-amber-300 bg-white/10 px-1.5 py-0.5 rounded">X-Omni-API-Key</code> request header or as a <code className="text-amber-300 bg-white/10 px-1.5 py-0.5 rounded">?apiKey=</code> URL query parameter.
          </p>
          <div className="bg-black/80 rounded-lg p-3 font-mono text-xs text-amber-300 flex items-center justify-between">
            <span>X-Omni-API-Key: keyra_live_xxxxxxxxxxxxxxxx</span>
            <span className="text-[10px] text-white/40 uppercase">HTTP Header</span>
          </div>
        </div>

        {/* Category Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 custom-scrollbar border-b border-white/10">
          {DOCS_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-white text-black font-semibold shadow-md'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Selected Endpoint Specs */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/40 p-4 rounded-xl border border-white/10">
            <div className="flex items-center gap-3">
              <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${
                currentCat.method === 'POST' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}>
                {currentCat.method}
              </span>
              <span className="font-mono text-sm text-white">{currentCat.endpoint}</span>
            </div>
            <span className="text-white/50 text-xs">{currentCat.description}</span>
          </div>

          {/* Parameters Table */}
          {currentCat.params && currentCat.params.length > 0 && (
            <div>
              <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-2">Request Parameters</h4>
              <div className="liquid-glass rounded-xl overflow-hidden border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 text-white/60">
                    <tr>
                      <th className="py-2.5 px-4">Name</th>
                      <th className="py-2.5 px-4">Type</th>
                      <th className="py-2.5 px-4">Required</th>
                      <th className="py-2.5 px-4">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-white/80">
                    {currentCat.params.map((p, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-4 font-mono text-indigo-300">{p.name}</td>
                        <td className="py-2.5 px-4 font-mono text-white/60">{p.type}</td>
                        <td className="py-2.5 px-4">
                          {p.required ? (
                            <span className="text-rose-300 font-semibold">Yes</span>
                          ) : (
                            <span className="text-white/40">Optional</span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-white/70">{p.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Code Snippets Box */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2">
                <Code size={16} className="text-purple-400" />
                Example Code Snippet
              </h4>

              {/* Language Switcher */}
              <div className="flex items-center gap-1 bg-black/60 p-1 rounded-lg border border-white/10">
                <button
                  onClick={() => setSnippetLang('js')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                    snippetLang === 'js' ? 'bg-white/20 text-white font-semibold' : 'text-white/50 hover:text-white'
                  }`}
                >
                  JavaScript
                </button>
                <button
                  onClick={() => setSnippetLang('curl')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                    snippetLang === 'curl' ? 'bg-white/20 text-white font-semibold' : 'text-white/50 hover:text-white'
                  }`}
                >
                  cURL
                </button>
                <button
                  onClick={() => setSnippetLang('python')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                    snippetLang === 'python' ? 'bg-white/20 text-white font-semibold' : 'text-white/50 hover:text-white'
                  }`}
                >
                  Python
                </button>
              </div>
            </div>

            <div className="relative bg-black/90 rounded-xl p-4 font-mono text-xs border border-white/10 group">
              <button
                onClick={handleCopyCode}
                className="absolute top-3 right-3 liquid-glass p-2 rounded-lg text-white/60 hover:text-white transition-colors cursor-pointer border border-white/10 flex items-center gap-1"
                title="Copy snippet"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-emerald-400" />
                    <span className="text-[10px] text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span className="text-[10px]">Copy</span>
                  </>
                )}
              </button>
              <pre className="text-white/90 overflow-x-auto custom-scrollbar leading-relaxed pr-16">
                {currentCat.snippets[snippetLang]}
              </pre>
            </div>
          </div>

          {/* Sample Response Box */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-2">Example JSON Response</h4>
            <div className="bg-black/90 rounded-xl p-4 font-mono text-xs text-indigo-300 border border-white/10 overflow-x-auto custom-scrollbar">
              <pre>{currentCat.sampleResponse}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
