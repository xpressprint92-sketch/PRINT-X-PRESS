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
  PORTFOLIO_DATA,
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
  category: 'Service' | 'Material' | 'Portfolio' | 'Knowledge Hub' | 'FAQ';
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

    PORTFOLIO_DATA.forEach((p) => {
      if (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      ) {
        matches.push({
          id: `port-${p.id}`,
          title: lang === 'en' ? p.title : p.titleHi,
          category: 'Portfolio',
          snippet: p.description,
          targetId: 'portfolio',
        });
      }
    });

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

    return matches.slice(0, 8);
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
          ? 'Gemini Embedding 2 · Image + Text Match'
          : 'Gemini Embedding 2 · Semantic Match'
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

  const displayedResults = aiResults !== null ? aiResults : instantMatches;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 p-4 bg-neutral-900/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-neutral-200 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose-600 block mb-0.5">
              Catalog & Visual Index
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-neutral-900 flex items-center gap-2 tracking-tight">
              <Sparkles className="w-4 h-4 text-rose-600" />
              <span>
                {lang === 'en'
                  ? 'Smart Semantic & Visual Print Search'
                  : 'स्मार्ट एवं फोटो प्रिंट सर्च'}
              </span>
            </h3>
            <p className="text-xs text-neutral-600 mt-0.5">
              {lang === 'en'
                ? 'Search naturally by description or upload a reference board/banner photo to match our services.'
                : 'बोलकर या फोटो अपलोड करके सही प्रिंटिंग सेवा, मटेरियल और रेट खोजें।'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-500 hover:text-neutral-900 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
            aria-label="Close Search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input + Image Upload + Smart Match Action */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2.5 bg-[#FAFAF9] border border-neutral-300 focus-within:border-neutral-900 rounded-xl px-4 py-2.5">
              <Search className="w-4 h-4 text-neutral-500 shrink-0" />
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
                className="w-full bg-transparent text-neutral-900 text-xs sm:text-sm placeholder:text-neutral-400 focus:outline-none"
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
                className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-neutral-100 border border-neutral-300 text-xs font-semibold text-neutral-800 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                title="Upload reference photo to find matching print product"
              >
                <ImagePlus className="w-4 h-4 text-emerald-600" />
                <span>{lang === 'en' ? 'Match Photo' : 'फोटो मैच'}</span>
              </button>

              <button
                type="button"
                onClick={() => runSmartSearch()}
                disabled={aiLoading || (!query.trim() && !imageBase64)}
                className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {aiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                )}
                <span>Smart Match</span>
              </button>
            </div>
          </div>

          {/* Attached reference image preview */}
          {imagePreviewUrl && (
            <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FAFAF9] border border-emerald-200">
              <div className="flex items-center gap-3">
                <img
                  src={imagePreviewUrl}
                  alt="Search Reference"
                  className="w-12 h-12 rounded-lg object-cover border border-neutral-200"
                />
                <div className="text-xs">
                  <div className="font-bold text-emerald-700">Reference Image Attached</div>
                  <div className="text-[11px] text-neutral-600">
                    Matching visually across signage, banners & merch via Gemini Embedding 2
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={clearImage}
                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 cursor-pointer"
                title="Remove reference photo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Quick natural-language chips */}
          {!query.trim() && !imageBase64 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                'LED shop sign board',
                '340 GSM rainproof flex',
                'Doctor clinic vinyl board',
                'Bulk visiting card rates',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuery(sample);
                    runSmartSearch(sample);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FAFAF9] hover:bg-neutral-100 border border-neutral-200 text-[11px] font-medium text-neutral-700 cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status / Provenance Line */}
        {lastModeLabel && !aiError && (
          <div className="text-[11px] font-semibold text-blue-700 flex items-center justify-between px-1">
            <span>{lastModeLabel}</span>
            <span className="text-neutral-500 tabular-nums">{displayedResults.length} matches</span>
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
              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}

        {/* Results Area */}
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {aiLoading && (
            <div className="py-10 text-center text-neutral-600 text-xs flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
              <span>Running multimodal vector match with Gemini Embedding 2...</span>
            </div>
          )}

          {!aiLoading && (query.trim() || imageBase64) && displayedResults.length === 0 && (
            <div className="py-10 text-center text-neutral-600 text-xs space-y-2">
              <p>No instant keyword hits for &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                onClick={() => runSmartSearch()}
                className="px-3.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white font-semibold cursor-pointer"
              >
                Run Semantic Match
              </button>
            </div>
          )}

          {!aiLoading && !query.trim() && !imageBase64 && aiResults === null && (
            <div className="py-6 text-center text-neutral-500 text-xs">
              Type keywords, ask a natural question, or upload a photo to match print services,
              GSM guides, portfolio projects, and FAQs.
            </div>
          )}

          {!aiLoading &&
            displayedResults.map((res) => (
              <div
                key={res.id}
                onClick={() => handleSelectResult(res.targetId)}
                className="bg-[#FAFAF9] border border-neutral-200 hover:border-neutral-900 rounded-xl p-4 flex items-center justify-between gap-4 cursor-pointer group transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-bold text-rose-600 uppercase tracking-wider">
                      {res.category}
                    </span>
                    {res.priceDisplay && (
                      <>
                        <span className="text-neutral-300">·</span>
                        <span className="text-emerald-700 font-semibold tabular-nums">
                          {res.priceDisplay}
                        </span>
                      </>
                    )}
                    {typeof res.score === 'number' && (
                      <>
                        <span className="text-neutral-300">·</span>
                        <span className="text-neutral-500 tabular-nums">
                          {Math.round(res.score * 100)}% match
                        </span>
                      </>
                    )}
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 group-hover:text-rose-600 transition-colors truncate">
                    {lang === 'hi' && res.titleHi ? res.titleHi : res.title}
                  </h4>
                  <p className="text-xs text-neutral-600 line-clamp-1">
                    {lang === 'hi' && res.snippetHi ? res.snippetHi : res.snippet}
                  </p>
                </div>

                <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 shrink-0 transform group-hover:translate-x-1 transition-transform" />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
