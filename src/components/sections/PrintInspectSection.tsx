import React from 'react';
import { FileCheck2, PenTool, ShieldCheck } from 'lucide-react';
import { PrintFileChecker } from '../platform/PrintFileChecker';
import { usePrintStore } from '../../context/PrintStore';

export const PrintInspectSection: React.FC<{ lang: 'en' | 'hi' }> = ({ lang }) => {
  const { openSmartTool } = usePrintStore();

  return (
    <section
      id="inspect-files"
      className="py-16 sm:py-24 bg-[#101D38] text-white border-t border-[#C4CCD8]/20 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Independent Technical Header + Action Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#C4CCD8]/20">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#4388E8]">
              <FileCheck2 className="w-4 h-4" />
              <span>03. {lang === 'en' ? 'INSPECT' : 'फाइल निरीक्षण'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {lang === 'en'
                ? 'Print File Inspection Studio'
                : 'प्रिंट फाइल क्वालिटी इंस्पेक्शन'}
            </h2>
            <p className="text-sm text-[#C4CCD8] leading-relaxed">
              {lang === 'en'
                ? 'Verify PDF, PNG, and JPG pixel dimensions, physical aspect ratio, and calculated effective DPI against your target banner, poster, or card size before sending artwork to press.'
                : 'प्रिंटिंग पर भेजने से पहले अपनी PDF, PNG या JPG फाइल का पिक्सेल साइज, अनुपात और DPI स्तर यहीं जांचें।'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openSmartTool('design-editor')}
              className="px-4 py-2.5 rounded-xl bg-[#1C3057] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs font-bold text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <PenTool className="w-4 h-4 text-[#C4CCD8]" />
              <span>{lang === 'en' ? 'Create Layout in Editor' : 'ऑनलाइन एडिटर खोलें'}</span>
            </button>

            <button
              type="button"
              onClick={() => openSmartTool('approvals')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] border border-[#C4CCD8]/35 text-white text-xs font-extrabold flex items-center gap-2 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === 'en' ? 'Proceed to Approvals' : 'अप्रूवल सेक्शन पर जाएं'}</span>
            </button>
          </div>
        </div>

        {/* Clean Concise Spec Callouts (unboxed, non-pill editorial strip) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-2 text-xs">
          <div className="bg-[#1C3057] border border-[#C4CCD8]/20 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <span className="text-[#C4CCD8]">
              {lang === 'en' ? 'Supported Formats' : 'स्वीकृत फॉर्मेट'}
            </span>
            <span className="font-mono font-bold text-white">PDF · PNG · JPG</span>
          </div>
          <div className="bg-[#1C3057] border border-[#C4CCD8]/20 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <span className="text-[#C4CCD8]">
              {lang === 'en' ? 'Local Privacy' : 'सुरक्षित जाँच'}
            </span>
            <span className="font-bold text-emerald-400">
              {lang === 'en' ? 'Checked In-Browser' : 'ब्राउज़र में सुरक्षित'}
            </span>
          </div>
          <div className="bg-[#1C3057] border border-[#C4CCD8]/20 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <span className="text-[#C4CCD8]">
              {lang === 'en' ? 'Manual Prepress' : 'मैनुअल प्रीप्रेस'}
            </span>
            <span className="font-bold text-[#4388E8]">
              {lang === 'en' ? 'CMYK & Bleed Verified' : 'CMYK व ब्लीड जाँच'}
            </span>
          </div>
        </div>

        {/* Reused Print File Checker */}
        <PrintFileChecker lang={lang} />
      </div>
    </section>
  );
};
