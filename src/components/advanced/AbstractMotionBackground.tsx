import React from 'react';

export const AbstractMotionBackground: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-[-10] overflow-hidden select-none bg-[#F3F6FA]"
      aria-hidden="true"
    >
      {/* Subtle architectural diagonal corporate grid in Accent Blue & Silver */}
      <div
        className="absolute -inset-1/2 opacity-[0.4] rotate-[-28deg]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(67, 136, 232, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(36, 60, 99, 0.05) 1px, transparent 1px)',
          backgroundSize: '140px 140px',
        }}
      />

      {/* Soft corporate navy & silver corner bloom */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 86% 24%, rgba(67, 136, 232, 0.08) 0%, transparent 42%), radial-gradient(circle at 12% 82%, rgba(36, 60, 99, 0.06) 0%, transparent 38%)',
        }}
      />
    </div>
  );
};
