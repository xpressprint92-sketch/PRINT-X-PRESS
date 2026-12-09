import React, { useState } from 'react';
import {
  MessageCircle,
  Send,
  X,
  Sparkles,
  Loader2,
  Calculator,
  FileCheck2,
  PhoneCall,
} from 'lucide-react';
import { BUSINESS_INFO } from '../../data/printingData';
import { usePrintStore } from '../../context/PrintStore';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

export const SmartWhatsAppAssistant: React.FC<{ lang: 'en' | 'hi' }> = ({ lang }) => {
  const { openSmartTool } = usePrintStore();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content:
        lang === 'en'
          ? 'Namaste! I am the PRINT X PRESS Smart Assistant. Ask me about Flex rates (₹12/sq.ft), LED 3D boards (₹180/sq.ft), turnaround time in Patna, or tap below to chat directly on WhatsApp.'
          : 'नमस्ते! मैं प्रिन्ट एक्स प्रेस असिस्टेंट हूँ। फ्लेक्स रेट (₹12/sq.ft), LED 3D बोर्ड (₹180/sq.ft), या डिलीवरी समय के बारे में पूछें या सीधे व्हाट्सएप पर बात करें।',
    },
  ]);

  const quickPrompts =
    lang === 'en'
      ? [
          'Flex vs Star Flex price for 10x4 ft?',
          '3D LED Glow Board rate & time?',
          'What files do you need to print?',
        ]
      : [
          '10x4 फीट फ्लेक्स बोर्ड का कितना रेट होगा?',
          '3D LED ग्लो साइन कितने दिन में बनता है?',
          'प्रिंटिंग के लिए कौन-सी फाइल भेजनी होगी?',
        ];

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const updated = [...messages, { role: 'user' as const, content: trimmed }];
    setMessages(updated);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updated.map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Assistant unavailable');
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.text || 'Please contact +91 74810 68602 on WhatsApp.' },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            err?.message ||
            (lang === 'en'
              ? 'Unable to reach AI desk right now. Click "Open WhatsApp Chat" below to speak directly with our Patna team.'
              : 'AI सेवा अभी व्यस्त है। नीचे दिए गए "व्हाट्सएप पर बात करें" बटन से सीधे जुड़ें।'),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const launchDirectWhatsApp = (customSummary?: string) => {
    const lastUserQuery =
      [...messages].reverse().find((m) => m.role === 'user')?.content ||
      'Flex / Signage Printing Inquiry';
    const text =
      `*PRINT X PRESS Smart Enquiry*\n\n` +
      `Query: ${customSummary || lastUserQuery}\n` +
      `Page: Website Smart Assistant`;
    window.open(
      `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] bg-[#101D38] border border-[#C4CCD8]/35 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#152445] to-[#243C63] px-4 py-3.5 border-b border-[#C4CCD8]/20 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#4388E8] to-[#C4CCD8] flex items-center justify-center text-[#101D38]">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-white tracking-wide">
                  {lang === 'en' ? 'PRINT X PRESS Assistant' : 'प्रिन्ट एक्स प्रेस असिस्टेंट'}
                </h4>
                <span className="text-[10px] text-[#C4CCD8] font-semibold">
                  {lang === 'en' ? 'Rates · Services · WhatsApp Desk' : 'रेट · सेवाएं · व्हाट्सएप सहायता'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-[#C4CCD8] hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Close assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tool Shortcuts */}
          <div className="px-3 py-2 bg-[#152445] border-b border-[#C4CCD8]/15 flex gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                openSmartTool('quote-pdf');
              }}
              className="px-2.5 py-1 rounded-lg bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-[10px] font-bold text-[#C4CCD8] flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <Calculator className="w-3 h-3 text-[#4388E8]" />
              <span>{lang === 'en' ? 'PDF Quote' : 'PDF कोटेशन'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                openSmartTool('file-checker');
              }}
              className="px-2.5 py-1 rounded-lg bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-[10px] font-bold text-[#C4CCD8] flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <FileCheck2 className="w-3 h-3 text-[#4388E8]" />
              <span>{lang === 'en' ? 'Check File' : 'फाइल जाँचें'}</span>
            </button>
            <a
              href={`tel:${BUSINESS_INFO.phonePrimary}`}
              className="px-2.5 py-1 rounded-lg bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-[10px] font-bold text-emerald-300 flex items-center gap-1 whitespace-nowrap"
            >
              <PhoneCall className="w-3 h-3" />
              <span>{BUSINESS_INFO.phoneDisplay}</span>
            </a>
          </div>

          {/* Messages */}
          <div className="p-3.5 space-y-3 overflow-y-auto flex-1 text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#4388E8] text-white font-medium'
                      : 'bg-[#1C3057] border border-[#C4CCD8]/20 text-white/95'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl px-3.5 py-2.5 text-[#C4CCD8] flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4388E8]" />
                  <span>{lang === 'en' ? 'Checking rates...' : 'जानकारी तैयार हो रही है...'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Question Chips */}
          <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto">
            {quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="px-2.5 py-1 rounded-lg bg-[#1C3057] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-[10px] text-[#C4CCD8] whitespace-nowrap cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input + Real WhatsApp Handoff */}
          <div className="p-3 bg-[#152445] border-t border-[#C4CCD8]/20 space-y-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  lang === 'en'
                    ? 'Ask price, GSM, delivery time...'
                    : 'रेट, साइज या समय पूछें...'
                }
                className="flex-1 bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3 py-2 text-xs text-white placeholder:text-[#C4CCD8]/50 focus:outline-none focus:border-[#4388E8]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="px-3 py-2 rounded-xl bg-[#4388E8] hover:bg-[#3472C9] disabled:opacity-50 text-white cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <button
              type="button"
              onClick={() => launchDirectWhatsApp()}
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {lang === 'en'
                  ? 'Continue on Official WhatsApp (+91 74810 68602)'
                  : 'व्हाट्सएप पर सीधे बात करें (+91 74810 68602)'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Concierge Launcher */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-3 rounded-2xl bg-[#1C3057] hover:bg-[#243C63] border border-[#C4CCD8]/40 text-white shadow-2xl flex items-center gap-2.5 transition-all cursor-pointer group"
        aria-label="Open Smart WhatsApp Assistant"
      >
        <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4388E8] to-[#C4CCD8] flex items-center justify-center text-[#101D38]">
          <Sparkles className="w-4 h-4" />
        </span>
        <span className="text-xs font-extrabold tracking-wide hidden sm:inline">
          {lang === 'en' ? 'Smart Print Assistant' : 'स्मार्ट प्रिंट सहायता'}
        </span>
        <span className="text-xs font-extrabold sm:hidden">
          {lang === 'en' ? 'Help & Rates' : 'सहायता'}
        </span>
      </button>
    </div>
  );
};
