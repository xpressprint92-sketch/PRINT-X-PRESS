import React from 'react';
import {
  PenTool,
  QrCode,
  FileCheck2,
  ShieldCheck,
  Languages,
  ArrowRight,
} from 'lucide-react';
import { OnlineDesignEditor } from '../platform/OnlineDesignEditor';
import { usePrintStore } from '../../context/PrintStore';

interface DesignStudioSectionProps {
  lang: 'en' | 'hi';
  onToggleLang: () => void;
}

export const DesignStudioSection: React.FC<DesignStudioSectionProps> = ({
  lang,
  onToggleLang,
}) => {
  const { setIsQrModalOpen, openSmartTool } = usePrintStore();

  return (
    <section
      id="design-studio"
      className="py-16 sm:py-24 bg-[#101D38] text-white border-t border-[#C4CCD8]/20 relative overflow-hidden"
    >
      <div className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#4388E8]/15 blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Independent Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#C4CCD8]/20">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#4388E8]">
              <PenTool className="w-4 h-4" />
              <span>01. {lang === 'en' ? 'DESIGN' : 'डिज़ाइन स्टूडियो'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {lang === 'en'
                ? 'Online Design Studio'
                : 'ऑनलाइन डिज़ाइन स्टूडियो'}
            </h2>
            <p className="text-sm text-[#C4CCD8] leading-relaxed">
              {lang === 'en'
                ? 'Compose visiting cards, flex banners, posters, and shop signboards directly in your browser. Add custom typography, upload your brand logo, drag layers smoothly, and export print-ready PNG artwork.'
                : 'सीधे ब्राउज़र में विजिटिंग कार्ड, फ्लेक्स बैनर, पोस्टर और साइन बोर्ड तैयार करें। टेक्स्ट जोड़ें, लोगो अपलोड करें और तुरंत PNG फाइल डाउनलोड करें।'}
            </p>
          </div>

          {/* Section Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#1C3057] hover:bg-[#243C63] border border-[#C4CCD8]/35 text-xs font-bold text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <QrCode className="w-4 h-4 text-[#4388E8]" />
              <span>{lang === 'en' ? 'Open QR Studio' : 'QR कोड बनाएं'}</span>
            </button>

            <button
              type="button"
              onClick={() => openSmartTool('file-checker')}
              className="px-4 py-2.5 rounded-xl bg-[#1C3057] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs font-bold text-[#C4CCD8] hover:text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileCheck2 className="w-4 h-4 text-[#4388E8]" />
              <span>{lang === 'en' ? 'Inspect Artwork' : 'फाइल जांचें'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              className="px-3.5 py-2.5 rounded-xl bg-[#243C63]/60 hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs font-semibold text-[#C4CCD8] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Languages className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>
          </div>
        </div>

        {/* Reused Interactive Online Design Editor */}
        <OnlineDesignEditor
          lang={lang}
          onGoToApprovals={() => openSmartTool('approvals')}
        />

        {/* Workflow Next-Step Links */}
        <div className="pt-4 border-t border-[#C4CCD8]/20 flex flex-wrap items-center justify-between gap-4 text-xs text-[#C4CCD8]">
          <span>
            {lang === 'en'
              ? 'Finished your layout? Continue to rate calculation or submit directly for press sign-off.'
              : 'डिज़ाइन तैयार होने के बाद तुरंत कोटेशन निकालें या अप्रूवल के लिए भेजें।'}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openSmartTool('quote-pdf')}
              className="font-bold text-[#C4CCD8] hover:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>{lang === 'en' ? 'Next: Instant PDF Quote' : 'अगला: PDF कोटेशन'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#4388E8]" />
            </button>
            <span className="text-[#C4CCD8]/35" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => openSmartTool('approvals')}
              className="font-bold text-[#4388E8] hover:text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Review Approvals' : 'डिज़ाइन अप्रूवल देखें'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
