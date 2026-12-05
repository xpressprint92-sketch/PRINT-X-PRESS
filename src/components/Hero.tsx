import React from 'react';
import {
  MessageCircle,
  ChevronRight,
  Search,
  User,
  Eye,
  Layers,
  Globe,
  CreditCard,
  Box,
  MapPin,
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/printingData';
import { HeroSculptureScene } from './HeroSculptureScene';

interface HeroProps {
  lang: 'en' | 'hi';
  onToggleLang: () => void;
  onRequestQuote: () => void;
  onExploreServices: () => void;
  onOpenSearch: () => void;
  onOpenDashboard: () => void;
  onOpenMockup: () => void;
  onOpenMaterialComp: () => void;
  onOpenVisitingCard: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  lang,
  onToggleLang,
  onRequestQuote,
  onExploreServices,
  onOpenSearch,
  onOpenDashboard,
  onOpenMockup,
  onOpenMaterialComp,
  onOpenVisitingCard,
}) => {
  return (
    <>
      {/* Full-Bleed Architectural 3D Hero Stage (Fits Mobile Portrait & Desktop Windows Smoothly) */}
      <section className="relative min-h-[560px] sm:min-h-[640px] lg:min-h-[min(86svh,800px)] flex items-start sm:items-center overflow-hidden bg-[#ECEEF6]">
        {/* Interactive Procedural PBR Three.js Architectural Terrazzo & Embossed PX Medallion */}
        <HeroSculptureScene />

        {/* Subtle photographic micro-grain for seamless studio realism */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03] mix-blend-multiply"
          style={{
            backgroundImage:
              'radial-gradient(rgba(11,15,25,0.55) 0.5px, transparent 0.5px)',
            backgroundSize: '3px 3px',
          }}
          aria-hidden="true"
        />

        {/* Soft calibrated readability scrim: subtle on desktop left, gentle top fade on mobile */}
        <div
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#ECEEF6]/92 via-[#ECEEF6]/48 to-transparent sm:bg-gradient-to-r sm:from-[#ECEEF6]/90 sm:via-[#ECEEF6]/40 sm:to-transparent sm:w-[58%]"
          aria-hidden="true"
        />

        {/* Foreground Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-8 lg:px-12 pt-24 pb-36 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
          <div className="max-w-lg xl:max-w-xl space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-[#3B4058]">
              <MapPin className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
              <span>Kazipur Gali, Bhikhana Pahari · Patna Press</span>
            </div>

            <h1 className="text-[clamp(2.2rem,7.2vw,4.3rem)] font-extrabold text-[#0B0F19] tracking-[-0.035em] leading-[1.05]">
              {lang === 'en' ? (
                <>
                  Precision Print
                  <br />
                  &amp; 3D Signage
                  <br />
                  Press Studio
                  <br />
                  in Patna.
                </>
              ) : (
                <>
                  पटना का
                  <br />
                  प्रीमियम प्रिंट
                  <br />
                  एवं 3D साइनेज
                  <br />
                  स्टूडियो।
                </>
              )}
            </h1>

            <p className="text-sm sm:text-[17px] text-[#474D66] max-w-md leading-relaxed font-normal">
              {lang === 'en'
                ? 'Factory-direct flex banners, 3D acrylic LED glow signs, eco-solvent vinyl & custom merch crafted on schedule in Bhikhana Pahari.'
                : 'फैक्टरी रेट पर फ्लेक्स बैनर, 3D LED ग्लो साइन बोर्ड, विनाइल और कस्टम मर्चेंडाइज समय पर तैयार करवाएं।'}
            </p>

            {/* Clean Responsive Hero Actions */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={onRequestQuote}
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-bold text-white bg-[#0B0F19] hover:bg-[#6D28D9] rounded-xl shadow-[0_12px_28px_rgba(11,15,25,0.22),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{lang === 'en' ? 'Request Quote' : 'प्रिंट कोटेशन लें'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <a
                href={`https://wa.me/917481068602?text=${encodeURIComponent(
                  lang === 'en'
                    ? 'Hi PRINT X PRESS! I would like to get a quote for printing in Patna.'
                    : 'नमस्ते PRINT X PRESS! मुझे प्रिंटिंग के लिए कोटेशन चाहिए।'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-[#0B0F19] bg-white/95 hover:bg-white rounded-xl shadow-[0_8px_24px_rgba(11,15,25,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] border border-black/5 transition-all whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>{lang === 'en' ? 'WhatsApp Order' : 'व्हाट्सएप ऑर्डर'}</span>
              </a>

              <a
                href="#studio-3d"
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2.5 text-xs font-semibold text-[#3B4058] hover:text-[#6D28D9] transition-colors whitespace-nowrap shrink-0"
              >
                <Box className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? '3D Studio →' : '3D स्टूडियो →'}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Metrics & Quick Workspace Bar */}
      <section className="bg-white/95 backdrop-blur-sm border-y border-[#0B0F19]/8 py-6 sm:py-9">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-6 sm:space-y-7">
          {/* 4-Column Tabular KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 items-center">
            {BUSINESS_INFO.stats.map((stat, idx) => (
              <div key={idx} className="space-y-0.5 sm:space-y-1 min-w-0">
                <div className="text-xl sm:text-3xl font-mono font-extrabold text-[#0B0F19] tabular-nums tracking-tight">
                  {stat.value}
                </div>
                <div className="text-[11px] sm:text-xs text-[#474D66] font-medium truncate">
                  {lang === 'en' ? stat.label : stat.labelHi}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Utility Toolbar (Wraps & Fits Cleanly on Mobile + Desktop) */}
          <div className="bg-[#F3F4FA] border border-[#0B0F19]/8 rounded-2xl p-2 sm:p-2.5 flex flex-wrap items-center justify-between gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={onOpenSearch}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#ECEEF6] border border-[#0B0F19]/6 text-[11px] sm:text-xs font-semibold text-[#0B0F19] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[0_1px_3px_rgba(11,15,25,0.03)]"
              >
                <Search className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>{lang === 'en' ? 'Smart Visual Search' : 'स्मार्ट सर्च'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenMockup}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#ECEEF6] border border-[#0B0F19]/6 text-[11px] sm:text-xs font-medium text-[#33384D] hover:text-[#0B0F19] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="w-3.5 h-3.5 text-[#4F46E5]" />
                <span>{lang === 'en' ? 'Live Mockup' : 'लाइव मॉकअप'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenMaterialComp}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#ECEEF6] border border-[#0B0F19]/6 text-[11px] sm:text-xs font-medium text-[#33384D] hover:text-[#0B0F19] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Layers className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>{lang === 'en' ? 'Material Compare' : 'मटेरियल तुलना'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenVisitingCard}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#ECEEF6] border border-[#0B0F19]/6 text-[11px] sm:text-xs font-medium text-[#33384D] hover:text-[#0B0F19] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <CreditCard className="w-3.5 h-3.5 text-emerald-700" />
                <span>{lang === 'en' ? 'Digital Card' : 'डिजिटल कार्ड'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenDashboard}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#ECEEF6] border border-[#0B0F19]/6 text-[11px] sm:text-xs font-medium text-[#33384D] hover:text-[#0B0F19] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5 text-[#0B0F19]" />
                <span>{lang === 'en' ? 'Customer Portal' : 'कस्टमर पोर्टल'}</span>
              </button>

              <button
                type="button"
                onClick={onExploreServices}
                className="hidden md:inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[#474D66] hover:text-[#6D28D9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{lang === 'en' ? 'Browse Services →' : 'सभी सेवाएं →'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleLang}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#ECEEF6] border border-[#0B0F19]/6 text-[11px] sm:text-xs font-bold text-[#4F46E5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Switch Language"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'हिंदी में देखें' : 'View in English'}</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
};
