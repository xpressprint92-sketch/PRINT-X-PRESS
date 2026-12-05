import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  showSubtitle?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSubtitle = false,
}) => {
  const iconBox = size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-9 h-9 sm:w-10 sm:h-10 rounded-xl';

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 select-none">
      {/* Authentic PRINT X PRESS CMYK-Prism Registration Press Emblem */}
      <div
        className={`${iconBox} relative bg-[#0B0F19] shadow-[0_6px_18px_rgba(11,15,25,0.18)] border border-white/15 flex items-center justify-center overflow-hidden shrink-0`}
        aria-hidden="true"
      >
        {/* Subtle CMYK + Prism registration corner sheen */}
        <div
          className="absolute inset-0 opacity-85"
          style={{
            background:
              'radial-gradient(circle at 18% 15%, rgba(6, 182, 212, 0.38) 0%, transparent 48%), radial-gradient(circle at 88% 85%, rgba(236, 72, 153, 0.45) 0%, transparent 52%), radial-gradient(circle at 85% 18%, rgba(245, 158, 11, 0.28) 0%, transparent 42%)',
          }}
        />
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6 sm:w-7 sm:h-7 relative z-10"
        >
          {/* Press registration corner ticks */}
          <path d="M5 9V5H9" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M31 27V31H27" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" strokeLinecap="round" />
          {/* Precision 'P' + 'X' interlocking print mark */}
          <path
            d="M8.5 25V11H15.2C18.1 11 19.9 12.6 19.9 15.2C19.9 17.8 18.1 19.4 15.2 19.4H11.8V25H8.5ZM11.8 16.6H14.8C16.1 16.6 16.8 16.0 16.8 15.2C16.8 14.3 16.1 13.8 14.8 13.8H11.8V16.6Z"
            fill="#FFFFFF"
          />
          <path
            d="M19.8 11H23.4L25.4 15.2L27.5 11H30.8L27.2 17.7L31 25H27.4L25.2 20.5L23.0 25H19.6L23.5 17.8L19.8 11Z"
            fill="url(#pxMarkGrad)"
          />
          <defs>
            <linearGradient id="pxMarkGrad" x1="20" y1="11" x2="31" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="50%" stopColor="#E879F9" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Crisp Typographic Wordmark */}
      <div className="flex flex-col leading-none">
        <span className="text-sm sm:text-base lg:text-[17px] font-extrabold tracking-tight text-[#0B0F19]">
          PRINT <span className="text-[#7C3AED]">X</span> PRESS
        </span>
        {showSubtitle && (
          <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.14em] uppercase text-[#474D66] mt-0.5">
            Patna Press &amp; 3D Signage
          </span>
        )}
      </div>
    </div>
  );
};
