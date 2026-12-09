import React, { useEffect, useRef, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let interactive = false;
    let pressed = false;
    let rafId = 0;

    const tick = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${
          pressed ? 0.75 : 1
        })`;
      }

      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? '1' : '0';
        const scale = pressed ? 0.85 : interactive ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
        ringRef.current.style.borderColor = interactive
          ? 'rgba(196, 204, 216, 0.9)'
          : 'rgba(67, 136, 232, 0.65)';
        ringRef.current.style.backgroundColor = interactive
          ? 'rgba(67, 136, 232, 0.1)'
          : 'transparent';
      }

      rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;

      const el = e.target as HTMLElement | null;
      interactive = Boolean(
        el?.closest('a, button, input, select, textarea, [role="button"], [role="slider"], [data-cursor="interactive"]')
      );
    };

    const onLeave = () => {
      visible = false;
    };

    const onDown = () => {
      pressed = true;
    };

    const onUp = () => {
      pressed = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9998] w-8 h-8 rounded-full border transition-[border-color,background-color,opacity] duration-200 shadow-[0_0_22px_rgba(67,136,232,0.3)]"
        style={{ opacity: 0, willChange: 'transform' }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] w-2 h-2 rounded-full bg-gradient-to-tr from-[#4388E8] to-[#C4CCD8] shadow-[0_0_12px_rgba(67,136,232,0.85)] transition-opacity duration-200"
        style={{ opacity: 0, willChange: 'transform' }}
      />
    </>
  );
};
