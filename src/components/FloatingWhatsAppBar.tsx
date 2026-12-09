import React from 'react';
import { MessageCircle, Phone, FileText } from 'lucide-react';
import { BUSINESS_INFO } from '../data/printingData';

interface FloatingWhatsAppBarProps {
  lang: 'en' | 'hi';
  onRequestQuote: () => void;
}

export const FloatingWhatsAppBar: React.FC<FloatingWhatsAppBarProps> = ({
  lang,
  onRequestQuote,
}) => {
  const whatsappUrl = `https://wa.me/917481068602?text=${encodeURIComponent(
    lang === 'en'
      ? 'Hello PRINT X PRESS! I would like to place an order or get a quote.'
      : 'नमस्ते PRINT X PRESS! मुझे प्रिंटिंग के लिए आर्डर या कोटेशन चाहिए।'
  )}`;

  return (
    <>
      {/* Mobile Sticky Bottom Bar */}
      <aside
        aria-label="Mobile quick actions"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#C4CCD8] px-2.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-1.5 shadow-[0_-6px_24px_rgba(16,29,56,0.12)]"
      >
        <a
          href={`tel:${BUSINESS_INFO.phonePrimary}`}
          className="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl bg-[#F3F6FA] border border-[#C4CCD8] text-[10px] font-semibold text-[#101D38] hover:bg-[#E4EBF5]"
        >
          <Phone className="w-3.5 h-3.5 text-[#101D38] mb-0.5" />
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
          className="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl bg-[#101D38] hover:bg-[#4388E8] text-[10px] font-semibold text-white cursor-pointer transition-colors"
        >
          <FileText className="w-3.5 h-3.5 mb-0.5" />
          <span>{lang === 'en' ? 'Quote' : 'कोट'}</span>
        </button>
      </aside>
    </>
  );
};
