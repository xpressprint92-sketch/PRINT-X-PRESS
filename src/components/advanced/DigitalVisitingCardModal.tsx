import React, { useState } from 'react';
import { CreditCard, Phone, MessageCircle, Share2, X } from 'lucide-react';
import { BUSINESS_INFO } from '../../data/printingData';

interface DigitalVisitingCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const DigitalVisitingCardModal: React.FC<DigitalVisitingCardModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const [cardData, setCardData] = useState({
    name: 'Rajesh Kumar',
    businessName: 'Patna Print Hub',
    mobile: BUSINESS_INFO.phonePrimary,
    whatsapp: BUSINESS_INFO.phonePrimary,
    address: 'Kazipur Gali, Patna, Bihar',
    services: 'Flex Banner, Visiting Cards, Glow Signs',
    email: 'contact@patnaprint.com',
  });

  if (!isOpen) return null;

  const handleShare = () => {
    const text =
      `*Digital Visiting Card - ${cardData.businessName}*\n\n` +
      `Name: ${cardData.name}\n` +
      `Mobile: ${cardData.mobile}\n` +
      `Address: ${cardData.address}\n` +
      `Services: ${cardData.services}\n\n` +
      `Created via PRINT X PRESS Digital Card Maker`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Close Digital Card Maker"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 pr-10">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em]">
              <CreditCard className="w-3.5 h-3.5" />
              <span>Digital Business Card</span>
            </div>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'Digital Visiting Card Maker' : 'डिजिटल विज़िटिंग कार्ड मेकर'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Compose and share clean digital visiting cards instantly via WhatsApp.'
                : 'व्हाट्सएप के माध्यम से तुरंत डिजिटल बिजनेस कार्ड बनाएं और साझा करें।'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Form Inputs */}
            <div className="space-y-3 bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-neutral-700">Your Name</label>
                <input
                  type="text"
                  value={cardData.name}
                  onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-neutral-700">Business Name</label>
                <input
                  type="text"
                  value={cardData.businessName}
                  onChange={(e) => setCardData({ ...cardData, businessName: e.target.value })}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-neutral-700">Mobile / WhatsApp Number</label>
                <input
                  type="text"
                  value={cardData.mobile}
                  onChange={(e) => setCardData({ ...cardData, mobile: e.target.value })}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-neutral-700">Address & Location</label>
                <input
                  type="text"
                  value={cardData.address}
                  onChange={(e) => setCardData({ ...cardData, address: e.target.value })}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-neutral-700">Services Offered</label>
                <input
                  type="text"
                  value={cardData.services}
                  onChange={(e) => setCardData({ ...cardData, services: e.target.value })}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>
            </div>

            {/* Digital Card Preview */}
            <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-6 flex flex-col justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                  Live Card Preview
                </span>

                {/* Crisp Editorial Card Graphic */}
                <div className="aspect-[16/10] w-full bg-neutral-900 rounded-xl border border-neutral-800 p-6 mt-3 shadow-lg flex flex-col justify-between text-left relative overflow-hidden">
                  <div className="w-8 h-1 bg-rose-600 rounded-full" />
                  <div>
                    <h3 className="text-lg font-extrabold text-white tracking-tight">
                      {cardData.businessName}
                    </h3>
                    <p className="text-[11px] text-rose-400 font-semibold mt-0.5">
                      {cardData.services}
                    </p>
                  </div>
                  <div className="border-t border-white/15 pt-3">
                    <p className="text-sm font-bold text-white">{cardData.name}</p>
                    <p className="text-[11px] text-neutral-300 mt-0.5">{cardData.mobile}</p>
                    <p className="text-[11px] text-neutral-400">{cardData.address}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2.5 pt-4 border-t border-neutral-200">
                <a
                  href={`tel:${cardData.mobile}`}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs flex items-center justify-center gap-1.5 border border-neutral-300 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-neutral-700" />
                  <span>Call</span>
                </a>
                <a
                  href={`https://wa.me/91${cardData.mobile.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <button
                  onClick={handleShare}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
