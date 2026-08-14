import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What happens when I hit my monthly quota limit?",
    answer: "When your API key reaches its monthly call limit (1,000 for Starter, 15,000 for Pro, 50,000 for Master), gateway requests will return a 429 ERR_QUOTA_EXCEEDED status code with header headers indicating limit reached. You can upgrade your access level tier anytime to instantly restore quota."
  },
  {
    question: "Can I upgrade or downgrade my tier anytime?",
    answer: "Yes! Upgrades take effect immediately, elevating your quota limits and active API key count instantly. Downgrades or cancellations can be triggered anytime with zero lock-in contracts or hidden cancellation fees."
  },
  {
    question: "How do I pass my API key in requests?",
    answer: "You can authenticate requests to any of our proxy endpoints using either the `X-Omni-API-Key` HTTP header (recommended for security) or via the `?apiKey=` query parameter in the request URL."
  },
  {
    question: "What payment methods are supported?",
    answer: "We support all major Indian and international payment channels including Razorpay, UPI (Google Pay, PhonePe, Paytm), Credit/Debit Cards, and Net Banking."
  },
  {
    question: "Is there a free trial for the Master Key tier?",
    answer: "All new accounts start on our perpetual ₹0 Starter Key tier (1,000 requests/month) with zero credit card required. If you require an extended trial for team evaluation, contact our support team."
  },
  {
    question: "Are there any hidden overage fees?",
    answer: "Never. Keyra operates on hard quota limits rather than surprise auto-overage billing. Once you hit your tier quota limit, calls pause until upgraded or reset next month."
  }
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleIndex = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq-section" className="relative py-20 px-4 sm:px-6 z-10">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-white/10 text-xs text-white/70 mb-3">
            <HelpCircle size={14} className="text-amber-400" />
            <span>Got Questions?</span>
          </div>
          <h2
            style={{ fontFamily: "'Instrument Serif', serif" }}
            className="text-4xl sm:text-5xl text-white font-normal"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-white/60 text-sm mt-3 max-w-lg mx-auto">
            Everything you need to know about key limits, proxy routing, and tier billing.
          </p>
        </div>

        <div className="space-y-4">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="liquid-glass rounded-2xl border border-white/10 overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleIndex(idx)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 text-white font-medium text-base hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    size={18}
                    className={`text-white/60 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-white' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 text-white/70 text-sm leading-relaxed border-t border-white/5 pt-3 animate-fade-in">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
