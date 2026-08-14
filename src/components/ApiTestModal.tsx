import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ApiEndpoint, User } from '../types.ts';
import { Check, Copy, Play, X } from 'lucide-react';

interface ApiTestModalProps {
  api: ApiEndpoint;
  user: User | null;
  onClose: () => void;
  onOpenAuth: () => void;
}

export const ApiTestModal: React.FC<ApiTestModalProps> = ({
  api,
  user,
  onClose,
  onOpenAuth,
}) => {
  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [paramInput, setParamInput] = useState('');
  const [copied, setCopied] = useState(false);

  const handleRunTest = async () => {
    setLoading(true);
    setResponse(null);

    try {
      let url = api.endpoint;
      if (api.method === 'GET' && paramInput.trim()) {
        const paramName = api.params?.[0]?.name || 'q';
        url += `?${paramName}=${encodeURIComponent(paramInput.trim())}`;
      }

      const res = await fetch(url, {
        method: api.method,
        headers: { 'Content-Type': 'application/json' },
        ...(api.method === 'POST' ? { body: JSON.stringify({ text: paramInput || 'Keyra developer test' }) } : {}),
      });

      const data = await res.json();
      setResponse(data);
    } catch (err: any) {
      setResponse({ error: 'Request execution failed.', details: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyResponse = () => {
    if (response) {
      navigator.clipboard.writeText(JSON.stringify(response, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain custom-scrollbar bg-black/80 backdrop-blur-md flex justify-center items-start py-8 px-4 sm:px-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass max-w-2xl w-full rounded-2xl p-6 sm:p-8 relative border border-white/10 dark:border-white/10 light:border-slate-200 shadow-2xl z-[101] my-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{api.icon}</span>
            <div>
              <h3 className="text-xl font-semibold text-white">{api.name}</h3>
              <p className="text-xs text-white/50">{api.endpoint}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-white/60 hover:text-white liquid-glass rounded-full p-2"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <div className="space-y-4 mb-6">
          <p className="text-sm text-white/70">{api.description}</p>

          {api.params && api.params.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-white/60 mb-2">
                Parameter: <span className="font-mono text-white/80">{api.params[0].name}</span>
              </label>
              <input
                type="text"
                defaultValue={api.params[0].default}
                placeholder={api.params[0].placeholder}
                onChange={(e) => setParamInput(e.target.value)}
                className="w-full liquid-glass rounded-xl px-4 py-2.5 text-white text-sm outline-none border border-white/10"
              />
            </div>
          )}

          <div className="flex justify-between items-center pt-2">
            <button
              onClick={handleRunTest}
              disabled={loading}
              className="bg-white text-black font-medium rounded-full px-6 py-2.5 text-sm flex items-center gap-2 hover:bg-white/90 active:scale-95 transition-all cursor-pointer shadow-lg"
            >
              <Play size={16} fill="black" />
              <span>{loading ? 'Executing...' : 'Run Request'}</span>
            </button>

            {!user && (
              <button
                onClick={onOpenAuth}
                className="text-xs text-indigo-300 hover:text-indigo-200 underline"
              >
                Get API Key to test in your code →
              </button>
            )}
          </div>
        </div>

        {/* Response Box */}
        {response && (
          <div className="liquid-glass rounded-xl p-4 bg-black/60 border border-white/10 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-emerald-400">Response Payload (200 OK)</span>
              <button
                onClick={handleCopyResponse}
                className="text-xs text-white/60 hover:text-white flex items-center gap-1"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="text-xs font-mono text-white/90 max-h-60 overflow-y-auto overflow-x-auto p-2 bg-black/40 rounded-lg">
              {JSON.stringify(response, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
