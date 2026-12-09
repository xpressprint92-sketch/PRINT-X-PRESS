import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { KNOWLEDGE_ARTICLES, KnowledgeArticleItem } from '../data/printingData';
import { SwissParallaxWatermark, SwissParallaxAura, SwissParallaxElement } from './common/SwissParallax';

interface PrintingKnowledgeHubProps {
  lang: 'en' | 'hi';
}

export const PrintingKnowledgeHub: React.FC<PrintingKnowledgeHubProps> = ({ lang }) => {
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticleItem | null>(null);

  return (
    <section id="knowledge-hub" className="py-16 sm:py-20 bg-[#F3F6FA] border-b border-[#C4CCD8]/60 relative overflow-hidden">
      {/* Swiss Editorial Parallax Watermark & Ambient Aura */}
      <SwissParallaxWatermark text="06" speed={0.18} align="right" />
      <SwissParallaxAura color="rgba(67, 136, 232, 0.06)" size={520} position="top-right" speed={0.1} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-[#4388E8] text-xs font-mono font-bold uppercase tracking-widest">
                {lang === 'en' ? '06 · Expert Insights' : '06 · विशेषज्ञ ज्ञान'}
              </span>
              <SwissParallaxElement speed={-0.08} className="hidden sm:inline-block">
                <span className="font-mono text-[10px] tracking-wider text-[#243C63]">
                  · BIHAR PRESS ARCHIVES
                </span>
              </SwissParallaxElement>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#101D38] tracking-tight text-balance">
              {lang === 'en' ? 'Printing Knowledge Hub' : 'प्रिंटिंग ज्ञान केंद्र'}
            </h2>
            <p className="text-sm sm:text-base text-[#243C63]">
              {lang === 'en'
                ? 'Expert articles, material selection guides, and maintenance tips to help you make informed printing decisions.'
                : 'सूचित प्रिंटिंग निर्णय लेने में आपकी सहायता के लिए विशेषज्ञ लेख, सामग्री चयन मार्गदर्शिकाएँ और रखरखाव युक्तियाँ।'}
            </p>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {KNOWLEDGE_ARTICLES.map((article) => (
            <div
              key={article.id}
              onClick={() => setSelectedArticle(article)}
              className="bg-white border border-[#C4CCD8]/70 rounded-2xl p-6 flex flex-col justify-between hover:border-[#4388E8] transition-all shadow-[0_6px_24px_rgba(16,29,56,0.04)] cursor-pointer group"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#4388E8] font-bold uppercase tracking-wider">
                    {article.category}
                  </span>
                  <span className="font-mono text-[#243C63] font-medium">{article.readTime}</span>
                </div>

                <h3 className="text-lg font-bold text-[#101D38] group-hover:text-[#4388E8] transition-colors">
                  {lang === 'en' ? article.title : article.titleHi}
                </h3>

                <p className="text-xs sm:text-sm text-[#243C63] leading-relaxed">
                  {lang === 'en' ? article.summary : article.summaryHi}
                </p>
              </div>

              <div className="pt-5 mt-5 border-t border-[#C4CCD8]/40 flex items-center justify-between text-xs font-bold text-[#4388E8]">
                <span>{lang === 'en' ? 'Read Full Guide' : 'पूरा लेख पढ़ें'}</span>
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Article Detail Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101D38]/75 backdrop-blur-sm animate-in fade-in"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-white border border-[#C4CCD8] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto text-[#101D38]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              className="absolute top-5 right-5 p-2 text-[#243C63] hover:text-[#101D38] rounded-lg hover:bg-[#F3F6FA] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="text-[#4388E8] text-xs font-bold uppercase tracking-wider">
                {selectedArticle.category}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#101D38]">
                {lang === 'en' ? selectedArticle.title : selectedArticle.titleHi}
              </h2>
            </div>

            <div className="text-xs sm:text-sm text-[#243C63] leading-relaxed space-y-4 bg-[#F3F6FA] p-6 rounded-xl border border-[#C4CCD8]/70">
              <p>{lang === 'en' ? selectedArticle.content : selectedArticle.contentHi}</p>
            </div>

            <div className="pt-4 border-t border-[#C4CCD8]/60 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="py-2.5 px-6 rounded-xl bg-[#101D38] hover:bg-[#4388E8] text-white font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
