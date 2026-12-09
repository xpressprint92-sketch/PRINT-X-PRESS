import React from 'react';
import { X } from 'lucide-react';
import { DesignApprovalSystem } from '../platform/DesignApprovalSystem';

interface DesignProofModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const DesignProofModal: React.FC<DesignProofModalProps> = ({ isOpen, onClose, lang }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101D38]/80 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-2xl max-w-5xl w-full p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh] text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-[#C4CCD8] hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close Design Approvals"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 pr-10">
            <span className="text-[11px] font-bold text-[#4388E8] uppercase tracking-[0.16em] block">
              {lang === 'en' ? 'Prepress Sign-Off' : 'ऑनलाइन डिज़ाइन अप्रूवल'}
            </span>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              {lang === 'en' ? 'Design Approval System' : 'डिज़ाइन प्रूफ अप्रूवल सिस्टम'}
            </h2>
          </div>

          <DesignApprovalSystem lang={lang} />
        </div>
      </div>
    </div>
  );
};
