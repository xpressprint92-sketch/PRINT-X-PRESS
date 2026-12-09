import React, { useEffect, useRef } from 'react';

interface SwissParallaxWatermarkProps {
  text?: string;
  speed?: number;
  maxOffset?: number;
  className?: string;
  align?: 'right' | 'left' | 'center';
}

/**
 * Shared smoothed rAF loop helper: interpolates GPU translate3d with exponential damping
 * so stepped Windows wheel notches & fast mobile swipes feel glassy-smooth at 60-144Hz,
 * and stops automatically when settled (zero idle CPU).
 */
function attachSmoothedParallax(
  el: HTMLDivElement,
  speed: number,
  maxOffset: number,
  rootMargin: string,
  baseTransform: (offsetPx: number) => string
) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  let isVisible = false;
  let rafId = 0;
  let currentY = 0;
  let targetY = 0;
  let lastTime = performance.now();

  const computeTarget = () => {
    const rect = el.getBoundingClientRect();
    const windowHeight = window.innerHeight || 900;
    const isMobile = (window.innerWidth || 1024) < 640;
    const effectiveSpeed = isMobile ? speed * 0.72 : speed;
    const effectiveMax = isMobile ? maxOffset * 0.65 : maxOffset;
    const elementCenter = rect.top + rect.height / 2;
    const distanceFromCenter = elementCenter - windowHeight / 2;
    targetY = Math.max(-effectiveMax, Math.min(effectiveMax, distanceFromCenter * effectiveSpeed));
  };

  const step = (now: number) => {
    rafId = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Frame-rate-independent exponential smoothing
    const alpha = 1 - Math.exp(-11 * dt);
    currentY += (targetY - currentY) * alpha;

    if (Math.abs(targetY - currentY) < 0.04) {
      currentY = targetY;
      el.style.transform = baseTransform(currentY);
      return;
    }

    el.style.transform = baseTransform(currentY);
    if (isVisible) {
      rafId = requestAnimationFrame(step);
    }
  };

  const triggerUpdate = () => {
    if (!isVisible) return;
    computeTarget();
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isVisible = Boolean(entry?.isIntersecting);
      if (isVisible) {
        computeTarget();
        // Snap immediately on first intersection entry so no initial pop occurs
        currentY = targetY;
        el.style.transform = baseTransform(currentY);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    { rootMargin }
  );

  observer.observe(el);
  window.addEventListener('scroll', triggerUpdate, { passive: true });
  window.addEventListener('resize', triggerUpdate, { passive: true });

  computeTarget();
  currentY = targetY;
  el.style.transform = baseTransform(currentY);

  return () => {
    observer.disconnect();
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', triggerUpdate);
    window.removeEventListener('resize', triggerUpdate);
  };
}

/**
 * Swiss architectural registration marks & hairline crosshair parallax accent.
 */
export const SwissParallaxWatermark: React.FC<SwissParallaxWatermarkProps> = ({
  speed = 0.14,
  maxOffset = 26,
  className = '',
  align = 'right',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const isCenter = align === 'center';
    return attachSmoothedParallax(el, speed, maxOffset, '140px 0px', (y) =>
      isCenter
        ? `translate3d(-50%, ${y.toFixed(2)}px, 0)`
        : `translate3d(0, ${y.toFixed(2)}px, 0)`
    );
  }, [speed, maxOffset, align]);

  const alignClasses =
    align === 'left'
      ? 'left-4 sm:left-8'
      : align === 'center'
      ? 'left-1/2'
      : 'right-4 sm:right-8 lg:right-12';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`absolute top-6 sm:top-10 ${alignClasses} pointer-events-none select-none z-0 ${className}`}
      style={{
        transform: align === 'center' ? 'translate3d(-50%, 0, 0)' : 'translate3d(0, 0, 0)',
        willChange: 'transform',
        backfaceVisibility: 'hidden',
      }}
    >
      {/* Clean Swiss print-press registration crosshair & crop lines (no ghost text) */}
      <svg
        width="76"
        height="76"
        viewBox="0 0 76 76"
        fill="none"
        className="w-12 h-12 sm:w-16 sm:h-16 text-[#101D38]/[0.08]"
      >
        <circle cx="38" cy="38" r="14" stroke="currentColor" strokeWidth="1" />
        <line x1="38" y1="6" x2="38" y2="70" stroke="currentColor" strokeWidth="1" />
        <line x1="6" y1="38" x2="70" y2="38" stroke="currentColor" strokeWidth="1" />
        <path d="M12 22V12H22" stroke="currentColor" strokeWidth="1.2" />
        <path d="M64 54V64H54" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  );
};

interface SwissParallaxElementProps {
  children: React.ReactNode;
  speed?: number;
  maxOffset?: number;
  className?: string;
}

/**
 * Wraps editorial typography/tags with damped GPU vertical parallax depth.
 */
export const SwissParallaxElement: React.FC<SwissParallaxElementProps> = ({
  children,
  speed = -0.06,
  maxOffset = 16,
  className = '',
}) => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;
    return attachSmoothedParallax(
      el,
      speed,
      maxOffset,
      '120px 0px',
      (y) => `translate3d(0, ${y.toFixed(2)}px, 0)`
    );
  }, [speed, maxOffset]);

  return (
    <div
      ref={elementRef}
      className={className}
      style={{
        transform: 'translate3d(0, 0, 0)',
        willChange: 'transform',
        backfaceVisibility: 'hidden',
      }}
    >
      {children}
    </div>
  );
};

interface SwissParallaxAuraProps {
  color?: string;
  size?: number;
  speed?: number;
  maxOffset?: number;
  className?: string;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
}

/**
 * Ambient soft prism glow halo drifting smoothly in section backgrounds via damped GPU transform.
 */
export const SwissParallaxAura: React.FC<SwissParallaxAuraProps> = ({
  color = 'rgba(67, 136, 232, 0.06)',
  size = 460,
  speed = 0.09,
  maxOffset = 26,
  className = '',
  position = 'top-right',
}) => {
  const auraRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = auraRef.current;
    if (!el) return;
    const isCenter = position === 'center';
    return attachSmoothedParallax(el, speed, maxOffset, '160px 0px', (y) =>
      isCenter
        ? `translate3d(-50%, calc(-50% + ${y.toFixed(2)}px), 0)`
        : `translate3d(0, ${y.toFixed(2)}px, 0)`
    );
  }, [speed, maxOffset, position]);

  const posClasses = {
    'top-left': '-top-20 -left-20',
    'top-right': '-top-20 -right-20',
    'bottom-left': '-bottom-20 -left-20',
    'bottom-right': '-bottom-20 -right-20',
    center: 'top-1/2 left-1/2',
  }[position];

  return (
    <div
      ref={auraRef}
      aria-hidden="true"
      className={`absolute ${posClasses} pointer-events-none select-none rounded-full blur-3xl z-0 ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background: `radial-gradient(circle, ${color} 0%, rgba(255,255,255,0) 70%)`,
        transform:
          position === 'center' ? 'translate3d(-50%, -50%, 0)' : 'translate3d(0, 0, 0)',
        willChange: 'transform',
        backfaceVisibility: 'hidden',
      }}
    />
  );
};
