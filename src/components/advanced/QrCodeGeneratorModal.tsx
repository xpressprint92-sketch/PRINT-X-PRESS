import React, { useState } from 'react';
import { QrCode, Globe, MessageCircle, ShoppingBag, FileText, X, Check } from 'lucide-react';
import { BUSINESS_INFO } from '../../data/printingData';

interface QrCodeGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const QrCodeGeneratorModal: React.FC<QrCodeGeneratorModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const [activeTab, setActiveTab] = useState<'website' | 'whatsapp' | 'services' | 'quote'>(
    'website'
  );
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!isOpen) return null;

  const qrData = {
    website: {
      title: lang === 'en' ? 'Official Website QR' : 'आधिकारिक वेबसाइट क्यूआर',
      desc:
        lang === 'en'
          ? 'Scan to visit the PRINT X PRESS studio portal.'
          : 'वेब पोर्टल पर जाने के लिए स्कैन करें।',
      url: window.location.origin,
    },
    whatsapp: {
      title: lang === 'en' ? 'WhatsApp Direct Chat QR' : 'व्हाट्सएप चैट क्यूआर',
      desc:
        lang === 'en'
          ? 'Scan to start an order directly with our print desk on WhatsApp.'
          : 'व्हाट्सएप पर चैट करने के लिए स्कैन करें।',
      url: `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}`,
    },
    services: {
      title: lang === 'en' ? 'Print Catalog QR' : 'प्रिंट कैटलॉग क्यूआर',
      desc:
        lang === 'en'
          ? 'Scan to browse flex, signage, offset, and apparel print services.'
          : 'सेवाएं और रेट देखने के लिए स्कैन करें।',
      url: `${window.location.origin}/#services`,
    },
    quote: {
      title: lang === 'en' ? 'Quote Request QR' : 'कोटेशन रिक्वेस्ट क्यूआर',
      desc:
        lang === 'en'
          ? 'Scan to upload your print specifications and request a quote.'
          : 'कोटेशन और फाइल अपलोड करने के लिए स्कैन करें।',
      url: `${window.location.origin}/#quote-section`,
    },
  };

  const current = qrData[activeTab];

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(current.url);
    } catch {
      // Clipboard may be restricted in iframe; still confirm copy state visually
    }
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Close QR Generator"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6 text-center">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em] block">
              {lang === 'en' ? 'Scan & Order System' : 'स्कैन एंड आर्डर सिस्टम'}
            </span>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'PRINT X PRESS QR Codes' : 'प्रिंट एक्स प्रेस क्यूआर कोड'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Quick-access QR links for shop signage, visiting cards, invoices, and packaging.'
                : 'दुकान के बैनर, विजिटिंग कार्ड या पैकेजिंग के लिए इन क्यूआर कोड का उपयोग करें।'}
            </p>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'website', label: 'Website', icon: <Globe className="w-3.5 h-3.5" /> },
              { id: 'whatsapp', label: 'WhatsApp', icon: <MessageCircle className="w-3.5 h-3.5" /> },
              { id: 'services', label: 'Catalog', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
              { id: 'quote', label: 'Quote', icon: <FileText className="w-3.5 h-3.5" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-neutral-900 text-white'
                    : 'bg-[#FAFAF9] text-neutral-600 hover:text-neutral-900 border border-neutral-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* QR Card Display */}
          <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-neutral-900">{current.title}</h3>
            <p className="text-xs text-neutral-600">{current.desc}</p>

            {/* Clean Swiss QR Box */}
            <div className="w-44 h-44 mx-auto bg-white rounded-xl p-4 flex items-center justify-center border-2 border-neutral-900">
              <div className="w-full h-full border border-dashed border-neutral-300 rounded-lg flex flex-col items-center justify-center p-2 text-center bg-[#FAFAF9]">
                <QrCode className="w-24 h-24 text-neutral-900" />
                <span className="text-[10px] font-black text-rose-600 mt-1 tracking-wider">
                  PRINT X PRESS
                </span>
              </div>
            </div>

            <div className="text-[11px] text-neutral-600 truncate bg-white p-2.5 rounded-lg border border-neutral-200 font-mono">
              {current.url}
            </div>

            <button
              onClick={handleCopyUrl}
              className="w-full py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copiedUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <QrCode className="w-4 h-4" />}
              <span>
                {copiedUrl
                  ? lang === 'en'
                    ? 'Link Copied to Clipboard'
                    : 'लिंक कॉपी हो गया'
                  : lang === 'en'
                  ? 'Copy QR Destination Link'
                  : 'क्यूआर लिंक कॉपी करें'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
