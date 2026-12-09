import React from 'react';
import { Calculator, Layers, FileText, ArrowRight } from 'lucide-react';
import { InstantQuotationPdf } from '../platform/InstantQuotationPdf';
import { usePrintStore } from '../../context/PrintStore';

interface InstantQuoteSectionProps {
  lang: 'en' | 'hi';
  onOpenMaterialComp: () => void;
}

export const InstantQuoteSection: React.FC<InstantQuoteSectionProps> = ({
  lang,
  onOpenMaterialComp,
}) => {
  const { openSmartTool } = usePrintStore();

  return (
    <section
      id="instant-quote"
      className="py-16 sm:py-24 bg-[#152445] text-white border-t border-[#C4CCD8]/20 relative overflow-hidden"
    >
      <div className="absolute -bottom-32 right-0 w-[460px] h-[460px] rounded-full bg-[#4388E8]/12 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Asymmetric Header Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6 border-b border-[#C4CCD8]/20">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C4CCD8]">
              <Calculator className="w-4 h-4 text-[#4388E8]" />
              <span>02. {lang === 'en' ? 'QUOTE' : 'कोटेशन जनरेटर'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {lang === 'en'
                ? 'Instant Quotation Generator'
                : 'तुरंत PDF कोटेशन जनरेटर'}
            </h2>
            <p className="text-sm text-[#C4CCD8] leading-relaxed max-w-2xl">
              {lang === 'en'
                ? 'Select your print product, enter width and height in feet, add iron pipe framing or GST if needed, and download an official itemized PDF quotation powered by PRINT X PRESS Patna factory rates.'
                : 'प्रोडक्ट चुनें, लंबाई-चौड़ाई और मात्रा भरें, और पटना फैक्टरी रेट के अनुसार तुरंत आधिकारिक PDF कोटेशन डाउनलोड करें।'}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-2.5">
            <button
              type="button"
              onClick={onOpenMaterialComp}
              className="px-4 py-2.5 rounded-xl bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/35 text-xs font-bold text-[#C4CCD8] hover:text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-4 h-4 text-[#4388E8]" />
              <span>{lang === 'en' ? 'Compare 8 Materials' : '8 मटेरियल की तुलना करें'}</span>
            </button>

            <a
              href="#quote-section"
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] hover:brightness-110 border border-[#C4CCD8]/30 text-xs font-bold text-white flex items-center gap-2 transition-all whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              <span>{lang === 'en' ? 'Upload Artwork Form' : 'आर्डर फॉर्म भरें'}</span>
            </a>

            <button
              type="button"
              onClick={() => openSmartTool('file-checker')}
              className="px-4 py-2.5 rounded-xl bg-[#101D38]/70 hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs font-bold text-[#C4CCD8] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{lang === 'en' ? 'Check File DPI' : 'फाइल जाँच'}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#4388E8]" />
            </button>
          </div>
        </div>

        {/* Reused Instant Quotation PDF Calculator */}
        <InstantQuotationPdf lang={lang} />
      </div>
    </section>
  );
};
