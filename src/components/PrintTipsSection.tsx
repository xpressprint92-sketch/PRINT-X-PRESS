import React from 'react';
import { CheckCircle2, FileCheck, Layers, Maximize, Sliders } from 'lucide-react';
import { SwissParallaxWatermark, SwissParallaxAura, SwissParallaxElement } from './common/SwissParallax';

interface PrintTipsSectionProps {
  lang: 'en' | 'hi';
}

export const PrintTipsSection: React.FC<PrintTipsSectionProps> = ({ lang }) => {
  const tips = [
    {
      icon: <Maximize className="w-5 h-5 text-[#4388E8]" />,
      title: lang === 'en' ? 'Resolution & DPI' : 'रिज़ॉल्यूशन एवं DPI',
      desc: lang === 'en'
        ? 'For sharp, crisp printing, set your design resolution to 300 DPI for visiting cards, letterheads, and brochures. For large flex banners and outdoor hoardings, 150 DPI is ideal.'
        : 'विजिटिंग कार्ड और ब्रोशर के लिए 300 DPI और बड़े फ्लेक्स बैनर के लिए 150 DPI रिज़ॉल्यूशन सेट करें ताकि प्रिंट बिल्कुल साफ़ आए।',
    },
    {
      icon: <Layers className="w-5 h-5 text-emerald-700" />,
      title: lang === 'en' ? 'Bleed Area & Safe Margins' : 'ब्लीड एरिया एवं सेफ मार्जिन',
      desc: lang === 'en'
        ? 'Keep all vital text, phone numbers, and logos at least 0.25 inches (6mm) away from the final cut line. Add 3mm bleed around the edges for clean trimming.'
        : 'सभी महत्वपूर्ण टेक्स्ट और लोगो को कटिंग लाइन से कम से कम 6mm अंदर रखें। सही कटिंग के लिए 3mm का ब्लीड एरिया जोड़ें।',
    },
    {
      icon: <Sliders className="w-5 h-5 text-[#243C63]" />,
      title: lang === 'en' ? 'Color Mode (CMYK)' : 'कलर मोड (CMYK)',
      desc: lang === 'en'
        ? 'Always design and export files in CMYK color mode rather than RGB. RGB colors on screens may appear brighter than actual printed output.'
        : 'फाइल हमेशा RGB की बजाय CMYK कलर मोड में डिजाइन और एक्सपोर्ट करें ताकि स्क्रीन और प्रिंट के रंगों में अंतर न आए।',
    },
    {
      icon: <FileCheck className="w-5 h-5 text-[#101D38]" />,
      title: lang === 'en' ? 'Preferred File Formats' : 'पसंदीदा फ़ाइल फॉर्मेट',
      desc: lang === 'en'
        ? 'PDF (Press Quality) is best. CorelDRAW (.cdr) files must have fonts converted to curves (Ctrl+Q). AI, PSD, and high-res PNG/JPG are also accepted.'
        : 'PDF (प्रेस क्वालिटी) सबसे बेहतरीन है। CorelDRAW (.cdr) फ़ाइल में फॉन्ट को कर्व (Ctrl+Q) करना न भूलें। AI, PSD और JPG भी स्वीकार्य हैं।',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-white border-b border-[#C4CCD8]/60 relative overflow-hidden">
      {/* Swiss Editorial Parallax Watermark & Ambient Aura */}
      <SwissParallaxWatermark text="05" speed={0.16} align="right" />
      <SwissParallaxAura color="rgba(67, 136, 232, 0.05)" size={480} position="top-right" speed={0.08} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5 mb-12">
          <div className="text-[#4388E8] text-xs font-mono font-bold uppercase tracking-widest">
            {lang === 'en' ? '05 · Prepress File Standards' : '05 · डिज़ाइन गाइडलाइंस'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#101D38] tracking-tight text-balance">
            {lang === 'en' ? 'Print Preparation Tips' : 'प्रिंटिंग से पहले आवश्यक टिप्स'}
          </h2>
          <p className="text-sm text-[#243C63]">
            {lang === 'en'
              ? 'Follow these prepress standards to ensure sharp output, true CMYK color fidelity, and zero delays.'
              : 'उत्कृष्ट प्रिंटिंग क्वालिटी और सही रंगों के लिए इन विशेषज्ञ दिशा-निर्देशों का पालन करें।'}
          </p>
        </div>

        {/* Tips Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tips.map((tip, idx) => (
            <div
              key={idx}
              className="bg-[#F3F6FA] border border-[#C4CCD8]/70 hover:border-[#4388E8] rounded-2xl p-6 transition-colors group flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-white border border-[#C4CCD8]/80 flex items-center justify-center shadow-[0_2px_8px_rgba(16,29,56,0.04)]">
                  {tip.icon}
                </div>
                <h3 className="text-lg font-bold text-[#101D38]">
                  {tip.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#243C63] leading-relaxed">
                  {tip.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#C4CCD8]/50 flex items-center gap-2 text-[11px] font-semibold text-[#101D38]">
                <CheckCircle2 className="w-4 h-4 text-[#4388E8]" />
                <span>{lang === 'en' ? 'Studio Prepress Standard' : 'मानक प्रमाणित'}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Pro Tip Callout */}
        <div className="mt-10 bg-[#F3F6FA] border border-[#C4CCD8] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <h4 className="text-base font-bold text-[#101D38]">
              {lang === 'en' ? 'Need help checking your design file?' : 'क्या आपको अपनी डिज़ाइन फ़ाइल चेक करने में सहायता चाहिए?'}
            </h4>
            <p className="text-xs sm:text-sm text-[#243C63]">
              {lang === 'en'
                ? 'Send your CDR, PDF, or PSD file directly on WhatsApp. Our prepress designers verify bleed and DPI for free before printing.'
                : 'अपनी CDR, PDF या PSD फ़ाइल सीधे WhatsApp पर भेजें। हमारे डिज़ाइनर प्रिंटिंग से पहले मुफ्त में जांच करेंगे!'}
            </p>
          </div>
          <a
            href="https://wa.me/917481068602?text=Hi%20Print%20X%20Press,%20I%20want%20you%20to%20check%20my%20design%20file%20for%20printing."
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider transition-colors shrink-0"
          >
            {lang === 'en' ? 'Check File on WhatsApp' : 'WhatsApp पर फाइल भेजें'}
          </a>
        </div>
      </div>
    </section>
  );
};
