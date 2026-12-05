import React from 'react';

export const AbstractMotionBackground: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-[-10] overflow-hidden select-none bg-[#F3F4FA]"
      aria-hidden="true"
    >
      {/* Subtle diagonal terrazzo-inspired architectural seam grid */}
      <div
        className="absolute -inset-1/2 opacity-[0.45] rotate-[-28deg]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(79, 70, 229, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(79, 70, 229, 0.045) 1px, transparent 1px)',
          backgroundSize: '140px 140px',
        }}
      />

      {/* Soft violet-magenta ambient corner sheen */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 86% 24%, rgba(168, 85, 247, 0.08) 0%, transparent 42%), radial-gradient(circle at 12% 82%, rgba(236, 72, 153, 0.06) 0%, transparent 38%)',
        }}
      />
    </div>
  );
};
