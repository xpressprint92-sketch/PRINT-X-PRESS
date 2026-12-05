import React, { useState } from 'react';
import { MapPin, CheckCircle2, Truck, Store, X } from 'lucide-react';

interface PincodeCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const PincodeCheckModal: React.FC<PincodeCheckModalProps> = ({ isOpen, onClose, lang }) => {
  const [pincode, setPincode] = useState('800016');
  const [result, setResult] = useState<{ available: boolean; message: string } | null>({
    available: true,
    message:
      'Express Delivery & Shop Pickup Available in Patna (Kazipur, Kankerbagh, Boring Road, Ashok Rajpath & nearby areas).',
  });

  if (!isOpen) return null;

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (cleaned.startsWith('800')) {
      setResult({
        available: true,
        message: `Delivery & Pickup Available for Pincode ${cleaned} (Patna Region — same-day dispatch possible).`,
      });
    } else {
      setResult({
        available: true,
        message: `Pan-Bihar Courier Delivery available for Pincode ${cleaned || '800004'} (3–4 Business Days).`,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Close Pincode Checker"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6 text-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em]">
              <MapPin className="w-3.5 h-3.5" />
              <span>Delivery Checker</span>
            </div>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'Check Pincode Availability' : 'पिनकोड डिलीवरी जांच'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Enter your postal pincode to check local Patna delivery and press pickup.'
                : 'स्थानीय डिलीवरी और स्टोर पिकअप की जाँच करें।'}
            </p>
          </div>

          <form onSubmit={handleCheck} className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter Pincode (e.g. 800016)"
                className="flex-1 bg-[#FAFAF9] border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900 text-xs font-bold tracking-wider placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 tabular-nums"
              />
              <button
                type="submit"
                className="py-3 px-6 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Check
              </button>
            </div>
          </form>

          {result && (
            <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5 text-left space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Service Available</span>
              </div>
              <p className="text-xs text-neutral-700 leading-relaxed">{result.message}</p>
              <div className="pt-3 border-t border-neutral-200 flex items-center justify-between text-[11px] font-medium text-neutral-600">
                <span className="flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-neutral-800" /> Store Pickup
                </span>
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-emerald-600" /> Doorstep Delivery
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
