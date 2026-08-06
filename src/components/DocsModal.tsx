import React from 'react';
import { Book, Code, ShieldCheck, X } from 'lucide-react';

interface DocsModalProps {
  onClose: () => void;
}

export const DocsModal: React.FC<DocsModalProps> = ({ onClose }) => {
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain custom-scrollbar bg-black/80 backdrop-blur-md flex justify-center items-start py-8 px-4 sm:px-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass max-w-3xl w-full rounded-2xl p-6 sm:p-8 relative border border-white/10 dark:border-white/10 light:border-slate-200 shadow-2xl z-10 my-auto">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Book size={24} className="text-white" />
            <h2 
              style={{ fontFamily: "'Instrument Serif', serif" }}
              className="text-3xl text-white font-normal"
            >
              Keyra Documentation
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white liquid-glass rounded-full p-2"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-6 text-white/80 text-sm leading-relaxed">
          <section>
            <h3 className="text-white font-semibold text-base mb-2 flex items-center gap-2">
              <ShieldCheck size={18} className="text-indigo-400" />
              1. Authentication Header
            </h3>
            <p className="text-white/60 mb-3">
              All Keyra gateway proxy requests require an API key token. You can pass your key via HTTP request headers or query parameter.
            </p>
            <div className="liquid-glass rounded-xl p-4 bg-black/60 font-mono text-xs text-indigo-300">
              X-Keyra-API-Key: keyra_live_xxxxxxxxxxxxxxxx
            </div>
          </section>

          <section>
            <h3 className="text-white font-semibold text-base mb-2 flex items-center gap-2">
              <Code size={18} className="text-purple-400" />
              2. Quickstart Code Snippet (cURL / Fetch)
            </h3>
            <div className="liquid-glass rounded-xl p-4 bg-black/60 font-mono text-xs text-white/90 space-y-2">
              <div className="text-white/40">// JavaScript Fetch Example</div>
              <div>
                fetch('http://localhost:3000/api/v1/proxy/weather?city=London', &#123;
              </div>
              <div className="pl-4">
                headers: &#123; 'X-Omni-API-Key': 'YOUR_OMNI_API_KEY' &#125;
              </div>
              <div>&#125;).then(res =&gt; res.json()).then(console.log);</div>
            </div>
          </section>

          <section>
            <h3 className="text-white font-semibold text-base mb-2">
              3. Rate Limits & Quotas
            </h3>
            <ul className="list-disc list-inside text-white/60 space-y-1">
              <li><strong className="text-white">Free Tier:</strong> 1,000 requests / day per key</li>
              <li><strong className="text-white">Pro Tier:</strong> 50,000 requests / day per key with SLA response time &lt; 50ms</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
