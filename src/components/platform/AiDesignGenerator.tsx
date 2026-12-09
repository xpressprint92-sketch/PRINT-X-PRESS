import React, { useState } from 'react';
import {
  Sparkles,
  Wand2,
  Palette,
  ArrowRight,
  AlertTriangle,
  Loader2,
  Layers,
  Info,
  MessageCircle,
} from 'lucide-react';
import { usePrintStore, DesignEditorProductType } from '../../context/PrintStore';
import { BUSINESS_INFO } from '../../data/printingData';

interface AiConceptResult {
  headline: string;
  subheadline: string;
  tagline: string;
  offerBadge: string;
  bgHex: string;
  textHex: string;
  accentHex: string;
  secondaryHex: string;
  fontStyle: 'geometric-sans' | 'editorial-serif' | 'bold-display';
  layoutStyle: string;
  materialRecommendation: string;
  printDimensions: string;
  designRationale: string;
}

interface AiDesignGeneratorProps {
  lang: 'en' | 'hi';
  onOpenEditor?: () => void;
}

const COLOR_PRESETS = [
  { label: 'Corporate Navy & Silver', labelHi: 'नेवी ब्लू व सिल्वर', value: 'Deep Navy Blue, Metallic Silver, Accent Electric Blue' },
  { label: 'Royal Blue & Bright White', labelHi: 'रॉयल ब्लू व सफेद', value: 'Deep Navy Blue, Accent Blue, Crisp White' },
  { label: 'Crimson & Ivory', labelHi: 'क्रिमसन व सफेद', value: 'Rich Red, Warm Cream, Charcoal Black' },
  { label: 'Medical Emerald & White', labelHi: 'मेडिकल ग्रीन व सफेद', value: 'Deep Teal Green, Pure White, Mint Accent' },
];

