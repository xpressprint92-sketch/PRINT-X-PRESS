import React, { useState, useMemo } from 'react';
import { Search, FileText, ArrowUpRight } from 'lucide-react';
import { SERVICES_DATA } from '../data/printingData';
import { CategoryId, ServiceItem } from '../types';
import { ServiceDetailModal } from './ServiceDetailModal';
import { SwissParallaxWatermark, SwissParallaxAura, SwissParallaxElement } from './common/SwissParallax';
import { TiltCard } from './common/TiltCard';
import { resolveProductImage } from '../data/productImages';

interface ServicesCatalogProps {
  lang: 'en' | 'hi';
  onSelectForQuote: (slug: string) => void;
}

export const ServicesCatalog: React.FC<ServicesCatalogProps> = ({ lang, onSelectForQuote }) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeModalService, setActiveModalService] = useState<ServiceItem | null>(null);

  const categories: { id: CategoryId; label: string; labelHi: string }[] = [
    { id: 'all', label: 'All Services', labelHi: 'सभी सेवाएं' },
    { id: 'large-format', label: 'Flex & Large Format', labelHi: 'फ्लेक्स व लार्ज फॉर्मेट' },
    { id: 'signage', label: '3D LED Glow Signs', labelHi: '3D LED ग्लो साइन' },
    { id: 'business', label: 'Business Essentials', labelHi: 'विजिटिंग कार्ड्स व पर्चे' },
    { id: 'apparel-gifts', label: 'T-Shirts & Gifts', labelHi: 'टी-शर्ट एवं गिफ्ट्स' },
  ];

  const filteredServices = useMemo(() => {
    return SERVICES_DATA.filter((service) => {
      const matchesCat = selectedCategory === 'all' || service.category === selectedCategory;
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        service.title.toLowerCase().includes(query) ||
        service.titleHi.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        service.specs.material.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section id="services" className="py-16 sm:py-24 bg-[#F3F6FA] border-b border-[#C4CCD8]/60 relative overflow-hidden">
      {/* Swiss Editorial Parallax Watermark & Ambient Aura */}
      <SwissParallaxWatermark text="02" speed={0.16} />
      <SwissParallaxAura color="rgba(67, 136, 232, 0.06)" size={540} position="top-right" speed={0.12} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#4388E8]">
                {lang === 'en' ? '02 · Commercial Print Capabilities' : '02 · संपूर्ण प्रिंटिंग सेवाएं'}
              </span>
              <SwissParallaxElement speed={-0.08} className="hidden sm:inline-block">
                <span className="font-mono text-[10px] tracking-wider text-[#243C63]">
                  · 2400 DPI · UV &amp; SOLVENT
                </span>
              </SwissParallaxElement>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#101D38] tracking-tight text-balance">
              {lang === 'en' ? 'Our Printing Services & Rates' : 'हमारी सेवाएं एवं फैक्टरी रेट्स'}
            </h2>
            <p className="text-sm sm:text-base text-[#243C63]">
              {lang === 'en'
                ? 'From heavy-duty outdoor hoardings to precision foil-stamped business cards, explore all commercial printing capabilities in Patna.'
                : 'बड़े आउटडोर होर्डिंग से लेकर आकर्षक विजिटिंग कार्ड और कस्टम गिफ्ट्स तक, PRINT X PRESS में सब कुछ उपलब्ध है।'}
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#243C63] pointer-events-none" />
            <input
              type="text"
              placeholder={lang === 'en' ? 'Filter services (e.g. flex, mug)...' : 'खोजें (जैसे फ्लेक्स, मग)...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#C4CCD8] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#101D38] placeholder:text-[#243C63]/60 focus:outline-none focus:border-[#4388E8] transition-colors shadow-[0_2px_10px_rgba(16,29,56,0.04)]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-8 border-b border-[#C4CCD8]/60">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#101D38] text-white shadow-sm'
                  : 'bg-white text-[#243C63] hover:text-[#101D38] border border-[#C4CCD8]/80 hover:border-[#4388E8]/50'
              }`}
            >
              {lang === 'en' ? cat.label : cat.labelHi}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        {filteredServices.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#C4CCD8]">
            <p className="text-[#243C63] text-sm">
              {lang === 'en' ? 'No printing services matched your filter.' : 'आपकी खोज के अनुसार कोई सेवा नहीं मिली।'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-semibold text-[#4388E8] hover:text-[#243C63] cursor-pointer"
            >
              {lang === 'en' ? 'Clear filters' : 'सभी सेवाएं देखें'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <TiltCard
                key={service.id}
                className="group rounded-2xl bg-white border border-[#C4CCD8]/70 hover:border-[#4388E8] transition-colors duration-200 flex flex-col overflow-hidden shadow-[0_6px_24px_rgba(16,29,56,0.05)] hover:shadow-[0_18px_38px_rgba(16,29,56,0.12)]"
              >
                {/* Image showcase */}
                <div
                  className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-[#F3F6FA] to-[#E3E8F2] cursor-pointer"
                  onClick={() => setActiveModalService(service)}
                >
                  <div className="absolute inset-0 flex items-center justify-center text-[#101D38]/20 pointer-events-none">
                    <FileText className="w-10 h-10" />
                  </div>
                  <img
                    src={resolveProductImage(service.slug, service.image)}
                    alt={service.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="relative z-[1] w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.src !== window.location.origin + service.image && !img.dataset.retried) {
                        img.dataset.retried = '1';
                        img.src = service.image;
                      } else {
                        img.style.display = 'none';
                      }
                    }}
                  />
                  {/* Starting rate tag */}
                  <div className="z-[2] absolute bottom-3 left-3 font-mono text-xs font-bold text-white bg-[#101D38]/95 border border-[#C4CCD8]/30 px-2.5 py-1 rounded-md tabular-nums">
                    {service.priceDisplay}
                  </div>

                  {/* Turnaround marker */}
                  <div className="z-[2] absolute top-3 right-3 text-[11px] font-medium text-[#101D38] bg-white/95 px-2.5 py-1 rounded-md border border-[#C4CCD8]">
                    {service.specs.turnaround}
                  </div>
                </div>

                {/* Body info */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-[#4388E8] font-bold uppercase tracking-wider">
                      {service.category.replace('-', ' ')}
                    </div>
                    <h3
                      onClick={() => setActiveModalService(service)}
                      className="text-lg font-bold text-[#101D38] group-hover:text-[#4388E8] transition-colors cursor-pointer"
                    >
                      {lang === 'en' ? service.title : service.titleHi}
                    </h3>
                    <p className="text-xs text-[#243C63] line-clamp-2 leading-relaxed">
                      {lang === 'en' ? service.description : service.descriptionHi}
                    </p>
                  </div>

                  {/* Spec metadata */}
                  <div className="pt-3 border-t border-[#C4CCD8]/50 text-[11px] text-[#243C63] flex items-center justify-between">
                    <span className="truncate max-w-[155px] font-medium text-[#101D38]">{service.specs.material}</span>
                    <span className="text-[#C4CCD8]">·</span>
                    <span className="text-emerald-700 font-semibold">{service.specs.durability}</span>
                  </div>

                  {/* Action buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectForQuote(service.slug)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-white bg-[#101D38] hover:bg-[#4388E8] transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Request Quote' : 'कोटेशन लें'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveModalService(service)}
                      className="flex items-center justify-center gap-1 py-2 px-3 rounded-xl text-xs font-semibold text-[#101D38] bg-[#F3F6FA] hover:bg-[#E4EBF5] border border-[#C4CCD8]/80 transition-colors cursor-pointer"
                    >
                      <span>{lang === 'en' ? 'Specifications' : 'जानकारी'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#243C63]" />
                    </button>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {activeModalService && (
        <ServiceDetailModal
          service={activeModalService}
          onClose={() => setActiveModalService(null)}
          lang={lang}
          onSelectForQuote={onSelectForQuote}
        />
      )}
    </section>
  );
};
