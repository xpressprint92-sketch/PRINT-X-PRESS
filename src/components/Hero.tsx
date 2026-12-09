import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {
  ChevronRight,
  Eye,
  Layers,
  Globe,
  CreditCard,
  MapPin,
  Phone,
  Clock,
  ArrowDownRight,
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/printingData';
import { HeroSculptureScene } from './HeroSculptureScene';
import {
  SwissParallaxWatermark,
  SwissParallaxElement,
} from './common/SwissParallax';

interface HeroProps {
  lang: 'en' | 'hi';
  onToggleLang: () => void;
  onRequestQuote: () => void;
  onExploreServices: () => void;
  onOpenMockup: () => void;
  onOpenMaterialComp: () => void;
  onOpenVisitingCard: () => void;
}

const ROTATING_SERVICES = [
  '3D LED GLOW SIGNAGE',
  'ACRYLIC LETTERS',
  'FLEX PRINTING ROLLS',
  'ACP SIGN BOARDS',
  'LUXURY VISITING CARDS',
];

function isPressOpenInPatna(): boolean {
  const now = new Date();
  const istMinutes = (now.getUTCHours() * 60 + now.getUTCMinutes() + 330) % 1440;
  return istMinutes >= 9 * 60 && istMinutes < 21 * 60;
}

interface MagneticActionProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

const MagneticButton: React.FC<MagneticActionProps> = ({
  children,
  onClick,
  className = '',
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || !ref.current) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
    x.set(Math.max(-7, Math.min(7, offsetX)));
    y.set(Math.max(-5, Math.min(5, offsetY)));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      whileTap={prefersReduced ? undefined : { scale: 0.98 }}
      className={className}
    >
      {children}
    </motion.button>
  );
};

