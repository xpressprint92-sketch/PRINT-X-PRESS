import React, { useState } from 'react';
import { Layers, Check, Sparkles, Calculator, Shield, Star } from 'lucide-react';
import {
  MATERIALS_COMPARISON_DATA,
  MaterialComparisonSpec,
} from '../../data/materialsComparisonData';
import { usePrintStore } from '../../context/PrintStore';

interface MaterialComparisonToolProps {
  lang: 'en' | 'hi';
  onQuoteRedirect?: () => void;
}

export const MaterialComparisonTool: React.FC<MaterialComparisonToolProps> = ({
  lang,
  onQuoteRedirect,
}) => {
  const { openSmartTool } = usePrintStore();
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'star-flex-340',
    'acrylic-3d',
    'acp-sheet',
  ]);
  const [viewMode, setViewMode] = useState<'compare' | 'table'>('compare');

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const selectedItems: MaterialComparisonSpec[] = selectedIds
    .map((id) => MATERIALS_COMPARISON_DATA.find((m) => m.id === id))
    .filter((m): m is MaterialComparisonSpec => Boolean(m));

  const renderStars = (count: number) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`w-3 h-3 ${
            n <= count ? 'text-[#4388E8] fill-[#4388E8]' : 'text-[#C4CCD8]/25'
          }`}
        />
      ))}
    </div>
  );

  const handleGoQuote = () => {
    if (onQuoteRedirect) {
      onQuoteRedirect();
    } else {
      openSmartTool('quote-pdf');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Controls & View Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#C4CCD8] flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#4388E8]" />
          <span>
            {lang === 'en'
              ? 'Select up to 3 substrates to compare side-by-side across all 8 options:'
              : 'सभी 8 विकल्पों में से तुलना करने के लिए अधिकतम 3 सामग्री चुनें:'}
          </span>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setViewMode('compare')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              viewMode === 'compare'
                ? 'bg-[#4388E8] text-white border-[#4388E8]'
                : 'bg-[#101D38] text-[#C4CCD8] border-[#C4CCD8]/20 hover:text-white'
            }`}
          >
            {lang === 'en' ? 'Side-by-Side Cards' : 'तुलनात्मक कार्ड'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              viewMode === 'table'
                ? 'bg-[#4388E8] text-white border-[#4388E8]'
                : 'bg-[#101D38] text-[#C4CCD8] border-[#C4CCD8]/20 hover:text-white'
            }`}
          >
            {lang === 'en' ? 'Full 8-Material Matrix' : 'सभी 8 सामग्री तालिका'}
          </button>
        </div>
      </div>

      {/* 8-Substrate Toggle Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {MATERIALS_COMPARISON_DATA.map((mat) => {
          const isPicked = selectedIds.includes(mat.id);
          return (
            <button
              key={mat.id}
              type="button"
              onClick={() => toggleSelect(mat.id)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                isPicked
                  ? 'bg-[#4388E8]/20 border-[#4388E8] text-white'
                  : 'bg-[#101D38] border-[#C4CCD8]/20 text-[#C4CCD8] hover:text-white hover:border-[#C4CCD8]/45'
              }`}
            >
              {isPicked && <Check className="w-3.5 h-3.5 shrink-0 text-[#4388E8]" />}
              <span className="truncate">{lang === 'en' ? mat.shortName : mat.shortNameHi}</span>
            </button>
          );
        })}
      </div>

      {viewMode === 'compare' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {selectedItems.map((mat) => (
            <div
              key={mat.id}
              className="bg-[#1C3057] border border-[#C4CCD8]/25 rounded-2xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#C4CCD8]/15">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#4388E8]">
                      {lang === 'en' ? mat.priceTier : mat.priceTierHi}
                    </span>
                    <h3 className="text-lg font-extrabold text-white mt-0.5">
                      {lang === 'en' ? mat.name : mat.nameHi}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#101D38] border border-[#C4CCD8]/30 text-[#C4CCD8] text-xs font-extrabold tabular-nums shrink-0">
                    {mat.priceRate}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4CCD8]/65 block">
                      {lang === 'en' ? 'Outdoor / Structural Lifespan' : 'टिकाऊपन'}
                    </span>
                    <p className="text-emerald-400 font-bold mt-0.5">
                      {lang === 'en' ? mat.durability : mat.durabilityHi}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4CCD8]/65 block">
                      {lang === 'en' ? 'Surface Appearance' : 'लुक एवं फिनिश'}
                    </span>
                    <p className="text-white/90 leading-relaxed mt-0.5">
                      {lang === 'en' ? mat.appearance : mat.appearanceHi}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4CCD8]/65 block">
                      {lang === 'en' ? 'Recommended Usage' : 'सर्वोत्तम उपयोग'}
                    </span>
                    <p className="text-[#C4CCD8] leading-relaxed mt-0.5">
                      {lang === 'en' ? mat.usage : mat.usageHi}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#C4CCD8]/15">
                    <div>
                      <span className="text-[10px] text-[#C4CCD8]/65 block mb-1">
                        {lang === 'en' ? 'Weather Proofing' : 'मौसम सुरक्षा'}
                      </span>
                      {renderStars(mat.weatherResistance)}
                    </div>
                    <div>
                      <span className="text-[10px] text-[#C4CCD8]/65 block mb-1">
                        {lang === 'en' ? 'Visual Prestige' : 'प्रीमियम लुक'}
                      </span>
                      {renderStars(mat.luxuryFinish)}
                    </div>
                  </div>

                  <div className="pt-2 space-y-1">
                    {(lang === 'en' ? mat.highlights : mat.highlightsHi).map((pt) => (
                      <div key={pt} className="flex items-start gap-2 text-[11px] text-[#C4CCD8]">
                        <Sparkles className="w-3 h-3 text-[#4388E8] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoQuote}
                className="w-full py-2.5 px-4 rounded-xl bg-[#243C63] hover:bg-[#4388E8] border border-[#C4CCD8]/25 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Calculate PDF Quote' : 'PDF कोटेशन बनाएं'}</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[760px]">
              <thead className="bg-[#101D38] border-b border-[#C4CCD8]/20 text-[11px] uppercase tracking-wider text-[#C4CCD8]">
                <tr>
                  <th className="py-3.5 px-4">{lang === 'en' ? 'Material' : 'मटेरियल'}</th>
                  <th className="py-3.5 px-4">{lang === 'en' ? 'Patna Rate' : 'रेट'}</th>
                  <th className="py-3.5 px-4">{lang === 'en' ? 'Durability' : 'टिकाऊपन'}</th>
                  <th className="py-3.5 px-4">{lang === 'en' ? 'Appearance' : 'दिखावट'}</th>
                  <th className="py-3.5 px-4">{lang === 'en' ? 'Best Usage' : 'उपयोग'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C4CCD8]/15">
                {MATERIALS_COMPARISON_DATA.map((mat) => (
                  <tr key={mat.id} className="hover:bg-[#243C63]/50 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">
                      <div>{lang === 'en' ? mat.name : mat.nameHi}</div>
                      <span className="text-[10px] font-semibold text-[#4388E8]">
                        {lang === 'en' ? mat.priceTier : mat.priceTierHi}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#C4CCD8] tabular-nums whitespace-nowrap">
                      {mat.priceRate}
                    </td>
                    <td className="py-3.5 px-4 text-emerald-400 font-semibold whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Shield className="w-3.5 h-3.5 shrink-0" />
                        {lang === 'en' ? mat.durability : mat.durabilityHi}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#C4CCD8] max-w-xs">
                      {lang === 'en' ? mat.appearance : mat.appearanceHi}
                    </td>
                    <td className="py-3.5 px-4 text-[#C4CCD8]/85 max-w-xs">
                      {lang === 'en' ? mat.bestFor : mat.bestForHi}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
