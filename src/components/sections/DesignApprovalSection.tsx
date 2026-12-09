import React from 'react';
import { ShieldCheck, ExternalLink, Calculator, Camera } from 'lucide-react';
import { DesignApprovalSystem } from '../platform/DesignApprovalSystem';
import { usePrintStore } from '../../context/PrintStore';

interface DesignApprovalSectionProps {
  lang: 'en' | 'hi';
  onOpenProofModal: () => void;
}

export const DesignApprovalSection: React.FC<DesignApprovalSectionProps> = ({
  lang,
  onOpenProofModal,
}) => {
  const { openSmartTool } = usePrintStore();

  return (
    <section
      id="design-approval"
      className="py-16 sm:py-24 bg-[#152445] text-white border-t border-[#C4CCD8]/20 relative overflow-hidden"
    >
      <div className="absolute -top-28 right-1/3 w-[440px] h-[440px] rounded-full bg-[#4388E8]/10 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Independent Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#C4CCD8]/20">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C4CCD8]">
              <ShieldCheck className="w-4 h-4 text-[#4388E8]" />
              <span>04. {lang === 'en' ? 'APPROVE' : 'डिज़ाइन अप्रूवल'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {lang === 'en'
                ? 'Design Proof & Approval Center'
                : 'डिज़ाइन प्रूफ एवं अप्रूवल केंद्र'}
            </h2>
            <p className="text-sm text-[#C4CCD8] leading-relaxed">
              {lang === 'en'
                ? 'Review layout proofs, verify phone numbers and dimensions, sign off for final production, or submit persistent revision notes directly to our Patna prepress desk.'
                : 'अंतिम छपाई से पहले डिज़ाइन लेआउट, मोबाइल नंबर और साइज की पुष्टि करें, स्वीकृति दें या बदलाव का अनुरोध सेव करें।'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenProofModal}
              className="px-4 py-2.5 rounded-xl bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/35 text-xs font-bold text-[#C4CCD8] hover:text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>{lang === 'en' ? 'Pop-Out Review' : 'अलग विंडो में देखें'}</span>
            </button>

            <button
              type="button"
              onClick={() => openSmartTool('quote-pdf')}
              className="px-4 py-2.5 rounded-xl bg-[#101D38]/70 hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs font-bold text-[#C4CCD8] hover:text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5 text-[#C4CCD8]" />
              <span>{lang === 'en' ? 'Generate Quote PDF' : 'PDF कोटेशन बनाएं'}</span>
            </button>

            <button
              type="button"
              onClick={() => openSmartTool('ar-preview')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] hover:brightness-110 border border-[#C4CCD8]/30 text-xs font-bold text-white flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Preview on Storefront' : 'दुकान पर प्रिव्यू देखें'}</span>
            </button>
          </div>
        </div>

        {/* Reused Persistent Design Approval System */}
        <DesignApprovalSystem lang={lang} />
      </div>
    </section>
  );
};
