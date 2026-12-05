import React, { useState } from 'react';
import { Image as ImageIcon, MapPin, Maximize2, MessageCircle, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/printingData';
import { PortfolioItem } from '../types';

interface PortfolioGalleryProps {
  lang: 'en' | 'hi';
}

export const PortfolioGallery: React.FC<PortfolioGalleryProps> = ({ lang }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeLightboxItem, setActiveLightboxItem] = useState<PortfolioItem | null>(null);

  const categories = ['All', 'Large Format', 'Signage', 'Apparel & Gifts'];

  const filteredItems = PORTFOLIO_DATA.filter(
    (item) => selectedCategory === 'All' || item.category === selectedCategory
  );

  return (
    <section id="portfolio" className="py-16 sm:py-24 bg-[#ECEEF6]/70 border-b border-[#0B0F19]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#7C3AED]">
              {lang === 'en' ? '02 · Installed Work in Patna' : '02 · हमारा हालिया काम'}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B0F19] tracking-tight text-balance">
              {lang === 'en' ? 'Featured Project Showcase' : 'उत्कृष्ट प्रिंटिंग प्रोजेक्ट्स'}
            </h2>
            <p className="text-sm sm:text-base text-[#474D66]">
              {lang === 'en'
                ? 'High-impact outdoor hoardings, retail store signboards, and event banners printed right here in Patna.'
                : 'पटना और बिहार में हाल ही में स्थापित हमारे कुछ प्रमुख फ्लेक्स बोर्ड और LED ग्लो साइन प्रोजेक्ट्स।'}
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#0B0F19] text-white'
                    : 'bg-white text-[#474D66] hover:text-[#0B0F19] border border-[#0B0F19]/8'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveLightboxItem(item)}
              className="group relative rounded-2xl overflow-hidden bg-white border border-[#0B0F19]/8 hover:border-[#7C3AED]/40 transition-all duration-200 hover:-translate-y-0.5 shadow-[0_6px_24px_rgba(11,15,25,0.04)] hover:shadow-[0_14px_34px_rgba(109,40,217,0.10)] cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECEEF6] relative">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />

                <div className="absolute inset-0 bg-[#ECEEF6] flex items-center justify-center -z-10 text-neutral-400">
                  <ImageIcon className="w-10 h-10" />
                </div>

                {item.dimensions && (
                  <div className="absolute top-3 right-3 font-mono text-[11px] font-bold text-[#0B0F19] bg-white/95 px-2.5 py-1 rounded-md border border-[#0B0F19]/10 tabular-nums">
                    {item.dimensions}
                  </div>
                )}

                <div className="absolute top-3 left-3 w-8 h-8 rounded-lg bg-white/95 border border-[#0B0F19]/10 text-[#0B0F19] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-4 h-4" />
                </div>
              </div>

              <div className="p-4 space-y-1 bg-white border-t border-[#0B0F19]/6">
                <div className="text-[11px] font-bold text-[#4F46E5] uppercase tracking-wider">
                  {item.category}
                </div>
                <h3 className="text-base font-bold text-[#0B0F19] group-hover:text-[#6D28D9] transition-colors">
                  {lang === 'en' ? item.title : item.titleHi}
                </h3>
                {item.location && (
                  <div className="flex items-center gap-1 text-[11px] text-[#474D66]">
                    <MapPin className="w-3 h-3 text-[#7C3AED] shrink-0" />
                    <span>{item.location}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/65 backdrop-blur-sm animate-in fade-in"
          onClick={() => setActiveLightboxItem(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-2xl text-neutral-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-neutral-100">
              <img
                src={activeLightboxItem.image}
                alt={activeLightboxItem.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveLightboxItem(null)}
                className="absolute top-3 right-3 p-2 rounded-lg bg-white/95 text-neutral-800 hover:bg-white border border-neutral-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-rose-600 uppercase tracking-wider">
                    {activeLightboxItem.category}
                  </div>
                  <h3 className="text-xl font-bold text-neutral-950 mt-0.5">
                    {lang === 'en' ? activeLightboxItem.title : activeLightboxItem.titleHi}
                  </h3>
                </div>
                {activeLightboxItem.dimensions && (
                  <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#FAFAF9] border border-neutral-200 text-neutral-800 tabular-nums">
                    Size: {activeLightboxItem.dimensions}
                  </span>
                )}
              </div>

              <p className="text-sm text-neutral-600 leading-relaxed">
                {activeLightboxItem.description}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-neutral-200">
                <span className="text-xs text-neutral-600 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-600" />
                  <span>{activeLightboxItem.location || 'Patna, Bihar'}</span>
                </span>

                <a
                  href={`https://wa.me/917481068602?text=${encodeURIComponent(
                    `Hi! I saw the "${activeLightboxItem.title}" on your website and want something similar for my business.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{lang === 'en' ? 'Order Similar Design' : 'ऐसा डिजाइन ऑर्डर करें'}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