export const Hero: React.FC<HeroProps> = ({
  lang,
  onToggleLang,
  onRequestQuote,
  onExploreServices,
  onOpenMockup,
  onOpenMaterialComp,
  onOpenVisitingCard,
}) => {
  const openNow = isPressOpenInPatna();
  const prefersReduced = useReducedMotion();
  const [serviceIndex, setServiceIndex] = useState(0);

  useEffect(() => {
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setServiceIndex((prev) => (prev + 1) % ROTATING_SERVICES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [prefersReduced]);

  return (
    <>
      {/* AICM-Inspired Minimal White & Light-Lavender 3D Geometric Sculpture Hero */}
      <section className="relative min-h-[min(96svh,720px)] sm:min-h-[640px] lg:min-h-[min(92svh,850px)] flex items-start sm:items-center overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#F7F5FF] to-[#EDE9FE] text-[#101D38]">
        {/* Purple, Violet & Electric-Blue Ambient Light Reflections */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 72% 46%, rgba(139, 92, 246, 0.2) 0%, rgba(67, 136, 232, 0.14) 32%, rgba(247, 245, 255, 0) 64%), radial-gradient(circle at 20% 24%, rgba(196, 181, 253, 0.22) 0%, transparent 48%)',
          }}
          aria-hidden="true"
        />

        {/* Animated Soft Lavender-Blue Light Sweep */}
        <div
          className="hidden sm:block absolute -top-24 right-[14%] w-[560px] h-[250px] rotate-[-20deg] rounded-full blur-[95px] pointer-events-none animate-ember-sweep"
          style={{
            background:
              'linear-gradient(90deg, rgba(139,92,246,0) 0%, rgba(139,92,246,0.24) 48%, rgba(67,136,232,0.22) 78%, rgba(139,92,246,0) 100%)',
          }}
          aria-hidden="true"
        />

        <SwissParallaxWatermark
          speed={0.11}
          maxOffset={24}
          align="right"
          className="opacity-70"
        />

        {/* Abstract 3D Translucent Glass & LED Acrylic Signage Sculpture */}
        <HeroSculptureScene />

        {/* Soft Left/Top Readability Scrim over Light-Lavender Backdrop */}
        <div
          className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#FFFFFF]/94 via-[#F7F5FF]/80 via-[46%] to-transparent sm:bg-gradient-to-r sm:from-[#FFFFFF]/94 sm:via-[#F7F5FF]/78 sm:to-transparent sm:w-[66%] xl:w-[56%]"
          aria-hidden="true"
        />

        {/* Bottom Hairline Seam */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px pointer-events-none bg-gradient-to-r from-transparent via-[#8B5CF6]/30 to-transparent"
          aria-hidden="true"
        />

        {/* Foreground Typography & CTA Stage */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-8 lg:px-12 pt-24 pb-60 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20">
          <SwissParallaxElement speed={-0.045} maxOffset={14}>
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl xl:max-w-[650px] space-y-4 sm:space-y-5"
            >
              {/* Brand Eyebrow, Location & Daily Hours Row (Clean Unboxed Metadata) */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] sm:text-xs font-medium text-[#243C63]">
                <span className="font-mono font-bold tracking-[0.18em] uppercase text-[#101D38]">
                  PRINT X PRESS
                </span>
                <span aria-hidden="true" className="text-[#8B5CF6]/55">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                  <span>Near Shankar Press, Kazipur Naya Tola, Patna</span>
                </span>
                <span aria-hidden="true" className="text-[#243C63]/35 hidden sm:inline">
                  |
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#101D38]">
                  <Clock className="w-3.5 h-3.5 text-[#4388E8] shrink-0" />
                  <span className="font-mono text-[11px] font-semibold tabular-nums">
                    {lang === 'en'
                      ? openNow
                        ? 'Open Now · 9 AM – 9 PM Daily'
                        : 'Mon–Sun · 9:00 AM – 9:00 PM'
                      : openNow
                      ? 'अभी खुला · सुबह 9 – रात 9 बजे'
                      : 'सोम–रवि · सुबह 9 – रात 9 बजे'}
                  </span>
                </span>
              </div>

              {/* Bold Editorial Headline */}
              <div className="space-y-2.5">
                <h1 className="text-[clamp(2.35rem,5.8vw,4.75rem)] font-black tracking-[-0.035em] leading-[0.98] text-balance select-none text-[#101D38]">
                  <span>
                    {lang === 'en' ? 'WE TURN IDEAS INTO ' : 'हम आपके विचारों को '}
                  </span>
                  <span className="bg-gradient-to-r from-[#7C3AED] via-[#5B5CF6] to-[#4388E8] bg-clip-text text-transparent">
                    {lang === 'en' ? 'IMPACT.' : 'प्रभावशाली पहचान देते हैं।'}
                  </span>
                </h1>
              </div>

              {/* Restored Supporting Subheadline */}
              <p className="text-sm sm:text-base lg:text-lg text-[#243C63] max-w-xl leading-relaxed font-medium">
                {lang === 'en'
                  ? 'Your Complete Printing, Signage & Branding Partner in Patna.'
                  : 'पटना में आपका संपूर्ण प्रिंटिंग, 3D साइनेज और ब्रांडिंग पार्टनर।'}
              </p>

              {/* Animated Capability Ticker */}
              <div className="flex items-center gap-3 pt-0.5">
                <span className="font-mono text-[11px] font-bold text-[#7C3AED] tabular-nums tracking-wider">
                  {String(serviceIndex + 1).padStart(2, '0')} / 05
                </span>
                <span className="w-6 h-px bg-gradient-to-r from-[#7C3AED] to-[#4388E8]/50" />
                <div className="relative h-6 overflow-hidden flex items-center min-w-[220px] sm:min-w-[260px]">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={ROTATING_SERVICES[serviceIndex]}
                      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                      className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.16em] text-[#101D38] uppercase"
                    >
                      {ROTATING_SERVICES[serviceIndex]}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              {/* Dual Magnetic CTA Buttons + Direct Phone */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
                <MagneticButton
                  onClick={onExploreServices}
                  className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 text-xs sm:text-sm font-bold tracking-wide text-white bg-gradient-to-r from-[#101D38] via-[#243C63] to-[#4388E8] border border-white/25 hover:brightness-110 rounded-xl shadow-[0_14px_34px_rgba(67,136,232,0.28),0_6px_16px_rgba(124,58,237,0.18)] hover:shadow-[0_18px_40px_rgba(124,58,237,0.3)] transition-[filter,box-shadow] duration-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{lang === 'en' ? 'Explore Services' : 'हमारी सेवाएं देखें'}</span>
                  <ArrowDownRight className="w-4 h-4" />
                </MagneticButton>

                <MagneticButton
                  onClick={onRequestQuote}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 text-xs sm:text-sm font-bold tracking-wide text-[#101D38] bg-white/85 hover:bg-white border border-[#C4CCD8] hover:border-[#7C3AED]/60 backdrop-blur-md rounded-xl shadow-[0_10px_28px_rgba(124,58,237,0.1)] transition-[background-color,border-color,box-shadow] duration-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{lang === 'en' ? 'Get Instant Quote' : 'मुफ्त कोटेशन लें'}</span>
                  <ChevronRight className="w-4 h-4 text-[#7C3AED]" />
                </MagneticButton>

                <a
                  href="tel:+917481068602"
                  className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-2 text-xs font-semibold text-[#243C63] hover:text-[#101D38] transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="w-3.5 h-3.5 text-[#4388E8]" />
                  <span className="font-mono tabular-nums">+91 74810 68602</span>
                </a>
              </div>
            </motion.div>
          </SwissParallaxElement>
        </div>
      </section>

      {/* Corporate Navy KPI Strip & Studio Workspace Bar (Navy Blue + Silver Brand Continuity) */}
      <section className="bg-[#152445] text-white border-b border-[#C4CCD8]/20 py-6 sm:py-8 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 space-y-5 sm:space-y-6">
          {/* 4-Column Tabular KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-0 lg:divide-x lg:divide-[#C4CCD8]/20 items-center">
            {BUSINESS_INFO.stats.map((stat, idx) => (
              <div key={idx} className="space-y-0.5 sm:space-y-1 min-w-0 lg:px-8 first:lg:pl-0 last:lg:pr-0">
                <div className="text-xl sm:text-3xl font-mono font-extrabold bg-gradient-to-r from-white via-[#F3F6FA] to-[#C4CCD8] bg-clip-text text-transparent tabular-nums tracking-tight">
                  {stat.value}
                </div>
                <div className="text-[11px] sm:text-xs text-[#C4CCD8]/85 font-medium truncate">
                  {lang === 'en' ? stat.label : stat.labelHi}
                </div>
              </div>
            ))}
          </div>

          {/* Sleek Corporate Navy Glassmorphic Interactive Toolbar */}
          <div className="bg-[#243C63]/55 border border-[#C4CCD8]/20 rounded-2xl p-2 sm:p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 backdrop-blur-md">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 sm:py-0 sm:flex-wrap w-full sm:w-auto -mx-1 px-1 sm:mx-0 sm:px-0">
              <button
                type="button"
                onClick={onOpenMockup}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#101D38]/70 hover:bg-[#243C63] border border-[#C4CCD8]/25 text-[11px] sm:text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Eye className="w-3.5 h-3.5 text-[#4388E8]" />
                <span>{lang === 'en' ? 'Live Mockup' : 'लाइव मॉकअप'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenMaterialComp}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#101D38]/70 hover:bg-[#243C63] border border-[#C4CCD8]/25 text-[11px] sm:text-xs font-medium text-[#C4CCD8] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Layers className="w-3.5 h-3.5 text-[#C4CCD8]" />
                <span>{lang === 'en' ? 'Material Compare' : 'मटेरियल तुलना'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenVisitingCard}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#101D38]/70 hover:bg-[#243C63] border border-[#C4CCD8]/25 text-[11px] sm:text-xs font-medium text-[#C4CCD8] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <CreditCard className="w-3.5 h-3.5 text-[#4388E8]" />
                <span>{lang === 'en' ? 'Digital Card' : 'डिजिटल कार्ड'}</span>
              </button>

              <button
                type="button"
                onClick={onExploreServices}
                className="hidden md:inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[#C4CCD8] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{lang === 'en' ? 'Browse Services →' : 'सभी सेवाएं →'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleLang}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#4388E8]/20 hover:bg-[#4388E8]/35 border border-[#C4CCD8]/30 text-[11px] sm:text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 self-end sm:self-auto w-full sm:w-auto"
              title="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#C4CCD8]" />
              <span>{lang === 'en' ? 'हिंदी में देखें' : 'View in English'}</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
};
