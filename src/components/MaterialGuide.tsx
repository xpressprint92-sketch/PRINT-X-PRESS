import React from 'react';
import { ShieldCheck, Check, Star } from 'lucide-react';
import { MATERIAL_GUIDE_DATA } from '../data/printingData';

interface MaterialGuideProps {
  lang: 'en' | 'hi';
}

export const MaterialGuide: React.FC<MaterialGuideProps> = ({ lang }) => {
  return (
    <section id="materials" className="py-16 sm:py-24 bg-[#F3F4FA] border-b border-[#0B0F19]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-2.5 mb-12">
          <div className="text-xs font-mono font-bold text-[#7C3AED] uppercase tracking-widest">
            {lang === 'en' ? '04 · Substrate & GSM Specifications' : '04 · मटेरियल एवं जीएसएम गाइड'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B0F19] tracking-tight text-balance">
            {lang === 'en' ? 'Choose the Right Print Material' : 'अपनी जरूरत के अनुसार सही मटेरियल चुनें'}
          </h2>
          <p className="text-sm sm:text-base text-[#474D66]">
            {lang === 'en'
              ? 'Understanding GSM thickness, lifespan, and outdoor weather resistance helps you pick the ideal finish.'
              : 'सामान्य फ्लेक्स, स्टार फ्लेक्स और विनाइल में क्या अंतर है? जानिए ताकि आपके पैसे का पूरा महत्व मिले।'}
          </p>
        </div>

        {/* Material Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MATERIAL_GUIDE_DATA.map((mat, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#0B0F19]/8 rounded-2xl p-6 flex flex-col justify-between hover:border-[#7C3AED]/40 transition-all shadow-[0_6px_24px_rgba(11,15,25,0.03)]"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-[#4F46E5] uppercase tracking-wider">
                      {mat.gsm}
                    </span>
                    <h3 className="text-lg font-bold text-[#0B0F19] mt-0.5">
                      {lang === 'en' ? mat.name : mat.nameHi}
                    </h3>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: mat.recommendationRating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                    ))}
                  </div>
                </div>

                {/* Lifespan metadata */}
                <div className="text-xs font-medium text-[#0B0F19] bg-[#F3F4FA] border border-[#0B0F19]/8 px-3 py-1.5 rounded-lg flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{mat.lifespan}</span>
                </div>

                {/* Best for */}
                <div className="text-xs space-y-1">
                  <div className="text-[#474D66] font-medium">
                    {lang === 'en' ? 'Recommended For:' : 'उपयुक्त किसके लिए:'}
                  </div>
                  <div className="text-[#0B0F19] font-semibold leading-relaxed">
                    {lang === 'en' ? mat.bestFor : mat.bestForHi}
                  </div>
                </div>

                {/* Advantages */}
                <div className="pt-3 border-t border-[#0B0F19]/6 space-y-2 text-xs">
                  {mat.advantages.map((adv, aIdx) => (
                    <div key={aIdx} className="flex items-start gap-2 text-[#474D66]">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{adv}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#0B0F19]/6">
                <a
                  href="#quote-section"
                  className="block text-center text-xs font-bold text-[#7C3AED] hover:text-[#6D28D9] transition-colors"
                >
                  {lang === 'en' ? 'Request Quote for This Material →' : 'इस मटेरियल का कोटेशन लें →'}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
