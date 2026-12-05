import React, { useState } from 'react';
import { Layers, X } from 'lucide-react';

interface MaterialComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
  onRequestQuote: () => void;
}

const materialsData = [
  {
    name: 'Standard Flex (230 GSM)',
    bestUse: 'Short-term outdoor advertising, event banners, promotional campaigns.',
    durability: '3 to 6 Months',
    appearance: 'Matte/Glossy standard finish',
    usage: 'Outdoor & Indoor',
    price: '₹ (Budget Friendly)',
    recommended: 'Best for bulk event banners.',
  },
  {
    name: 'Star Flex (340 GSM)',
    bestUse: 'Premium shop boards, high-visibility hoardings, frontlit banners.',
    durability: '1 to 2 Years',
    appearance: 'Thick heavy-duty blockout white surface',
    usage: 'Outdoor (Weather Resistant)',
    price: '₹₹ (Moderate)',
    recommended: 'Most popular for shop banners in Patna.',
  },
  {
    name: 'Vinyl / Sticking Print',
    bestUse: 'Glass pasting, vehicle branding, wall graphics, foam board mounting.',
    durability: '1 to 3 Years',
    appearance: 'Smooth self-adhesive vinyl film',
    usage: 'Indoor & Outdoor Glass/Walls',
    price: '₹₹ (Moderate)',
    recommended: 'Best for shop glass and office branding.',
  },
  {
    name: 'ACP & Acrylic Glow Sign',
    bestUse: 'Luxury storefront signboards, 3D illuminated channel lettering.',
    durability: '5+ Years',
    appearance: 'Sleek architectural glossy 3D acrylic illuminated letters',
    usage: 'Permanent Outdoor Storefront',
    price: '₹₹₹ (Premium)',
    recommended: 'Best for branded showrooms and clinics.',
  },
];

export const MaterialComparisonModal: React.FC<MaterialComparisonModalProps> = ({
  isOpen,
  onClose,
  lang,
  onRequestQuote,
}) => {
  const [selectedMat, setSelectedMat] = useState(materialsData[1]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl max-w-4xl w-full p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Close Material Comparison"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 pr-10">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em]">
              <Layers className="w-3.5 h-3.5" />
              <span>Technical Comparison Guide</span>
            </div>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'Professional Material Comparison' : 'व्यावसायिक सामग्री तुलना'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Compare durability, appearance, and price tiers across flex, vinyl, acrylic, and ACP substrates.'
                : 'फ्लेक्स, विनील, ऐक्रेलिक और एसीपी सामग्री की तुलना करें।'}
            </p>
          </div>

          {/* Material Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {materialsData.map((m) => (
              <button
                key={m.name}
                onClick={() => setSelectedMat(m)}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold text-center transition-colors cursor-pointer ${
                  selectedMat.name === m.name
                    ? 'bg-neutral-900 text-white'
                    : 'bg-[#FAFAF9] text-neutral-700 hover:text-neutral-900 border border-neutral-200'
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>

          {/* Material Detail Card */}
          <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-neutral-200">
              <div>
                <span className="text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em]">
                  Selected Specification
                </span>
                <h3 className="text-xl font-extrabold text-neutral-900 mt-1">{selectedMat.name}</h3>
                <p className="text-xs text-neutral-600 mt-1">{selectedMat.recommended}</p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onRequestQuote();
                }}
                className="py-2.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shrink-0"
              >
                Request Quote
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-1">
                <span className="font-bold text-neutral-500 uppercase text-[10px] tracking-wider">
                  Best Use
                </span>
                <p className="text-neutral-900 font-medium leading-relaxed">{selectedMat.bestUse}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-1">
                <span className="font-bold text-neutral-500 uppercase text-[10px] tracking-wider">
                  Outdoor Durability
                </span>
                <p className="text-emerald-700 font-bold">{selectedMat.durability}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-1">
                <span className="font-bold text-neutral-500 uppercase text-[10px] tracking-wider">
                  Appearance
                </span>
                <p className="text-neutral-900 font-medium leading-relaxed">{selectedMat.appearance}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-1">
                <span className="font-bold text-neutral-500 uppercase text-[10px] tracking-wider">
                  Usage Environment
                </span>
                <p className="text-neutral-900 font-medium">{selectedMat.usage}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-1">
                <span className="font-bold text-neutral-500 uppercase text-[10px] tracking-wider">
                  Price Tier
                </span>
                <p className="text-blue-700 font-bold">{selectedMat.price}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
