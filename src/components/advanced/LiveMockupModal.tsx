import React, { useState } from 'react';
import { Upload, Image as ImageIcon, ShoppingBag, FileText, X } from 'lucide-react';
import { BUSINESS_INFO } from '../../data/printingData';

interface LiveMockupModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
  onRequestQuote: () => void;
}

export const LiveMockupModal: React.FC<LiveMockupModalProps> = ({
  isOpen,
  onClose,
  lang,
  onRequestQuote,
}) => {
  const [productType, setProductType] = useState<
    'Banner' | 'Flex' | 'Poster' | 'Visiting Card' | 'Shop Board'
  >('Banner');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [sizeOption, setSizeOption] = useState('10x4 ft');

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setUploadedImage(uploadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetPrinted = () => {
    const msg =
      `*Live Mockup Order - PRINT X PRESS*\n\n` +
      `Product: ${productType}\n` +
      `Size: ${sizeOption}\n` +
      `Design Mockup: Uploaded online\n\n` +
      `Please proceed with quotation and printing.`;
    const url = `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    onClose();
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
          aria-label="Close Live Mockup"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 pr-10">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em] block">
              {lang === 'en' ? 'Live Design Mockup' : 'लाइव डिज़ाइन मॉकअप'}
            </span>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en'
                ? 'Preview Your Design on Real Products'
                : 'वास्तविक उत्पादों पर अपना डिज़ाइन देखें'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Upload your artwork or logo to check proportions on flex banners, visiting cards, or shop boards.'
                : 'फ्लेक्स बैनर, विज़िटिंग कार्ड या शॉप बोर्ड पर अपना डिज़ाइन देखने के लिए अपनी कलाकृति अपलोड करें।'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Controls */}
            <div className="space-y-4 bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  1. Select Product Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Banner', 'Flex', 'Poster', 'Visiting Card', 'Shop Board'] as const).map(
                    (p) => (
                      <button
                        key={p}
                        onClick={() => setProductType(p)}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          productType === p
                            ? 'bg-neutral-900 text-white'
                            : 'bg-white text-neutral-700 hover:text-neutral-900 border border-neutral-300'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  2. Select Approximate Size
                </label>
                <select
                  value={sizeOption}
                  onChange={(e) => setSizeOption(e.target.value)}
                  className="w-full bg-white border border-neutral-300 rounded-xl px-4 py-2.5 text-neutral-900 text-xs font-medium focus:outline-none focus:border-neutral-900"
                >
                  <option value="10x4 ft">Standard Banner (10 x 4 ft)</option>
                  <option value="8x3 ft">Medium Glow Sign (8 x 3 ft)</option>
                  <option value="Standard Visiting Card (3.5x2 in)">
                    Visiting Card (3.5 x 2 in)
                  </option>
                  <option value="Custom Size">Custom Size (Specify in quote request)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  3. Upload Artwork / Logo
                </label>
                <label className="border-2 border-dashed border-neutral-300 hover:border-neutral-900 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer bg-white transition-colors">
                  <Upload className="w-7 h-7 text-rose-600 mb-2" />
                  <span className="text-xs font-bold text-neutral-900">
                    Click to upload logo or design file
                  </span>
                  <span className="text-[11px] text-neutral-500 mt-1">
                    Supports CDR, PDF, AI, PNG, JPG
                  </span>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                    accept="image/*,.pdf,.cdr,.ai"
                  />
                </label>
              </div>
            </div>

            {/* Mockup Preview Area */}
            <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-6 flex flex-col justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                  Mockup Preview ({productType})
                </span>
                <div className="aspect-[16/10] w-full bg-white rounded-xl border border-neutral-200 mt-3 p-6 flex flex-col items-center justify-center relative overflow-hidden">
                  {uploadedImage ? (
                    <div className="flex flex-col items-center">
                      <img
                        src={uploadedImage}
                        alt="Uploaded Design"
                        className="max-h-36 object-contain rounded-lg border border-neutral-200 shadow-sm"
                      />
                      <div className="mt-3 text-center">
                        <span className="px-3 py-1 rounded-md bg-neutral-100 text-neutral-800 text-[11px] font-bold border border-neutral-200">
                          {productType} · {sizeOption}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <ImageIcon className="w-10 h-10 text-neutral-300 mx-auto" />
                      <p className="text-xs font-semibold text-neutral-600">
                        Upload your logo or layout for a print preview
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        PRINT X PRESS · Kazipur Gali, Patna
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-neutral-200">
                <button
                  onClick={() => {
                    onClose();
                    onRequestQuote();
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-neutral-300 transition-colors cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-neutral-700" />
                  <span>Request Quote</span>
                </button>
                <button
                  onClick={handleGetPrinted}
                  className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
