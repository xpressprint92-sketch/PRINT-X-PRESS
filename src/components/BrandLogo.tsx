import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  variant?: 'dark' | 'light';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSubtitle = true,
  variant = 'light',
}) => {
  const isLg = size === 'lg';
  const isSm = size === 'sm';
  const isDark = variant === 'dark';

  const iconBox = isSm
    ? 'w-7 h-7 sm:w-8 sm:h-8 rounded-lg'
    : isLg
    ? 'w-12 h-12 sm:w-14 sm:h-14 rounded-2xl'
    : 'w-8 h-8 sm:w-10 sm:h-10 rounded-xl';

  return (
    <div className="inline-flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 select-none group cursor-pointer">
      {/* Corporate Navy & Silver Emblem */}
      <div
        className={`${iconBox} relative bg-gradient-to-br from-[#243C63] via-[#162748] to-[#101D38] shadow-[0_10px_28px_rgba(16,29,56,0.42),inset_0_1px_1px_rgba(196,204,216,0.35)] border ${
          isDark ? 'border-[#C4CCD8]/35' : 'border-[#243C63]/30'
        } flex items-center justify-center overflow-hidden shrink-0 transition-transform duration-300 group-hover:scale-105`}
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/10 to-transparent opacity-70 pointer-events-none" />

        {/* Accent Blue & Silver sheen */}
        <div
          className="absolute inset-0 opacity-95 mix-blend-screen pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 18% 22%, rgba(67, 136, 232, 0.55) 0%, transparent 54%), radial-gradient(circle at 84% 82%, rgba(196, 204, 216, 0.48) 0%, transparent 55%)',
          }}
        />

        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${isSm ? 'w-5 h-5' : isLg ? 'w-8 h-8' : 'w-6 h-6 sm:w-7 sm:h-7'} relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]`}
        >
          <path d="M4.5 8.5V4.5H8.5" stroke="rgba(196,204,216,0.85)" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M31.5 27.5V31.5H27.5" stroke="rgba(196,204,216,0.85)" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M27.5 4.5H31.5V8.5" stroke="rgba(196,204,216,0.85)" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M4.5 27.5H8.5V31.5" stroke="rgba(196,204,216,0.85)" strokeWidth="1.4" strokeLinecap="round" />

          <path
            d="M8.0 24.5V10.5H14.8C17.8 10.5 19.6 12.1 19.6 14.7C19.6 17.3 17.8 18.9 14.8 18.9H11.3V24.5H8.0ZM11.3 16.1H14.4C15.8 16.1 16.5 15.4 16.5 14.7C16.5 13.9 15.8 13.3 14.4 13.3H11.3V16.1Z"
            fill="#FFFFFF"
          />
          <path
            d="M19.4 10.5H23.0L25.1 14.8L27.2 10.5H30.6L26.8 17.3L30.7 24.5H27.1L24.9 19.9L22.7 24.5H19.2L23.2 17.2L19.4 10.5Z"
            fill="url(#navySilverXGrad)"
          />

          {/* Bottom 4-Plate Print Calibration Bar in Navy/Silver Spectrum */}
          <rect x="7" y="28.2" width="5.2" height="2.1" rx="0.6" fill="#4388E8" />
          <rect x="12.6" y="28.2" width="5.2" height="2.1" rx="0.6" fill="#C4CCD8" />
          <rect x="18.2" y="28.2" width="5.2" height="2.1" rx="0.6" fill="#FFFFFF" />
          <rect x="23.8" y="28.2" width="5.2" height="2.1" rx="0.6" fill="#243C63" />

          <defs>
            <linearGradient id="navySilverXGrad" x1="19.2" y1="10.5" x2="30.7" y2="24.5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4388E8" />
              <stop offset="52%" stopColor="#C4CCD8" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Wordmark */}
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span
            className={`${
              isLg
                ? 'text-2xl sm:text-3xl'
                : isSm
                ? 'text-xs sm:text-sm'
                : 'text-[13px] sm:text-base lg:text-lg'
            } font-black tracking-tight ${isDark ? 'text-white' : 'text-[#101D38]'}`}
          >
            PRINT{' '}
            <span className="bg-gradient-to-r from-[#4388E8] via-[#9CC2F7] to-[#C4CCD8] bg-clip-text text-transparent">
              X
            </span>{' '}
            PRESS
          </span>

          {/* Crisp 4-dot calibration markers */}
          <span className="hidden sm:inline-flex items-center gap-0.5 ml-0.5" aria-hidden="true">
            <span className="w-1.5 h-1.5 rounded-[2px] bg-[#4388E8]" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-[#C4CCD8]" />
            <span className="w-1.5 h-1.5 rounded-[2px] bg-[#243C63]" />
            <span
              className={`w-1.5 h-1.5 rounded-[2px] ${
                isDark ? 'bg-white/90' : 'bg-[#101D38]'
              }`}
            />
          </span>
        </div>
        {showSubtitle && (
          <span
            className={`hidden sm:inline-block ${
              isSm ? 'text-[8px]' : 'text-[9px] sm:text-[10px]'
            } font-mono font-semibold tracking-[0.16em] uppercase ${
              isDark ? 'text-[#C4CCD8]' : 'text-[#243C63]'
            } mt-0.5`}
          >
            Precision Press · Patna
          </span>
        )}
      </div>
    </div>
  );
};
