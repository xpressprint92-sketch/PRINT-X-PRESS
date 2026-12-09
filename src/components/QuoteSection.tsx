import React, { useEffect, useState } from 'react';
import { Upload, Send, CheckCircle2, FileText, MessageCircle, AlertCircle } from 'lucide-react';
import { BUSINESS_INFO, SERVICES_DATA } from '../data/printingData';
import { usePrintStore } from '../context/PrintStore';
import { SwissParallaxWatermark, SwissParallaxAura } from './common/SwissParallax';

interface QuoteSectionProps {
  lang: 'en' | 'hi';
}

export const QuoteSection: React.FC<QuoteSectionProps> = ({ lang }) => {
  const { quoteDraft } = usePrintStore();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [service, setService] = useState(SERVICES_DATA[0]?.title || 'Flex Printing');
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [requirement, setRequirement] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [attachedShopPreview, setAttachedShopPreview] = useState<{
    name: string;
    previewUrl: string;
    originalUrl?: string;
  } | null>(null);
  const [whatsappUrlReady, setWhatsappUrlReady] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!quoteDraft) return;
    if (quoteDraft.service) setService(quoteDraft.service);
    if (quoteDraft.size !== undefined) setSize(quoteDraft.size);
    if (quoteDraft.quantity) setQuantity(quoteDraft.quantity);
    if (quoteDraft.requirement !== undefined) setRequirement(quoteDraft.requirement);
    if (quoteDraft.shopPhotoPreviewUrl) {
      setAttachedShopPreview({
        name: quoteDraft.shopPhotoName || 'shop-signage-preview.png',
        previewUrl: quoteDraft.shopPhotoPreviewUrl,
        originalUrl: quoteDraft.shopPhotoDataUrl,
      });
    }
    setSubmitted(false);
  }, [quoteDraft]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const downloadAttachedPreview = () => {
    if (!attachedShopPreview) return;
    const link = document.createElement('a');
    link.href = attachedShopPreview.previewUrl;
    link.download = `printxpress-${attachedShopPreview.name.replace(/\.[^.]+$/, '')}-mockup.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateWhatsAppMessage = (summary: string, fileLink: string) => {
    const rawMessage =
      `*New Quote Request - PRINT X PRESS*\n\n` +
      `*Order Summary:*\n${summary}\n\n` +
      `*File Link / Reference:* ${fileLink}\n\n` +
      `_Sent via Print X Press Studio Portal_`;

    return `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(rawMessage)}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !mobile.trim()) {
      setFormError(
        lang === 'en'
          ? 'Please enter your Name and Mobile Number.'
          : 'कृपया अपना नाम और मोबाइल नंबर दर्ज करें।'
      );
      return;
    }
    setFormError(null);

    const summaryText = `Name: ${name.trim()}\nMobile: ${mobile.trim()}\nService: ${service}\nSize: ${
      size.trim() || 'Standard'
    }\nQty: ${quantity || '1'}\nNotes: ${requirement.trim() || 'None'}`;
    const fileParts: string[] = [];
    if (uploadedFile) {
      fileParts.push(`[Attached File: ${uploadedFile.name} (${(uploadedFile.size / 1024).toFixed(1)} KB)]`);
    }
    if (attachedShopPreview) {
      fileParts.push(`[Shop Signage Preview Attached: ${attachedShopPreview.name} — Customer will drop downloaded PNG in chat]`);
    }
    const fileLinkRef = fileParts.length > 0 ? fileParts.join(' | ') : 'No file attached';

    const url = generateWhatsAppMessage(summaryText, fileLinkRef);
    setWhatsappUrlReady(url);
    window.open(url, '_blank');
    setSubmitted(true);
  };

  return (
    <section id="quote-section" className="py-16 sm:py-24 bg-[#F3F6FA] border-b border-[#C4CCD8]/60 relative overflow-hidden">
      {/* Swiss Editorial Parallax Watermark & Ambient Aura */}
      <SwissParallaxWatermark text="QUOTE" speed={0.16} align="center" />
      <SwissParallaxAura color="rgba(67, 136, 232, 0.06)" size={520} position="top-right" speed={0.1} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-10">
          <div className="text-[#4388E8] text-xs font-mono font-bold uppercase tracking-widest">
            {lang === 'en' ? '10 · Direct Custom Quote & Artwork Upload' : '10 · डायरेक्ट आर्डर एवं कोटेशन'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#101D38] tracking-tight text-balance">
            {lang === 'en' ? 'Send Your Printing Requirement' : 'अपनी प्रिंटिंग आवश्यकता भेजें'}
          </h2>
          <p className="text-sm sm:text-base text-[#243C63]">
            {lang === 'en'
              ? 'Upload your design files (PDF, CDR, AI, PSD, JPG, PNG) and receive factory-direct rates on WhatsApp.'
              : 'अपनी डिज़ाइन फ़ाइल अपलोड करें और सीधे WhatsApp पर तुरंत कोटेशन और रेट प्राप्त करें।'}
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white border border-[#C4CCD8]/80 rounded-2xl p-6 sm:p-10 shadow-[0_8px_30px_rgba(16,29,56,0.06)]">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[#101D38]">
                {lang === 'en' ? 'Ready to Send on WhatsApp!' : 'WhatsApp पर भेजने के लिए तैयार है!'}
              </h3>
              <p className="text-sm text-[#243C63] max-w-md mx-auto">
                {lang === 'en'
                  ? 'Your specification summary and file reference have been prepared for WhatsApp dispatch.'
                  : 'आपकी आवश्यकता और फ़ाइल संदर्भ तैयार है।'}
              </p>

              {whatsappUrlReady && (
                <div className="pt-3 flex flex-col items-center gap-3">
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={whatsappUrlReady}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Open WhatsApp Chat Now</span>
                    </a>
                    {attachedShopPreview && (
                      <button
                        type="button"
                        onClick={downloadAttachedPreview}
                        className="py-3 px-5 rounded-xl bg-[#101D38] hover:bg-[#243C63] text-white font-semibold text-sm transition-colors cursor-pointer"
                      >
                        Download Shop Mockup PNG
                      </button>
                    )}
                  </div>
                  {uploadedFile && (
                    <p className="text-xs text-[#101D38] font-medium">
                      Attached File Reference: <span className="underline font-bold">{uploadedFile.name}</span>
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="text-xs text-[#243C63] hover:text-[#101D38] underline mt-2 cursor-pointer"
                  >
                    Submit another quote
                  </button>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#101D38] uppercase tracking-wider">
                    {lang === 'en' ? 'Your Name *' : 'आपका नाम *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={lang === 'en' ? 'e.g. Rajesh Kumar' : 'उदा. राजेश कुमार'}
                    className="w-full bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl px-4 py-3 text-[#101D38] placeholder:text-[#243C63]/50 text-sm focus:outline-none focus:border-[#4388E8] transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#101D38] uppercase tracking-wider">
                    {lang === 'en' ? 'Mobile Number *' : 'मोबाइल नंबर *'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder={lang === 'en' ? 'e.g. 9876543210' : 'उदा. 9876543210'}
                    className="w-full bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl px-4 py-3 font-mono text-[#101D38] placeholder:text-[#243C63]/50 text-sm focus:outline-none focus:border-[#4388E8] transition-colors tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#101D38] uppercase tracking-wider">
                    {lang === 'en' ? 'Select Service' : 'सेवा चुनें'}
                  </label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl px-4 py-3 text-[#101D38] text-sm focus:outline-none focus:border-[#4388E8] transition-colors"
                  >
                    {SERVICES_DATA.map((s) => (
                      <option key={s.id} value={s.title}>
                        {lang === 'en' ? s.title : s.titleHi}
                      </option>
                    ))}
                    {!SERVICES_DATA.some((s) => s.title === service) && service !== 'Other Custom Printing' && (
                      <option value={service}>{service}</option>
                    )}
                    <option value="Other Custom Printing">Other Custom Printing / अन्य प्रिंटिंग</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#101D38] uppercase tracking-wider">
                    {lang === 'en' ? 'Required Size' : 'आवश्यक साइज़'}
                  </label>
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder={lang === 'en' ? 'e.g. 10x4 ft or A4' : 'उदा. 10x4 फीट या A4'}
                    className="w-full bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl px-4 py-3 font-mono text-[#101D38] placeholder:text-[#243C63]/50 text-sm focus:outline-none focus:border-[#4388E8] transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#101D38] uppercase tracking-wider">
                    {lang === 'en' ? 'Quantity' : 'मात्रा (Quantity)'}
                  </label>
                  <input
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="1 piece / 100 pcs"
                    className="w-full bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl px-4 py-3 font-mono text-[#101D38] placeholder:text-[#243C63]/50 text-sm focus:outline-none focus:border-[#4388E8] transition-colors tabular-nums"
                  />
                </div>
              </div>

              {/* Attached Shop Signage Studio Preview Card */}
              {attachedShopPreview && (
                <div className="p-4 rounded-2xl bg-[#101D38] text-white border border-[#C4CCD8]/35 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3 shrink-0">
                    <img
                      src={attachedShopPreview.previewUrl}
                      alt="Customized shop signage preview"
                      className="w-24 h-16 object-cover rounded-xl border border-[#C4CCD8]/25 bg-[#152445]"
                    />
                    {attachedShopPreview.originalUrl && (
                      <img
                        src={attachedShopPreview.originalUrl}
                        alt="Original shop photo"
                        className="w-16 h-16 object-cover rounded-xl border border-[#C4CCD8]/20 opacity-85 hidden sm:block"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#4388E8]">
                      Shop Photo Studio Mockup Attached
                    </div>
                    <p className="text-xs font-semibold text-white truncate">
                      {attachedShopPreview.name}
                    </p>
                    <p className="text-[11px] text-[#C4CCD8]">
                      Illustrative mockup & customization specs are included below.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={downloadAttachedPreview}
                      className="px-3 py-1.5 rounded-lg bg-[#4388E8] hover:bg-[#3472C9] text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      Save PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttachedShopPreview(null)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#243C63] hover:bg-[#2F4E80] text-[#C4CCD8] text-xs font-medium cursor-pointer transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}

              {/* File Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#101D38] uppercase tracking-wider">
                  {lang === 'en' ? 'Upload Design File (PDF, JPG, PNG, CDR, AI, PSD)' : 'डिज़ाइन फ़ाइल अपलोड करें (PDF, JPG, PNG, CDR, AI, PSD)'}
                </label>
                <div className="relative border-2 border-dashed border-[#C4CCD8] hover:border-[#4388E8] rounded-2xl p-6 text-center bg-[#F3F6FA] transition-colors cursor-pointer group">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.cdr,.ai,.psd"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-11 h-11 rounded-xl bg-white border border-[#C4CCD8] text-[#4388E8] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Upload className="w-5 h-5" />
                    </div>
                    {uploadedFile ? (
                      <div className="flex items-center gap-2 text-emerald-700 text-sm font-semibold">
                        <FileText className="w-4 h-4" />
                        <span>{uploadedFile.name} (File Attached &amp; Referenced)</span>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-[#101D38]">
                          {lang === 'en' ? 'Click to upload or drag & drop files here' : 'फ़ाइल यहाँ अपलोड करने के लिए क्लिक करें'}
                        </p>
                        <p className="text-xs text-[#243C63]">
                          PDF, JPG, PNG, CDR, AI, PSD (Max 50MB)
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Requirement */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#101D38] uppercase tracking-wider">
                  {lang === 'en' ? 'Additional Requirement / Notes' : 'अन्य विवरण या निर्देश'}
                </label>
                <textarea
                  rows={3}
                  value={requirement}
                  onChange={(e) => setRequirement(e.target.value)}
                  placeholder={lang === 'en' ? 'Mention any specific finishing, lamination, iron frame, or delivery instructions...' : 'कोई विशेष निर्देश या लेमिनेशन आवश्यकता यहाँ लिखें...'}
                  className="w-full bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl px-4 py-3 text-[#101D38] placeholder:text-[#243C63]/50 text-sm focus:outline-none focus:border-[#4388E8] transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{lang === 'en' ? 'Send Quote Request on WhatsApp' : 'WhatsApp पर कोटेशन भेजें'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
