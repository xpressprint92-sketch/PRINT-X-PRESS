import React from 'react';
import { X } from 'lucide-react';
import { QrCodeStudio } from '../platform/QrCodeStudio';

interface QrCodeGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const QrCodeGeneratorModal: React.FC<QrCodeGeneratorModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101D38]/80 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-2xl max-w-4xl w-full p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh] text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-[#C4CCD8] hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close QR Generator"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 pr-10">
            <span className="text-[11px] font-bold text-[#4388E8] uppercase tracking-[0.16em] block">
              {lang === 'en' ? 'Scan & Connect Studio' : 'स्कैन एंड कनेक्ट स्टूडियो'}
            </span>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">
              {lang === 'en' ? 'QR Code Generator' : 'कस्टम QR कोड जनरेटर'}
            </h2>
          </div>

          <QrCodeStudio lang={lang} />
        </div>
      </div>
    </div>
  );
};
