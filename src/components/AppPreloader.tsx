import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface AppPreloaderProps {
  onComplete: () => void;
}

/**
 * Corporate Navy Blue + Metallic Silver intro logo reveal.
 */
export const AppPreloader: React.FC<AppPreloaderProps> = ({ onComplete }) => {
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nativeBar = document.getElementById('native-loader-bar');
    if (nativeBar) {
      nativeBar.style.width = '100%';
    }

    const nativePreloader = document.getElementById('native-preloader');
    if (nativePreloader) {
      nativePreloader.style.opacity = '0';
      setTimeout(() => nativePreloader.remove(), 140);
    }

    if (reducedMotion) {
      setIsFading(true);
      const t = setTimeout(onComplete, 90);
      return () => clearTimeout(t);
    }

    const fadeTimer = setTimeout(() => {
      setIsFading(true);
    }, 460);

    const doneTimer = setTimeout(() => {
      onComplete();
    }, 760);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={isFading ? { opacity: 0, scale: 1.018 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => {
        setIsFading(true);
        setTimeout(onComplete, 140);
      }}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#101D38] text-white select-none cursor-pointer ${
        isFading ? 'pointer-events-none' : ''
      }`}
      aria-label="PRINT X PRESS Studio Intro"
    >
      {/* Accent Blue & Silver atmospheric spotlight */}
      <motion.div
        initial={{ opacity: 0.25, scale: 0.85 }}
        animate={{ opacity: 0.85, scale: 1.08 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="absolute w-[420px] h-[420px] rounded-full blur-[90px] pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(67,136,232,0.34) 0%, rgba(196,204,216,0.18) 42%, rgba(16,29,56,0) 72%)',
        }}
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(196,204,216,0.75) 0.5px, transparent 0.5px)',
          backgroundSize: '3px 3px',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center space-y-5 px-6 text-center">
        {/* Metallic Silver & Navy Crest */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-24 h-24 flex items-center justify-center"
        >
          <div
            className="absolute inset-0 rounded-full animate-preloader-orbit"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(67,136,232,0.06), rgba(67,136,232,0.8), rgba(196,204,216,0.9), rgba(67,136,232,0.06))',
              maskImage: 'radial-gradient(circle, transparent 60%, black 62%)',
              WebkitMaskImage: 'radial-gradient(circle, transparent 60%, black 62%)',
            }}
          />

          <div className="relative w-20 h-20 rounded-[22px] bg-gradient-to-br from-[#243C63] via-[#17284A] to-[#101D38] shadow-[0_20px_50px_rgba(8,15,30,0.75),0_0_32px_rgba(67,136,232,0.26),inset_0_1px_1px_rgba(196,204,216,0.45)] border border-[#C4CCD8]/40 flex items-center justify-center overflow-hidden">
            <div
              className="absolute inset-0 opacity-90 mix-blend-screen pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 20% 20%, rgba(67,136,232,0.45) 0%, transparent 55%), radial-gradient(circle at 82% 82%, rgba(196,204,216,0.38) 0%, transparent 55%)',
              }}
            />
            <svg
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-11 h-11 relative z-10 drop-shadow-[0_3px_8px_rgba(0,0,0,0.5)]"
            >
              <path d="M5 9V5H9" stroke="rgba(196,204,216,0.85)" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M31 27V31H27" stroke="rgba(196,204,216,0.85)" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M27 5H31V9" stroke="rgba(196,204,216,0.85)" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M5 27H9V31" stroke="rgba(196,204,216,0.85)" strokeWidth="1.4" strokeLinecap="round" />
              <path
                d="M8.0 24.5V10.5H14.8C17.8 10.5 19.6 12.1 19.6 14.7C19.6 17.3 17.8 18.9 14.8 18.9H11.3V24.5H8.0ZM11.3 16.1H14.4C15.8 16.1 16.5 15.4 16.5 14.7C16.5 13.9 15.8 13.3 14.4 13.3H11.3V16.1Z"
                fill="#FFFFFF"
              />
              <path
                d="M19.4 10.5H23.0L25.1 14.8L27.2 10.5H30.6L26.8 17.3L30.7 24.5H27.1L24.9 19.9L22.7 24.5H19.2L23.2 17.2L19.4 10.5Z"
                fill="url(#introNavySilverGrad)"
              />
              <rect x="7" y="28.2" width="5.2" height="2.1" rx="0.6" fill="#4388E8" />
              <rect x="12.6" y="28.2" width="5.2" height="2.1" rx="0.6" fill="#C4CCD8" />
              <rect x="18.2" y="28.2" width="5.2" height="2.1" rx="0.6" fill="#FFFFFF" />
              <rect x="23.8" y="28.2" width="5.2" height="2.1" rx="0.6" fill="#243C63" />
              <defs>
                <linearGradient id="introNavySilverGrad" x1="19.2" y1="10.5" x2="30.7" y2="24.5" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#4388E8" />
                  <stop offset="55%" stopColor="#C4CCD8" />
                  <stop offset="100%" stopColor="#FFFFFF" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-1.5"
        >
          <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-['Bricolage_Grotesque',sans-serif]">
            PRINT{' '}
            <span className="bg-gradient-to-r from-[#4388E8] via-[#C4CCD8] to-[#FFFFFF] bg-clip-text text-transparent">
              X
            </span>{' '}
            PRESS
          </div>
          <p className="text-[10px] font-mono font-semibold tracking-[0.26em] uppercase text-[#C4CCD8]">
            WE TURN IDEAS INTO IMPACT
          </p>
        </motion.div>

        {/* Hairline Accent Blue + Silver illumination sweep */}
        <div className="w-44 h-[2px] bg-[#C4CCD8]/20 rounded-full overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full bg-gradient-to-r from-[#4388E8] via-[#C4CCD8] to-[#FFFFFF] rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
};
