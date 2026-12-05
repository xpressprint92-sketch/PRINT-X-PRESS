import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { KNOWLEDGE_ARTICLES, KnowledgeArticleItem } from '../data/printingData';

interface PrintingKnowledgeHubProps {
  lang: 'en' | 'hi';
}

export const PrintingKnowledgeHub: React.FC<PrintingKnowledgeHubProps> = ({ lang }) => {
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticleItem | null>(null);

  return (
    <section id="knowledge-hub" className="py-16 sm:py-20 bg-[#ECEEF6]/60 border-b border-[#0B0F19]/8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-[#7C3AED] text-xs font-mono font-bold uppercase tracking-widest">
              {lang === 'en' ? '06 · Expert Insights' : '06 · विशेषज्ञ ज्ञान'}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B0F19] tracking-tight text-balance">
              {lang === 'en' ? 'Printing Knowledge Hub' : 'प्रिंटिंग ज्ञान केंद्र'}
            </h2>
            <p className="text-sm sm:text-base text-[#474D66]">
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
              className="bg-white border border-[#0B0F19]/8 rounded-2xl p-6 flex flex-col justify-between hover:border-[#7C3AED]/40 transition-all shadow-[0_6px_24px_rgba(11,15,25,0.03)] cursor-pointer group"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#4F46E5] font-bold uppercase tracking-wider">
                    {article.category}
                  </span>
                  <span className="font-mono text-[#474D66] font-medium">{article.readTime}</span>
                </div>

                <h3 className="text-lg font-bold text-[#0B0F19] group-hover:text-[#6D28D9] transition-colors">
                  {lang === 'en' ? article.title : article.titleHi}
                </h3>

                <p className="text-xs sm:text-sm text-[#474D66] leading-relaxed">
                  {lang === 'en' ? article.summary : article.summaryHi}
                </p>
              </div>

              <div className="pt-5 mt-5 border-t border-[#0B0F19]/6 flex items-center justify-between text-xs font-bold text-[#7C3AED]">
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-sm animate-in fade-in"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto text-neutral-900"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              className="absolute top-5 right-5 p-2 text-neutral-500 hover:text-neutral-950 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="text-rose-600 text-xs font-bold uppercase tracking-wider">
                {selectedArticle.category}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-950">
                {lang === 'en' ? selectedArticle.title : selectedArticle.titleHi}
              </h2>
            </div>

            <div className="text-xs sm:text-sm text-neutral-700 leading-relaxed space-y-4 bg-[#FAFAF9] p-6 rounded-xl border border-neutral-200">
              <p>{lang === 'en' ? selectedArticle.content : selectedArticle.contentHi}</p>
            </div>

            <div className="pt-4 border-t border-neutral-200 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="py-2.5 px-6 rounded-xl bg-neutral-900 hover:bg-rose-600 text-white font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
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
