import React, { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { FAQ_DATA } from '../data/printingData';

interface FAQSectionProps {
  lang: 'en' | 'hi';
}

export const FAQSection: React.FC<FAQSectionProps> = ({ lang }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggleAccordion = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-16 sm:py-24 bg-white border-b border-[#0B0F19]/8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center space-y-2.5 mb-12">
          <div className="text-xs font-mono font-bold text-[#7C3AED] uppercase tracking-widest">
            {lang === 'en' ? '09 · Frequently Asked Questions' : '09 · पूछे जाने वाले सवाल'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B0F19] tracking-tight text-balance">
            {lang === 'en' ? 'Frequently Asked Questions' : 'अक्सर पूछे जाने वाले सवाल'}
          </h2>
          <p className="text-sm sm:text-base text-[#474D66]">
            {lang === 'en'
              ? 'Answers regarding turnaround times, frame fabrication, delivery across Bihar, and prepress formats.'
              : 'फ्लेक्स प्रिंटिंग, डिजाइनिंग, इंस्टॉलेशन और डिलीवरी से जुड़े सभी सवालों के जवाब।'}
          </p>
        </div>

        {/* Accordion list */}
        <div className="space-y-3">
          {FAQ_DATA.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#0B0F19]/8 bg-[#F3F4FA] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(idx)}
                  className="w-full text-left px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-sm sm:text-base font-bold text-[#0B0F19] hover:text-[#6D28D9] transition-colors cursor-pointer"
                >
                  <span>{lang === 'en' ? item.question : item.questionHi}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[#474D66] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#7C3AED]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 pt-3 text-xs sm:text-sm text-[#474D66] leading-relaxed border-t border-[#0B0F19]/8 bg-white">
                    {lang === 'en' ? item.answer : item.answerHi}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Still have questions prompt */}
        <div className="mt-10 p-6 rounded-2xl bg-[#FAFAF9] border border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h4 className="text-sm font-bold text-neutral-950">
              {lang === 'en' ? 'Still have a specific question?' : 'क्या आपका कोई और सवाल है?'}
            </h4>
            <p className="text-xs text-neutral-600 mt-0.5">
              {lang === 'en'
                ? 'Speak directly with our print technician in Patna.'
                : 'हमारे पटना स्टोर के विशेषज्ञ से सीधे व्हाट्सएप पर बात करें।'}
            </p>
          </div>
          <a
            href="https://wa.me/917481068602"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
};
