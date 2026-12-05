import React from 'react';
import { Award, X } from 'lucide-react';

interface CustomerLoyaltyModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const CustomerLoyaltyModal: React.FC<CustomerLoyaltyModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Close Loyalty Rewards"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 text-center">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em]">
              <Award className="w-3.5 h-3.5" />
              <span>Rewards Program</span>
            </div>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'PRINT X PRESS Loyalty Club' : 'लॉयल्टी क्लब और रिवार्ड्स'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Earn reward credits on every print order and redeem them on future runs.'
                : 'हर प्रिंट आर्डर पर रिवार्ड पॉइंट अर्जित करें।'}
            </p>
          </div>

          <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-6 text-center space-y-2">
            <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-[0.14em]">
              Available Studio Balance
            </span>
            <div className="text-4xl font-extrabold text-neutral-900 tabular-nums">
              250 <span className="text-sm font-bold text-rose-600">Points</span>
            </div>
            <p className="text-xs text-neutral-600">
              Redeemable for ₹250 instant credit on your next banner, signage, or card order.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <h3 className="font-bold text-neutral-700 uppercase tracking-wider">
              How to earn credits
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAFAF9] border border-neutral-200">
                <span className="text-neutral-800 font-medium">Every ₹100 Spent on Printing</span>
                <span className="font-bold text-emerald-700 tabular-nums">+5 Points</span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAFAF9] border border-neutral-200">
                <span className="text-neutral-800 font-medium">Refer a Friend / Business</span>
                <span className="font-bold text-emerald-700 tabular-nums">+100 Points</span>
              </div>
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAFAF9] border border-neutral-200">
                <span className="text-neutral-800 font-medium">Leave a Verified Review</span>
                <span className="font-bold text-emerald-700 tabular-nums">+50 Points</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
