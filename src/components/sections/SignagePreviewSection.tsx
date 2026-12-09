import React, { useEffect, useState } from 'react';
import { Camera, SunMoon, Box, MessageCircle } from 'lucide-react';
import { ArSignagePreview } from '../platform/ArSignagePreview';
import { DayNightSignagePreview } from '../platform/DayNightSignagePreview';
import { BUSINESS_INFO } from '../../data/printingData';

interface SignagePreviewSectionProps {
  lang: 'en' | 'hi';
  onOpen3dStudio: () => void;
}

export const SignagePreviewSection: React.FC<SignagePreviewSectionProps> = ({
  lang,
  onOpen3dStudio,
}) => {
  const [previewMode, setPreviewMode] = useState<'ar' | 'daynight'>('ar');

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (detail === 'day-night') setPreviewMode('daynight');
      else if (detail === 'ar-preview') setPreviewMode('ar');
    };
    window.addEventListener('pxp-switch-preview-mode', handler);
    return () => window.removeEventListener('pxp-switch-preview-mode', handler);
  }, []);

  const handleBookSurvey = () => {
    const msg =
      `*Storefront Signage Site Measurement - PRINT X PRESS*\n\n` +
      `I previewed signage on the website and want an on-site storefront inspection in Patna.`;
    window.open(
      `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section
      id="ar-preview"
      className="py-16 sm:py-24 bg-[#101D38] text-white border-t border-[#C4CCD8]/20 relative overflow-hidden"
    >
      <div className="absolute -bottom-36 left-1/4 w-[480px] h-[480px] rounded-full bg-[#4388E8]/12 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
        {/* Independent Header & Mode Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#C4CCD8]/20">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#4388E8]">
              <Camera className="w-4 h-4" />
              <span>05. {lang === 'en' ? 'AR / 3D PREVIEW' : 'AR / 3D प्रिव्यू'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {lang === 'en'
                ? 'Storefront Signage Preview'
                : 'दुकान साइन बोर्ड AR एवं 3D प्रिव्यू'}
            </h2>
            <p className="text-sm text-[#C4CCD8] leading-relaxed">
              {lang === 'en'
                ? 'Position virtual illuminated signage over your real storefront via mobile rear camera AR (with interactive 3D fallback), or test LED brilliance across daylight and deep night street views.'
                : 'मोबाइल कैमरा AR या 3D फ़ॉलबैक द्वारा अपनी दुकान पर लाइव साइन बोर्ड लगाएं, या दिन और रात की रोशनी में LED चमक की तुलना करें।'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Switch between Camera AR / 3D Fallback and Day/Night Simulator */}
            <div className="flex p-1 rounded-xl bg-[#1C3057] border border-[#C4CCD8]/25">
              <button
                type="button"
                onClick={() => setPreviewMode('ar')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'ar'
                    ? 'bg-gradient-to-r from-[#4388E8] to-[#243C63] text-white border border-[#C4CCD8]/35 shadow-sm'
                    : 'text-[#C4CCD8] hover:text-white'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Camera AR & 3D' : 'कैमरा AR व 3D'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('daynight')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  previewMode === 'daynight'
                    ? 'bg-gradient-to-r from-[#4388E8] to-[#243C63] text-white border border-[#C4CCD8]/35 shadow-sm'
                    : 'text-[#C4CCD8] hover:text-white'
                }`}
              >
                <SunMoon className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Day & Night Glow' : 'दिन व रात लाइटिंग'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpen3dStudio}
              className="px-4 py-2.5 rounded-xl bg-[#1C3057] hover:bg-[#243C63] border border-[#C4CCD8]/35 text-xs font-bold text-[#C4CCD8] hover:text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Box className="w-4 h-4 text-[#4388E8]" />
              <span>{lang === 'en' ? '3D Configurator' : '3D स्टूडियो'}</span>
            </button>

            <button
              type="button"
              onClick={handleBookSurvey}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{lang === 'en' ? 'Book Site Visit' : 'साइट विजिट'}</span>
            </button>
          </div>
        </div>

        {/* Active Preview View */}
        {previewMode === 'ar' ? (
          <ArSignagePreview lang={lang} />
        ) : (
          <DayNightSignagePreview lang={lang} />
        )}
      </div>
    </section>
  );
};
