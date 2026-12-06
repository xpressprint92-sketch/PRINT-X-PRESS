import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSubtitle = true,
}) => {
  const isLg = size === 'lg';
  const isSm = size === 'sm';

  const iconBox = isSm
    ? 'w-8 h-8 rounded-lg'
    : isLg
    ? 'w-12 h-12 sm:w-14 sm:h-14 rounded-2xl'
    : 'w-10 h-10 sm:w-11 sm:h-11 rounded-xl';

  return (
    <div className="inline-flex items-center gap-3 sm:gap-3.5 whitespace-nowrap shrink-0 select-none group cursor-pointer">
      {/* Hyper-Realistic CMYK-Prism Registration Emblem */}
      <div
        className={`${iconBox} relative bg-gradient-to-br from-[#0B0F19] via-[#1A2035] to-[#0B0F19] shadow-[0_10px_25px_rgba(11,15,25,0.28),inset_0_1px_1px_rgba(255,255,255,0.25)] border border-white/20 flex items-center justify-center overflow-hidden shrink-0 transition-transform duration-300 group-hover:scale-105`}
        aria-hidden="true"
      >
        {/* Specular glass reflection layer */}
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/10 to-transparent opacity-70 pointer-events-none" />

        {/* Dynamic CMYK + Prism Color Bleed Glow */}
        <div
          className="absolute inset-0 opacity-90 mix-blend-screen"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(6, 182, 212, 0.5) 0%, transparent 50%), radial-gradient(circle at 85% 85%, rgba(236, 72, 153, 0.6) 0%, transparent 55%), radial-gradient(circle at 80% 20%, rgba(245, 158, 11, 0.45) 0%, transparent 45%)',
          }}
        />

        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${isSm ? 'w-5 h-5' : isLg ? 'w-8 h-8' : 'w-6 h-6 sm:w-7 sm:h-7'} relative z-10 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]`}
        >
          {/* Registration Crosshair Corner Ticks */}
          <path d="M5 9V5H9" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M31 27V31H27" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M27 5H31V9" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M5 27H9V31" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" strokeLinecap="round" />

          {/* Precision Interlocking P + X */}
          <path
            d="M8.2 25V11H15.0C18.0 11 19.8 12.6 19.8 15.2C19.8 17.8 18.0 19.4 15.0 19.4H11.5V25H8.2ZM11.5 16.6H14.6C16.0 16.6 16.7 15.9 16.7 15.2C16.7 14.4 16.0 13.8 14.6 13.8H11.5V16.6Z"
            fill="#FFFFFF"
          />
          <path
            d="M19.6 11H23.2L25.3 15.3L27.4 11H30.8L27.0 17.8L30.9 25H27.3L25.1 20.4L22.9 25H19.4L23.4 17.7L19.6 11Z"
            fill="url(#pxLogoGrad)"
          />
          <defs>
            <linearGradient id="pxLogoGrad" x1="19.4" y1="11" x2="30.9" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="45%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#F43F5E" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Crisp Typographic Wordmark with Swiss Editorial Tracking */}
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span className={`${isLg ? 'text-2xl sm:text-3xl' : isSm ? 'text-sm' : 'text-base sm:text-lg'} font-black tracking-tight text-[#0B0F19]`}>
            PRINT <span className="bg-gradient-to-r from-[#7C3AED] via-[#EC4899] to-[#F59E0B] bg-clip-text text-transparent">X</span> PRESS
          </span>
          <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#7C3AED]/10 text-[#7C3AED] border border-[#7C3AED]/20 uppercase tracking-widest">
            Patna
          </span>
        </div>
        {showSubtitle && (
          <span className={`${isSm ? 'text-[8px]' : 'text-[10px] sm:text-[11px]'} font-semibold tracking-[0.16em] uppercase text-[#474D66] mt-1`}>
            Factory Direct Flex &amp; 3D Signage
          </span>
        )}
      </div>
    </div>
  );
};
