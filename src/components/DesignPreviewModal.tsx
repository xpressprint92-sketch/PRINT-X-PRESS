import React, { useState, useRef } from 'react';
import { X, Upload, Eye, MessageCircle, Check, Sparkles } from 'lucide-react';

interface DesignPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
  onOpen3dStudio?: () => void;
}

type PreviewMockup = 'billboard' | 'standee' | 'mug' | 'tshirt';

export const DesignPreviewModal: React.FC<DesignPreviewModalProps> = ({
  isOpen,
  onClose,
  lang,
  onOpen3dStudio,
}) => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedMockup, setSelectedMockup] = useState<PreviewMockup>('billboard');
  const [bannerText, setBannerText] = useState<string>('Grand Opening 50% Off');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedImage(url);
    }
  };

  const sampleDesigns = [
    { label: 'Shop Offer Banner', text: 'BIG SALE! Up to 50% Off' },
    { label: 'Doctor Clinic Board', text: 'Dr. Sharma Clinic · MBBS, MD' },
    { label: 'Coaching Institute', text: 'Admissions Open 2026-27' },
    { label: 'Wedding Entry Gate', text: 'Welcome to Wedding Celebration' },
  ];

  const handleSendWhatsApp = () => {
    let msg = `Hi PRINT X PRESS! I would like to print a custom design for: ${selectedMockup.toUpperCase()}.\n`;
    if (bannerText) {
      msg += `Design Title / Text: "${bannerText}"\n`;
    }
    msg += `I have my artwork ready. Please guide me on file transfer and rates in Patna.`;
    window.open(`https://wa.me/917481068602?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-sm animate-in fade-in"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col text-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-[#FAFAF9]">
          <div>
            <h3 className="text-lg font-bold text-neutral-950 tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-rose-600" />
              <span>{lang === 'en' ? 'Live Artwork & Mockup Preview' : 'लाइव डिजाइन प्रीव्यू टूल'}</span>
            </h3>
            <p className="text-xs text-neutral-500">
              {lang === 'en'
                ? 'Upload your artwork or preview sample text on different print mockups'
                : 'अपना डिजाइन अपलोड करें और देखें कि वह बोर्ड या मग पर कैसा दिखेगा'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-950 hover:bg-neutral-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm bg-white">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'billboard', label: 'Outdoor Billboard' },
                { id: 'standee', label: 'Roll-Up Standee' },
                { id: 'mug', label: 'Coffee Mug' },
                { id: 'tshirt', label: 'Branded T-Shirt' },
              ] as { id: PreviewMockup; label: string }[]
            ).map((mock) => (
              <button
                key={mock.id}
                type="button"
                onClick={() => setSelectedMockup(mock.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedMockup === mock.id
                    ? 'bg-neutral-900 text-white'
                    : 'bg-[#FAFAF9] text-neutral-600 hover:text-neutral-950 border border-neutral-200'
                }`}
              >
                {mock.label}
              </button>
            ))}
          </div>

          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#ECEEF2] border border-neutral-200 flex items-center justify-center p-6">
            {selectedMockup === 'billboard' && (
              <div className="w-full max-w-lg aspect-[2/1] bg-neutral-900 border-4 border-neutral-700 rounded shadow-xl relative overflow-hidden flex flex-col items-center justify-center p-4">
                {uploadedImage ? (
                  <img src={uploadedImage} alt="Uploaded Artwork" className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center p-4">
                    <div className="text-xl sm:text-2xl font-black text-amber-300 uppercase tracking-tight">
                      {bannerText}
                    </div>
                    <div className="text-xs text-neutral-300 mt-1 font-medium">
                      PRINT X PRESS · PATNA · 7481068602
                    </div>
                  </div>
                )}
                <div className="absolute bottom-1 left-2 text-[9px] text-neutral-400 font-mono">
                  Star Flex 340 GSM · Weatherproof
                </div>
              </div>
            )}

            {selectedMockup === 'standee' && (
              <div className="h-full aspect-[1/2] bg-white border-2 border-neutral-300 rounded-sm relative flex flex-col items-center justify-between p-3 shadow-lg">
                <div className="w-full h-2 bg-neutral-400 rounded-sm mb-1" />
                {uploadedImage ? (
                  <img src={uploadedImage} alt="Uploaded Artwork" className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center space-y-2 my-auto">
                    <div className="w-8 h-8 rounded-lg bg-rose-600 text-white mx-auto flex items-center justify-center font-bold text-xs">
                      PX
                    </div>
                    <div className="text-sm font-bold text-neutral-900 px-2">{bannerText}</div>
                    <div className="text-[10px] text-neutral-500">Portable Roll-Up Standee</div>
                  </div>
                )}
                <div className="w-[120%] h-3 bg-neutral-400 rounded-sm shadow-md mt-1" />
              </div>
            )}

            {selectedMockup === 'mug' && (
              <div className="relative flex items-center">
                <div className="w-36 h-44 rounded-b-3xl rounded-t-lg bg-gradient-to-r from-neutral-100 via-white to-neutral-200 shadow-lg border border-neutral-300 flex flex-col items-center justify-center p-3 text-neutral-900 text-center relative overflow-hidden">
                  <div className="absolute top-1 left-1 right-1 h-3 rounded-full bg-neutral-200/60 border border-neutral-300" />
                  {uploadedImage ? (
                    <img src={uploadedImage} alt="Uploaded Artwork" className="w-full h-28 object-contain" />
                  ) : (
                    <div className="p-2 space-y-1">
                      <div className="text-xs font-black text-rose-600">{bannerText}</div>
                      <div className="text-[9px] text-neutral-600 font-semibold">PRINT X PRESS</div>
                    </div>
                  )}
                </div>
                <div className="w-8 h-24 border-4 border-l-0 border-neutral-300 rounded-r-2xl -ml-1" />
              </div>
            )}

            {selectedMockup === 'tshirt' && (
              <div className="relative w-44 aspect-[1/1] bg-white rounded-2xl border border-neutral-300 flex flex-col items-center justify-center shadow-lg p-4">
                <div className="absolute top-0 w-16 h-5 rounded-b-full bg-neutral-100 border-b border-neutral-300" />
                {uploadedImage ? (
                  <img src={uploadedImage} alt="Uploaded Artwork" className="w-20 h-20 object-contain mt-2" />
                ) : (
                  <div className="text-center p-2 mt-2">
                    <div className="text-xs font-extrabold text-neutral-900 uppercase">{bannerText}</div>
                    <div className="text-[9px] text-neutral-500">DTF Custom Print</div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2">
                {lang === 'en' ? 'Upload Your Design File' : 'अपना डिजाइन अपलोड करें'}
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 px-4 rounded-xl bg-[#FAFAF9] border border-dashed border-neutral-300 hover:border-rose-600 text-xs font-semibold text-neutral-800 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 text-rose-600" />
                <span>{uploadedImage ? 'Change Uploaded Image' : 'Select Artwork (JPG / PNG)'}</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2">
                {lang === 'en' ? 'Or Preview With Text' : 'या टेक्स्ट लिखकर देखें'}
              </label>
              <input
                type="text"
                value={bannerText}
                onChange={(e) => setBannerText(e.target.value)}
                placeholder="Enter sample title..."
                className="w-full bg-[#FAFAF9] border border-neutral-200 rounded-xl px-4 py-2.5 text-xs text-neutral-900 focus:outline-none focus:border-rose-600"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-neutral-500 mb-1.5">Quick sample texts:</span>
            <div className="flex flex-wrap gap-2">
              {sampleDesigns.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setBannerText(s.text);
                    setUploadedImage(null);
                  }}
                  className="px-2.5 py-1 rounded-md text-[11px] bg-[#FAFAF9] text-neutral-700 hover:text-neutral-950 border border-neutral-200 transition-colors cursor-pointer"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#FAFAF9] border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-neutral-600">
            {uploadedImage ? (
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Artwork Loaded
              </span>
            ) : (
              <span>CDR / AI / PDF / JPG files accepted</span>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {onOpen3dStudio && (
              <button
                type="button"
                onClick={onOpen3dStudio}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-neutral-200 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Open 3D Studio' : '3D स्टूडियो खोलें'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{lang === 'en' ? 'Send to WhatsApp for Printing' : 'प्रिंट के लिए व्हाट्सएप भेजें'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
