import React from 'react';
import { MessageCircle, Phone, FileText, User } from 'lucide-react';
import { BUSINESS_INFO } from '../data/printingData';

interface FloatingWhatsAppBarProps {
  lang: 'en' | 'hi';
  onRequestQuote: () => void;
  onOpenDashboard?: () => void;
}

export const FloatingWhatsAppBar: React.FC<FloatingWhatsAppBarProps> = ({
  lang,
  onRequestQuote,
  onOpenDashboard,
}) => {
  const whatsappUrl = `https://wa.me/917481068602?text=${encodeURIComponent(
    lang === 'en'
      ? 'Hello PRINT X PRESS! I would like to place an order or get a quote.'
      : 'नमस्ते PRINT X PRESS! मुझे प्रिंटिंग के लिए आर्डर या कोटेशन चाहिए।'
  )}`;

  return (
    <>
      {/* Desktop Floating WhatsApp Button (Bottom Right — Quick Rate Calc Removed) */}
      <aside aria-label="Quick contact" className="hidden md:flex fixed bottom-6 right-6 z-40 items-center">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer"
          aria-label="Chat with PRINT X PRESS on WhatsApp"
        >
          <MessageCircle className="w-4 h-4 fill-white" />
          <span>{lang === 'en' ? 'WhatsApp Order' : 'व्हाट्सएप ऑर्डर'}</span>
        </a>
      </aside>

      {/* Mobile Sticky Bottom Bar */}
      <aside
        aria-label="Mobile quick actions"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#0B0F19]/10 px-2.5 py-2 flex items-center justify-between gap-1.5 shadow-[0_-6px_24px_rgba(11,15,25,0.08)]"
      >
        <a
          href={`tel:${BUSINESS_INFO.phonePrimary}`}
          className="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl bg-[#F3F4FA] border border-[#0B0F19]/8 text-[10px] font-semibold text-[#0B0F19] hover:bg-[#ECEEF6]"
        >
          <Phone className="w-3.5 h-3.5 text-[#0B0F19] mb-0.5" />
          <span>{lang === 'en' ? 'Call' : 'कॉल'}</span>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl bg-emerald-600 text-[10px] font-semibold text-white hover:bg-emerald-700"
        >
          <MessageCircle className="w-3.5 h-3.5 text-white mb-0.5" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={onRequestQuote}
          className="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl bg-[#0B0F19] text-[10px] font-semibold text-white cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5 mb-0.5" />
          <span>{lang === 'en' ? 'Quote' : 'कोट'}</span>
        </button>

        {onOpenDashboard && (
          <button
            type="button"
            onClick={onOpenDashboard}
            className="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl bg-[#F3F4FA] border border-[#0B0F19]/8 text-[10px] font-semibold text-[#0B0F19] cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-[#7C3AED] mb-0.5" />
            <span>{lang === 'en' ? 'Portal' : 'पोर्टल'}</span>
          </button>
        )}
      </aside>
    </>
  );
};
