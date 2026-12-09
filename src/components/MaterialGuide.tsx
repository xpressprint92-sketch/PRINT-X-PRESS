import React from 'react';
import { ShieldCheck, Check, Star } from 'lucide-react';
import { MATERIAL_GUIDE_DATA } from '../data/printingData';
import { SwissParallaxWatermark, SwissParallaxAura } from './common/SwissParallax';
import { TiltCard } from './common/TiltCard';

interface MaterialGuideProps {
  lang: 'en' | 'hi';
}

export const MaterialGuide: React.FC<MaterialGuideProps> = ({ lang }) => {
  return (
    <section id="materials" className="py-16 sm:py-24 bg-[#F3F6FA] border-b border-[#C4CCD8]/60 relative overflow-hidden">
      {/* Swiss Editorial Parallax Watermark & Ambient Aura */}
      <SwissParallaxWatermark text="04" speed={0.17} align="left" />
      <SwissParallaxAura color="rgba(67, 136, 232, 0.06)" size={500} position="top-right" speed={0.11} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-2.5 mb-12">
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs font-mono font-bold text-[#4388E8] uppercase tracking-widest">
              {lang === 'en' ? '04 · Substrate & GSM Specifications' : '04 · मटेरियल एवं जीएसएम गाइड'}
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#101D38] tracking-tight text-balance">
            {lang === 'en' ? 'Choose the Right Print Material' : 'अपनी जरूरत के अनुसार सही मटेरियल चुनें'}
          </h2>
          <p className="text-sm sm:text-base text-[#243C63]">
            {lang === 'en'
              ? 'Understanding GSM thickness, lifespan, and outdoor weather resistance helps you pick the ideal finish.'
              : 'सामान्य फ्लेक्स, स्टार फ्लेक्स और विनाइल में क्या अंतर है? जानिए ताकि आपके पैसे का पूरा महत्व मिले।'}
          </p>
        </div>

        {/* Material Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MATERIAL_GUIDE_DATA.map((mat, idx) => (
            <TiltCard
              key={idx}
              className="bg-white border border-[#C4CCD8]/70 rounded-2xl p-6 flex flex-col justify-between hover:border-[#4388E8] transition-colors duration-200 shadow-[0_6px_24px_rgba(16,29,56,0.05)] hover:shadow-[0_18px_38px_rgba(16,29,56,0.11)]"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-[#4388E8] uppercase tracking-wider">
                      {mat.gsm}
                    </span>
                    <h3 className="text-lg font-bold text-[#101D38] mt-0.5">
                      {lang === 'en' ? mat.name : mat.nameHi}
                    </h3>
                  </div>
                  <div className="flex items-center gap-0.5 text-[#4388E8]">
                    {Array.from({ length: mat.recommendationRating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#4388E8]" />
                    ))}
                  </div>
                </div>

                {/* Lifespan metadata */}
                <div className="text-xs font-medium text-[#101D38] bg-[#F3F6FA] border border-[#C4CCD8]/60 px-3 py-1.5 rounded-lg flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{mat.lifespan}</span>
                </div>

                {/* Best for */}
                <div className="text-xs space-y-1">
                  <div className="text-[#243C63] font-medium">
                    {lang === 'en' ? 'Recommended For:' : 'उपयुक्त किसके लिए:'}
                  </div>
                  <div className="text-[#101D38] font-semibold leading-relaxed">
                    {lang === 'en' ? mat.bestFor : mat.bestForHi}
                  </div>
                </div>

                {/* Advantages */}
                <div className="pt-3 border-t border-[#C4CCD8]/40 space-y-2 text-xs">
                  {mat.advantages.map((adv, aIdx) => (
                    <div key={aIdx} className="flex items-start gap-2 text-[#243C63]">
                      <Check className="w-3.5 h-3.5 text-[#4388E8] shrink-0 mt-0.5" />
                      <span>{adv}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#C4CCD8]/40">
                <a
                  href="#quote-section"
                  className="block text-center text-xs font-bold text-[#4388E8] hover:text-[#101D38] transition-colors"
                >
                  {lang === 'en' ? 'Request Quote for This Material →' : 'इस मटेरियल का कोटेशन लें →'}
                </a>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
};
