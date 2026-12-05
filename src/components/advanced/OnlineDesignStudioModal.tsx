import React, { useState } from 'react';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Save,
  ShoppingBag,
  X,
  MessageCircle,
  Check,
} from 'lucide-react';
import { usePrintStore } from '../../context/PrintStore';
import { BUSINESS_INFO } from '../../data/printingData';

interface OnlineDesignStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const OnlineDesignStudioModal: React.FC<OnlineDesignStudioModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const { addOrder } = usePrintStore();
  const [productType, setProductType] = useState<
    'Visiting Card' | 'Poster' | 'Invitation Card' | 'Banner'
  >('Visiting Card');
  const [customText, setCustomText] = useState('PRINT X PRESS · Patna');
  const [fontFamily, setFontFamily] = useState('font-sans');
  const [textColor, setTextColor] = useState('#ffffff');
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right'>('center');
  const [bgColor, setBgColor] = useState('#111827');
  const [whatsappUrlReady, setWhatsappUrlReady] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const handleSaveDraft = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleOrderThisDesign = () => {
    const orderId = `XP-DES-${Math.floor(1000 + Math.random() * 9000)}`;
    addOrder({
      orderId,
      product: `Custom Designed ${productType}`,
      size: productType === 'Visiting Card' ? '3.5 x 2 inch' : 'Standard Custom',
      quantity: '100 pcs',
      material: 'Standard Premium Stock',
      finishing: 'Matte Lamination',
      amount: 499,
      status: 'Order Received',
      customerName: 'Studio Customer',
      mobile: '9876543210',
      paymentStatus: 'Pending',
      readinessScore: 98,
    });

    const msg =
      `*New Online Studio Order - PRINT X PRESS*\n\n` +
      `Product: Custom ${productType}\n` +
      `Design Text: "${customText}"\n` +
      `Order ID: ${orderId}\n` +
      `Font: ${fontFamily} | Color: ${textColor} | BG: ${bgColor}\n\n` +
      `Created via Online Layout Studio`;

    const url = `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`;
    setWhatsappUrlReady(url);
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
        className="bg-white border border-neutral-200 rounded-2xl max-w-4xl w-full p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Close Design Studio"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 pr-10">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em] block">
              {lang === 'en' ? 'Layout Proofing Studio' : 'ऑनलाइन डिज़ाइन स्टूडियो'}
            </span>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'Create Custom Print Layout' : 'कस्टम प्रिंट लेआउट बनाएं'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Compose typography, alignment, and palette swatches for cards, posters, or banners.'
                : 'तुरंत विज़िटिंग कार्ड या बैनर लेआउट तैयार करें और ऑर्डर भेजें।'}
            </p>
          </div>

          {/* Product Selector */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {(['Visiting Card', 'Poster', 'Invitation Card', 'Banner'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setProductType(p)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  productType === p
                    ? 'bg-neutral-900 text-white'
                    : 'bg-[#FAFAF9] text-neutral-700 hover:text-neutral-900 border border-neutral-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Editor Controls */}
            <div className="space-y-4 bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5">
              <h3 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                Layout Controls
              </h3>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-neutral-600">
                  Headline Text
                </label>
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-neutral-900 text-xs focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-neutral-600">
                  Font Family
                </label>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-3 py-2 text-neutral-900 text-xs focus:outline-none focus:border-neutral-900"
                >
                  <option value="font-sans">Swiss Geometric Sans</option>
                  <option value="font-serif">Editorial Serif</option>
                  <option value="font-mono">Technical Mono</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-neutral-600">
                    Ink Color
                  </label>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-full h-9 bg-white border border-neutral-300 rounded-xl p-1 cursor-pointer"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-neutral-600">
                    Card Surface
                  </label>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-full h-9 bg-white border border-neutral-300 rounded-xl p-1 cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-neutral-600">
                  Text Alignment
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTextAlign('left')}
                    aria-label="Align Left"
                    className={`flex-1 p-2 rounded-lg bg-white border text-neutral-800 flex justify-center cursor-pointer ${
                      textAlign === 'left' ? 'border-neutral-900 ring-1 ring-neutral-900' : 'border-neutral-300'
                    }`}
                  >
                    <AlignLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setTextAlign('center')}
                    aria-label="Align Center"
                    className={`flex-1 p-2 rounded-lg bg-white border text-neutral-800 flex justify-center cursor-pointer ${
                      textAlign === 'center' ? 'border-neutral-900 ring-1 ring-neutral-900' : 'border-neutral-300'
                    }`}
                  >
                    <AlignCenter className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setTextAlign('right')}
                    aria-label="Align Right"
                    className={`flex-1 p-2 rounded-lg bg-white border text-neutral-800 flex justify-center cursor-pointer ${
                      textAlign === 'right' ? 'border-neutral-900 ring-1 ring-neutral-900' : 'border-neutral-300'
                    }`}
                  >
                    <AlignRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Live Canvas Preview */}
            <div className="md:col-span-2 flex flex-col justify-between bg-[#FAFAF9] border border-neutral-200 rounded-xl p-6 gap-4">
              <div className="text-center">
                <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                  Live Canvas Preview ({productType})
                </span>
              </div>

              {/* Canvas Box */}
              <div
                style={{ backgroundColor: bgColor }}
                className="aspect-[16/10] w-full rounded-xl border border-neutral-300 p-8 flex items-center justify-center shadow-sm relative overflow-hidden"
              >
                <div
                  style={{ color: textColor, textAlign }}
                  className={`w-full font-bold text-xl sm:text-2xl ${fontFamily}`}
                >
                  {customText || 'Your Design Text Here'}
                  <div className="text-[11px] font-normal opacity-75 mt-2">
                    PRINT X PRESS · Kazipur Gali, Patna
                  </div>
                </div>
              </div>

              {/* WhatsApp Ready Direct Link Banner if triggered */}
              {whatsappUrlReady && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold">
                    <MessageCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      Order logged! If WhatsApp did not launch, open your order link directly:
                    </span>
                  </div>
                  <a
                    href={whatsappUrlReady}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider shrink-0 transition-colors"
                  >
                    Open WhatsApp
                  </a>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-4 border-t border-neutral-200">
                <button
                  onClick={handleSaveDraft}
                  className="flex-1 py-3 px-4 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-neutral-300 transition-colors cursor-pointer"
                >
                  {savedNotice ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Save className="w-4 h-4 text-neutral-700" />
                  )}
                  <span>{savedNotice ? 'Draft Saved' : 'Save Draft'}</span>
                </button>
                <button
                  onClick={handleOrderThisDesign}
                  className="flex-1 py-3 px-6 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Order This Design</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