export const AiDesignGenerator: React.FC<AiDesignGeneratorProps> = ({ lang, onOpenEditor }) => {
  const { setEditorDraft, setActiveSmartTool } = usePrintStore();

  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('');
  const [designType, setDesignType] = useState<DesignEditorProductType>('Signage');
  const [preferredColors, setPreferredColors] = useState(COLOR_PRESETS[0].value);
  const [tagline, setTagline] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [concept, setConcept] = useState<AiConceptResult | null>(null);
  const [activeModel, setActiveModel] = useState<string | null>(null);
  const [rasterNote, setRasterNote] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !industry.trim()) {
      setError(
        lang === 'en'
          ? 'Please enter both your business name and industry.'
          : 'कृपया अपने व्यवसाय का नाम और श्रेणी (इंडस्ट्री) दर्ज करें।'
      );
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/generate-design-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          industry: industry.trim(),
          designType,
          preferredColors: preferredColors.trim(),
          tagline: tagline.trim(),
          lang,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI concept generation failed.');
      }

      if (!data.concept) {
        throw new Error('Empty response received from AI design service.');
      }

      setConcept(data.concept);
      setActiveModel(data.model || 'gemini');
      setRasterNote(data.rasterNote || null);
    } catch (err: any) {
      setConcept(null);
      setError(
        err?.message ||
          (lang === 'en'
            ? 'Unable to connect to live AI design service. Please retry.'
            : 'लाइव AI डिज़ाइन सेवा से जुड़ने में समस्या आई। कृपया पुनः प्रयास करें।')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTransferToEditor = () => {
    if (!concept) return;
    setEditorDraft({
      productType: designType,
      headline: concept.headline,
      subheadline: concept.subheadline,
      tagline: concept.tagline,
      bgColor: concept.bgHex,
      textColor: concept.textHex,
      accentColor: concept.accentHex,
      fontStyle: concept.fontStyle,
      nonce: Date.now(),
    });
    if (onOpenEditor) {
      onOpenEditor();
    } else {
      setActiveSmartTool('design-editor');
    }
  };

  const handleWhatsAppConcept = () => {
    if (!concept) return;
    const msg =
      `*AI Design Concept Request - PRINT X PRESS*\n\n` +
      `Business: ${businessName}\n` +
      `Industry: ${industry}\n` +
      `Format: ${designType} (${concept.printDimensions})\n` +
      `Recommended Material: ${concept.materialRecommendation}\n` +
      `Headline: "${concept.headline}"\n` +
      `Subheadline: "${concept.subheadline}"\n` +
      `Palette: BG ${concept.bgHex} | Text ${concept.textHex} | Accent ${concept.accentHex}\n\n` +
      `Please prepare exact press artwork for this concept.`;
    window.open(
      `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const previewFontClass =
    concept?.fontStyle === 'editorial-serif'
      ? 'font-serif'
      : concept?.fontStyle === 'bold-display'
      ? 'font-sans tracking-tight uppercase'
      : 'font-sans';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Input Form */}
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#C4CCD8] text-xs font-bold uppercase tracking-[0.14em]">
            <Sparkles className="w-4 h-4 text-[#4388E8]" />
            <span>{lang === 'en' ? 'Live Gemini Concept Studio' : 'लाइव AI कॉन्सेप्ट स्टूडियो'}</span>
          </div>
          {activeModel && (
            <span className="text-[10px] font-mono text-[#C4CCD8] bg-[#101D38] px-2 py-0.5 rounded border border-[#C4CCD8]/20">
              {activeModel}
            </span>
          )}
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#FFFFFF]/85">
              {lang === 'en' ? 'Business / Shop Name *' : 'दुकान / व्यवसाय का नाम *'}
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              maxLength={80}
              placeholder={lang === 'en' ? 'e.g. Magadh Jewellers & Gems' : 'जैसे: मगध ज्वेलर्स एवं जेम्स'}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[#C4CCD8]/45 focus:outline-none focus:border-[#4388E8]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#FFFFFF]/85">
              {lang === 'en' ? 'Industry / Category *' : 'व्यवसाय श्रेणी *'}
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              maxLength={60}
              placeholder={
                lang === 'en'
                  ? 'e.g. Jewellery, Medical Clinic, Coaching, Cafe'
                  : 'जैसे: क्लिनिक, कोचिंग, रेस्टोरेंट, कपड़ा दुकान'
              }
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[#C4CCD8]/45 focus:outline-none focus:border-[#4388E8]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#FFFFFF]/85">
              {lang === 'en' ? 'Design Format' : 'डिज़ाइन का प्रकार'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Signage', 'Banner', 'Visiting Card', 'Poster'] as DesignEditorProductType[]).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDesignType(type)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      designType === type
                        ? 'bg-[#4388E8] text-white border-[#4388E8]'
                        : 'bg-[#101D38] text-[#C4CCD8] border-[#C4CCD8]/20 hover:border-[#C4CCD8]/45 hover:text-white'
                    }`}
                  >
                    {type}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#FFFFFF]/85">
              {lang === 'en' ? 'Preferred Colors' : 'पसंदीदा रंग'}
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setPreferredColors(preset.value)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                    preferredColors === preset.value
                      ? 'bg-[#4388E8]/20 border-[#4388E8] text-white'
                      : 'bg-[#101D38] border-[#C4CCD8]/20 text-[#C4CCD8] hover:text-white'
                  }`}
                >
                  {lang === 'en' ? preset.label : preset.labelHi}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={preferredColors}
              onChange={(e) => setPreferredColors(e.target.value)}
              maxLength={80}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#FFFFFF]/85">
              {lang === 'en' ? 'Offer / Tagline / Phone (Optional)' : 'ऑफर / टैगलाइन / फोन (वैकल्पिक)'}
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              maxLength={100}
              placeholder={
                lang === 'en' ? 'e.g. 24x7 Care · Call 9876543210' : 'जैसे: फ्री होम डिलीवरी · पटना'
              }
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-[#C4CCD8]/45 focus:outline-none focus:border-[#4388E8]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] border border-[#C4CCD8]/35 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{lang === 'en' ? 'Generating AI Concept...' : 'AI कॉन्सेप्ट तैयार हो रहा है...'}</span>
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              <span>{lang === 'en' ? 'Generate Design Concept' : 'AI डिज़ाइन कॉन्सेप्ट बनाएं'}</span>
            </>
          )}
        </button>

        <p className="text-[11px] text-[#C4CCD8]/80 flex items-start gap-2 leading-relaxed">
          <Info className="w-3.5 h-3.5 text-[#4388E8] shrink-0 mt-0.5" />
          <span>
            {lang === 'en'
              ? 'Uses live Gemini structured intelligence for bespoke print layouts, palette codes, and material specs. No pre-baked fake artwork.'
              : 'यह वास्तविक Gemini AI द्वारा आपके व्यवसाय के अनुसार रंग, लेआउट और मटेरियल सुझाव तैयार करता है।'}
          </span>
        </p>
      </form>

      {/* Concept Output Canvas */}
      <div className="lg:col-span-7 bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl p-6 space-y-5 min-h-[420px] flex flex-col justify-between">
        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">
                {lang === 'en' ? 'Live AI Service Unavailable' : 'लाइव AI सेवा उपलब्ध नहीं है'}
              </div>
              <p className="text-rose-200/80">{error}</p>
            </div>
          </div>
        )}

        {!concept && !loading && !error && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-14 px-4 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#4388E8]/15 border border-[#4388E8]/35 flex items-center justify-center text-[#C4CCD8]">
              <Palette className="w-8 h-8" />
            </div>
            <div className="space-y-1.5 max-w-md">
              <h3 className="text-lg font-bold text-white">
                {lang === 'en'
                  ? 'Describe Your Business to Generate a Concept'
                  : 'कॉन्सेप्ट बनाने के लिए अपने व्यवसाय का विवरण भरें'}
              </h3>
              <p className="text-xs text-[#C4CCD8] leading-relaxed">
                {lang === 'en'
                  ? 'Receive AI-tailored headlines, color hex swatches, layout hierarchy, and Patna print material recommendations ready to edit and export.'
                  : 'आपके व्यवसाय के लिए सटीक हेडलाइन, कलर पैलेट और प्रिंट साइज का लाइव AI ब्लूप्रिंट यहाँ दिखेगा।'}
              </p>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center py-16 space-y-3">
            <Loader2 className="w-9 h-9 text-[#4388E8] animate-spin" />
            <p className="text-xs text-[#C4CCD8] font-medium">
              {lang === 'en'
                ? 'Crafting print typography, color contrast & substrate specs...'
                : 'प्रिंट लेआउट और कलर पैलेट तैयार किया जा रहा है...'}
            </p>
          </div>
        )}

        {concept && !loading && (
          <div className="space-y-5">
            {/* Live Styled Concept Blueprint Canvas */}
            <div
              style={{ backgroundColor: concept.bgHex }}
              className={`rounded-2xl border border-[#C4CCD8]/25 p-7 sm:p-10 relative overflow-hidden shadow-2xl ${
                designType === 'Visiting Card'
                  ? 'aspect-[1.75/1]'
                  : designType === 'Poster'
                  ? 'aspect-[4/3]'
                  : 'aspect-[2/1]'
              } flex flex-col justify-between`}
            >
              <div
                style={{ backgroundColor: concept.accentHex }}
                className="absolute -right-12 -top-12 w-40 h-40 rounded-full opacity-20 blur-2xl pointer-events-none"
              />
              <div
                style={{ borderColor: concept.secondaryHex }}
                className="flex items-center justify-between gap-2 border-b pb-3 border-opacity-30"
              >
                <span
                  style={{
                    backgroundColor: concept.accentHex,
                    color: '#101D38',
                  }}
                  className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded"
                >
                  {concept.offerBadge}
                </span>
                <span
                  style={{ color: concept.secondaryHex }}
                  className="text-[11px] font-mono uppercase tracking-wider"
                >
                  {concept.printDimensions}
                </span>
              </div>

              <div className={`my-auto py-4 space-y-2 ${previewFontClass}`}>
                <h3
                  style={{ color: concept.textHex }}
                  className="text-2xl sm:text-4xl font-black leading-tight"
                >
                  {concept.headline}
                </h3>
                <p
                  style={{ color: concept.secondaryHex }}
                  className="text-xs sm:text-base font-semibold opacity-95"
                >
                  {concept.subheadline}
                </p>
              </div>

              <div
                style={{ borderColor: `${concept.secondaryHex}44`, color: concept.textHex }}
                className="pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs opacity-90"
              >
                <span className="font-semibold">{concept.tagline}</span>
                <span className="text-[10px] uppercase tracking-widest opacity-70">
                  PRINT X PRESS · PATNA
                </span>
              </div>
            </div>

            {/* Color Swatches & Production Spec Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-3.5 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4CCD8]/70">
                  {lang === 'en' ? 'Generated Color System' : 'AI कलर सिस्टम'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'BG', hex: concept.bgHex },
                    { label: 'Text', hex: concept.textHex },
                    { label: 'Accent', hex: concept.accentHex },
                    { label: 'Border', hex: concept.secondaryHex },
                  ].map((sw) => (
                    <div
                      key={sw.label}
                      className="flex items-center gap-1.5 bg-[#1C3057] px-2 py-1 rounded border border-[#C4CCD8]/20"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-sm border border-white/25"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span className="font-mono text-[11px] text-white/90">{sw.hex}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4CCD8]/70">
                  {lang === 'en' ? 'Recommended Material' : 'सुझाई गई सामग्री'}
                </span>
                <p className="text-white font-semibold">{concept.materialRecommendation}</p>
                <p className="text-[11px] text-[#4388E8]">{concept.printDimensions}</p>
              </div>
            </div>

            <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-4 space-y-1.5 text-xs">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#4388E8]" />
                <span>{lang === 'en' ? 'Composition & Rationale' : 'डिज़ाइन रणनीति'}</span>
              </div>
              <p className="text-[#C4CCD8] leading-relaxed">{concept.layoutStyle}</p>
              <p className="text-[#C4CCD8]/80 leading-relaxed">{concept.designRationale}</p>
              {rasterNote && (
                <p className="text-[11px] text-[#C4CCD8] pt-1 border-t border-[#C4CCD8]/15">
                  {rasterNote}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleTransferToEditor}
                className="flex-1 min-w-[210px] py-3 px-4 rounded-xl bg-[#4388E8] hover:bg-[#3472C9] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>
                  {lang === 'en' ? 'Customize in Online Design Editor' : 'ऑनलाइन एडिटर में खोलें'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleWhatsAppConcept}
                className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{lang === 'en' ? 'Send to Designer' : 'डिजाइनर को भेजें'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
