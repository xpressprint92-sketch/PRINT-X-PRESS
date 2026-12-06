import React, { useEffect, useState } from 'react';

interface AppPreloaderProps {
  onComplete: () => void;
}

export const AppPreloader: React.FC<AppPreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(15);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // Animate native preloader bar if present
    const nativeBar = document.getElementById('native-loader-bar');
    if (nativeBar) {
      nativeBar.style.width = '100%';
    }

    const t1 = setTimeout(() => setProgress(55), 400);
    const t2 = setTimeout(() => setProgress(90), 1200);
    const t3 = setTimeout(() => {
      setProgress(100);
      setIsFading(true);
      const nativePreloader = document.getElementById('native-preloader');
      if (nativePreloader) {
        nativePreloader.style.opacity = '0';
        setTimeout(() => nativePreloader.remove(), 500);
      }
      setTimeout(() => {
        onComplete();
      }, 500);
    }, 2000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  const handleManualEnter = () => {
    setIsFading(true);
    const nativePreloader = document.getElementById('native-preloader');
    if (nativePreloader) {
      nativePreloader.style.opacity = '0';
      setTimeout(() => nativePreloader.remove(), 500);
    }
    setTimeout(() => {
      onComplete();
    }, 400);
  };

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0B0F19] text-white transition-opacity duration-500 ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Background glow radial */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.25)_0%,transparent_70%)] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center space-y-8 max-w-md px-6 text-center">
        {/* CMYK Prism Logo Emblem */}
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#1A2035] to-[#0B0F19] shadow-[0_25px_60px_rgba(0,0,0,0.6),0_0_40px_rgba(124,58,237,0.3)] border border-white/20 flex items-center justify-center relative overflow-hidden animate-bounce-slow">
          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400/30 via-fuchsia-500/30 to-amber-400/30 animate-spin-slow" />
          <svg
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-12 h-12 relative z-10 drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
          >
            <path d="M5 9V5H9" stroke="rgba(255,255,255,0.85)" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M31 27V31H27" stroke="rgba(255,255,255,0.85)" strokeWidth="1.6" strokeLinecap="round" />
            <path
              d="M8.2 25V11H15.0C18.0 11 19.8 12.6 19.8 15.2C19.8 17.8 18.0 19.4 15.0 19.4H11.5V25H8.2ZM11.5 16.6H14.6C16.0 16.6 16.7 15.9 16.7 15.2C16.7 14.4 16.0 13.8 14.6 13.8H11.5V16.6Z"
              fill="#FFFFFF"
            />
            <path
              d="M19.6 11H23.2L25.3 15.3L27.4 11H30.8L27.0 17.8L30.9 25H27.3L25.1 20.4L22.9 25H19.4L23.4 17.7L19.6 11Z"
              fill="url(#preloaderGrad)"
            />
            <defs>
              <linearGradient id="preloaderGrad" x1="19.4" y1="11" x2="30.9" y2="25" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#C084FC" />
                <stop offset="100%" stopColor="#F43F5E" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black tracking-tight text-white">
            PRINT <span className="bg-gradient-to-r from-[#38BDF8] via-[#C084FC] to-[#F43F5E] bg-clip-text text-transparent">X</span> PRESS
          </h1>
          <p className="text-xs font-mono font-bold tracking-[0.2em] uppercase text-white/60">
            Kazipur Gali · Patna Press &amp; 3D Signage Studio
          </p>
        </div>

        {/* Loading Bar */}
        <div className="w-56 h-2 bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#38BDF8] via-[#C084FC] to-[#F43F5E] rounded-full transition-all duration-300 ease-out shadow-[0_0_15px_rgba(192,132,252,0.8)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          onClick={handleManualEnter}
          className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold tracking-wider uppercase text-white/90 border border-white/20 transition-all cursor-pointer shadow-[0_10px_25px_rgba(0,0,0,0.4)]"
        >
          Enter Print Studio →
        </button>
      </div>
    </div>
  );
};
