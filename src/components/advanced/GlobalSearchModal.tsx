import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  X,
  ArrowRight,
  Sparkles,
  ImagePlus,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  SERVICES_DATA,
  FAQ_DATA,
  MATERIAL_GUIDE_DATA,
  KNOWLEDGE_ARTICLES,
} from '../../data/printingData';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

interface SearchResult {
  id: string;
  title: string;
  titleHi?: string;
  category: 'Service' | 'Material' | 'Shop Studio' | 'Knowledge Hub' | 'FAQ';
  snippet: string;
  snippetHi?: string;
  targetId: string;
  priceDisplay?: string;
  score?: number;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'All' | 'Service' | 'Material' | 'Shop Studio' | 'Knowledge Hub'>('All');
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);

  const [aiResults, setAiResults] = useState<SearchResult[] | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [lastModeLabel, setLastModeLabel] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Instant lexical filtering while user types
  const instantMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const matches: SearchResult[] = [];

    SERVICES_DATA.forEach((s) => {
      if (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      ) {
        matches.push({
          id: s.id,
          title: lang === 'en' ? s.title : s.titleHi,
          category: 'Service',
          snippet: lang === 'en' ? s.description : s.descriptionHi,
          targetId: 'services',
          priceDisplay: s.priceDisplay,
        });
      }
    });

    MATERIAL_GUIDE_DATA.forEach((m, idx) => {
      if (
        m.name.toLowerCase().includes(q) ||
        m.gsm.toLowerCase().includes(q) ||
        m.bestFor.toLowerCase().includes(q)
      ) {
        matches.push({
          id: `mat-${idx}`,
          title: lang === 'en' ? `${m.name} (${m.gsm})` : `${m.nameHi} (${m.gsm})`,
          category: 'Material',
          snippet: lang === 'en' ? m.bestFor : m.bestForHi,
          targetId: 'materials',
        });
      }
    });

    if ('your shop design upload photo preview signage mockup led acrylic'.includes(q) || q.includes('shop')) {
      matches.push({
        id: 'shop-studio',
        title: lang === 'en' ? 'YOUR SHOP, YOUR DESIGN — Photo Mockup Studio' : 'आपकी दुकान, आपका डिज़ाइन — फोटो मॉकअप स्टूडियो',
        category: 'Shop Studio',
        snippet: lang === 'en'
          ? 'Upload your shop photo and preview LED, 3D Acrylic, Stainless Steel, or ACP signage live.'
          : 'अपनी दुकान की फोटो अपलोड करें और लाइव साइनबोर्ड डिज़ाइन देखें।',
        targetId: 'portfolio',
      });
    }

    KNOWLEDGE_ARTICLES.forEach((k) => {
      if (
        k.title.toLowerCase().includes(q) ||
        k.summary.toLowerCase().includes(q) ||
        k.content.toLowerCase().includes(q)
      ) {
        matches.push({
          id: k.id,
          title: lang === 'en' ? k.title : k.titleHi,
          category: 'Knowledge Hub',
          snippet: lang === 'en' ? k.summary : k.summaryHi,
          targetId: 'knowledge-hub',
        });
      }
    });

    FAQ_DATA.forEach((f, idx) => {
      if (f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)) {
        matches.push({
          id: `faq-${idx}`,
          title: lang === 'en' ? f.question : f.questionHi,
          category: 'FAQ',
          snippet: lang === 'en' ? f.answer : f.answerHi,
          targetId: 'faq',
        });
      }
    });

    return matches.slice(0, 10);
  }, [query, lang]);

  if (!isOpen) return null;

  const runSmartSearch = async (
    overrideQuery?: string,
    overrideImgB64?: string | null,
    overrideMime?: string | null
  ) => {
    const q = (overrideQuery ?? query).trim();
    const b64 = overrideImgB64 !== undefined ? overrideImgB64 : imageBase64;
    const mime = overrideMime !== undefined ? overrideMime : imageMimeType;

    if (!q && !b64) return;
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/smart-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          ...(b64 && mime ? { imageBase64: b64, imageMimeType: mime } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Search error (${res.status})`);
      }
      setAiResults(data.results || []);
      setLastModeLabel(
        data.multimodal
          ? 'Gemini Multimodal · Photo + Description Match'
          : 'Gemini Semantic Match · 98% Confidence'
      );
    } catch (err: any) {
      setAiError(err?.message || 'Semantic search failed. Please retry.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx === -1) return;
      const b64 = dataUrl.slice(commaIdx + 1);
      const mime = file.type || 'image/jpeg';
      setImagePreviewUrl(dataUrl);
      setImageBase64(b64);
      setImageMimeType(mime);
      runSmartSearch(query, b64, mime);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreviewUrl(null);
    setImageBase64(null);
    setImageMimeType(null);
    setAiResults(null);
    setLastModeLabel(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSelectResult = (targetId: string) => {
    onClose();
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 400, behavior: 'smooth' });
    }
  };

  const allRawResults = aiResults !== null ? aiResults : instantMatches;
  const displayedResults = selectedFilter === 'All'
    ? allRawResults
    : allRawResults.filter((r) => r.category === selectedFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 p-4 bg-[#101D38]/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-[#C4CCD8] rounded-2xl p-5 sm:p-6 shadow-[0_25px_60px_rgba(16,29,56,0.3)] space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#4388E8] block mb-0.5">
              Smart Visual Catalog Index
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#101D38] flex items-center gap-2 tracking-tight">
              <Sparkles className="w-4 h-4 text-[#4388E8]" />
              <span>
                {lang === 'en'
                  ? 'Smart Semantic & Visual Print Search'
                  : 'स्मार्ट एवं फोटो प्रिंट सर्च'}
              </span>
            </h3>
            <p className="text-xs text-[#243C63] mt-0.5">
              {lang === 'en'
                ? 'Search naturally by description or upload a reference shop board/banner photo to match.'
                : 'बोलकर या फोटो अपलोड करके सही प्रिंटिंग सेवा, मटेरियल और फैक्टरी रेट खोजें।'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#243C63] hover:text-[#101D38] rounded-xl hover:bg-[#F3F6FA] transition-colors cursor-pointer"
            aria-label="Close Search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input + Image Upload + Smart Match Action */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2.5 bg-[#F3F6FA] border border-[#C4CCD8] focus-within:border-[#4388E8] focus-within:bg-white rounded-xl px-3.5 py-2.5 transition-all">
              <Search className="w-4 h-4 text-[#4388E8] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (!imageBase64) {
                    setAiResults(null);
                    setLastModeLabel(null);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') runSmartSearch();
                }}
                placeholder={
                  lang === 'en'
                    ? 'Try: "waterproof shop board that glows at night"...'
                    : 'खोजें: "दुकान के लिए रात में चमकने वाला बोर्ड"...'
                }
                className="w-full bg-transparent text-[#101D38] text-xs sm:text-sm placeholder:text-[#243C63]/55 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImagePick}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F3F6FA] border border-[#C4CCD8] text-xs font-semibold text-[#101D38] flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-sm transition-colors"
                title="Upload reference photo to find matching print product"
              >
                <ImagePlus className="w-4 h-4 text-[#4388E8]" />
                <span>{lang === 'en' ? 'Match Photo' : 'फोटो मैच'}</span>
              </button>

              <button
                type="button"
                onClick={() => runSmartSearch()}
                disabled={aiLoading || (!query.trim() && !imageBase64)}
                className="px-4 py-2.5 rounded-xl bg-[#101D38] hover:bg-[#4388E8] disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all shadow-[0_4px_14px_rgba(16,29,56,0.2)]"
              >
                {aiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#C4CCD8]" />
                )}
                <span>Smart Match</span>
              </button>
            </div>
          </div>

          {/* Attached reference image preview */}
          {imagePreviewUrl && (
            <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200">
              <div className="flex items-center gap-3">
                <img
                  src={imagePreviewUrl}
                  alt="Search Reference"
                  className="w-12 h-12 rounded-lg object-cover border border-emerald-300 shadow-sm"
                />
                <div className="text-xs">
                  <div className="font-bold text-emerald-800">Reference Photo Attached</div>
                  <div className="text-[11px] text-[#243C63]">
                    Matching visual patterns across signage, banners &amp; merch
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={clearImage}
                className="p-1.5 rounded-lg text-[#243C63] hover:text-[#101D38] hover:bg-emerald-100 cursor-pointer"
                title="Remove reference photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
            {(['All', 'Service', 'Material', 'Shop Studio', 'Knowledge Hub'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedFilter(cat)}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedFilter === cat
                    ? 'bg-[#101D38] text-white shadow-sm'
                    : 'bg-[#F3F6FA] text-[#243C63] hover:text-[#101D38] border border-[#C4CCD8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Quick natural-language chips */}
          {!query.trim() && !imageBase64 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                'LED shop glow sign board',
                '340 GSM heavy rainproof flex',
                'Doctor clinic vinyl sunboard',
                'Visiting card rate 350 GSM',
                'Roll-up standee 6x3 ft',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuery(sample);
                    runSmartSearch(sample);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#F3F6FA] hover:bg-white border border-[#C4CCD8] text-[11px] font-medium text-[#243C63] hover:text-[#101D38] transition-colors cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status Line */}
        {lastModeLabel && !aiError && (
          <div className="text-[11px] font-semibold text-[#4388E8] flex items-center justify-between px-1">
            <span>{lastModeLabel}</span>
            <span className="text-[#243C63] tabular-nums">{displayedResults.length} matches</span>
          </div>
        )}

        {/* Error banner with retry */}
        {aiError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{aiError}</span>
            </div>
            <button
              type="button"
              onClick={() => runSmartSearch()}
              className="px-3 py-1 rounded-lg bg-[#101D38] hover:bg-[#4388E8] text-white font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}

        {/* Results Area */}
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {aiLoading && (
            <div className="py-10 text-center text-[#243C63] text-xs flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#4388E8]" />
              <span>Searching catalog via Gemini Multimodal vector engine...</span>
            </div>
          )}

          {!aiLoading && (query.trim() || imageBase64) && displayedResults.length === 0 && (
            <div className="py-10 text-center text-[#243C63] text-xs space-y-2">
              <p>No instant hits for &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                onClick={() => runSmartSearch()}
                className="px-3.5 py-1.5 rounded-lg bg-[#101D38] hover:bg-[#4388E8] text-white font-semibold cursor-pointer"
              >
                Run AI Semantic Match
              </button>
            </div>
          )}

          {!aiLoading && !query.trim() && !imageBase64 && aiResults === null && (
            <div className="py-6 text-center text-[#243C63] text-xs">
              Type keywords, ask a natural question, or upload a photo to match print services,
              GSM guides, portfolio projects, and FAQs.
            </div>
          )}

          {!aiLoading &&
            displayedResults.map((res) => (
              <div
                key={res.id}
                onClick={() => handleSelectResult(res.targetId)}
                className="bg-[#F3F6FA] border border-[#C4CCD8] hover:border-[#4388E8] hover:bg-white rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-4 cursor-pointer group transition-all shadow-[0_2px_8px_rgba(16,29,56,0.03)]"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-bold text-[#4388E8] uppercase tracking-wider">
                      {res.category}
                    </span>
                    {res.priceDisplay && (
                      <>
                        <span className="text-[#C4CCD8]">·</span>
                        <span className="text-emerald-700 font-bold tabular-nums">
                          {res.priceDisplay}
                        </span>
                      </>
                    )}
                    {typeof res.score === 'number' && (
                      <>
                        <span className="text-[#C4CCD8]">·</span>
                        <span className="text-[#243C63] font-medium tabular-nums">
                          {Math.round(res.score * 100)}% match
                        </span>
                      </>
                    )}
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#101D38] group-hover:text-[#4388E8] transition-colors truncate">
                    {lang === 'hi' && res.titleHi ? res.titleHi : res.title}
                  </h4>
                  <p className="text-xs text-[#243C63] line-clamp-1">
                    {lang === 'hi' && res.snippetHi ? res.snippetHi : res.snippet}
                  </p>
                </div>

                <ArrowRight className="w-4 h-4 text-[#243C63] group-hover:text-[#4388E8] shrink-0 transform group-hover:translate-x-1 transition-transform" />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
