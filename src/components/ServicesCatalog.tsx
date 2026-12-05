import React, { useState, useMemo } from 'react';
import { Search, FileText, ArrowUpRight } from 'lucide-react';
import { SERVICES_DATA } from '../data/printingData';
import { CategoryId, ServiceItem } from '../types';
import { ServiceDetailModal } from './ServiceDetailModal';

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
    <section id="services" className="py-16 sm:py-24 bg-[#F3F4FA] border-b border-[#0B0F19]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#7C3AED]">
              {lang === 'en' ? '01 · Commercial Print Capabilities' : '01 · संपूर्ण प्रिंटिंग सेवाएं'}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B0F19] tracking-tight text-balance">
              {lang === 'en' ? 'Our Printing Services & Rates' : 'हमारी सेवाएं एवं फैक्टरी रेट्स'}
            </h2>
            <p className="text-sm sm:text-base text-[#474D66]">
              {lang === 'en'
                ? 'From heavy-duty outdoor hoardings to precision foil-stamped business cards, explore all commercial printing capabilities in Patna.'
                : 'बड़े आउटडोर होर्डिंग से लेकर आकर्षक विजिटिंग कार्ड और कस्टम गिफ्ट्स तक, PRINT X PRESS में सब कुछ उपलब्ध है।'}
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#474D66] pointer-events-none" />
            <input
              type="text"
              placeholder={lang === 'en' ? 'Filter services (e.g. flex, mug)...' : 'खोजें (जैसे फ्लेक्स, मग)...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#0B0F19]/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#0B0F19] placeholder:text-[#787F99] focus:outline-none focus:border-[#7C3AED] transition-colors shadow-[0_2px_10px_rgba(11,15,25,0.03)]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-8 border-b border-[#0B0F19]/8">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#0B0F19] text-white shadow-sm'
                  : 'bg-white text-[#474D66] hover:text-[#0B0F19] border border-[#0B0F19]/8 hover:border-[#0B0F19]/20'
              }`}
            >
              {lang === 'en' ? cat.label : cat.labelHi}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        {filteredServices.length === 0 ? (
          <div className="text-center py-16 bg-[#FAFAF9] rounded-2xl border border-neutral-200">
            <p className="text-neutral-600 text-sm">
              {lang === 'en' ? 'No printing services matched your filter.' : 'आपकी खोज के अनुसार कोई सेवा नहीं मिली।'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
            >
              {lang === 'en' ? 'Clear filters' : 'सभी सेवाएं देखें'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="group rounded-2xl bg-white border border-[#0B0F19]/8 hover:border-[#7C3AED]/40 transition-all duration-200 flex flex-col overflow-hidden hover:-translate-y-0.5 shadow-[0_6px_24px_rgba(11,15,25,0.04)] hover:shadow-[0_14px_34px_rgba(109,40,217,0.10)]"
              >
                {/* Image showcase */}
                <div
                  className="relative aspect-[16/10] overflow-hidden bg-[#ECEEF6] cursor-pointer"
                  onClick={() => setActiveModalService(service)}
                >
                  <img
                    src={service.image}
                    alt={service.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                  {/* Starting rate tag */}
                  <div className="absolute bottom-3 left-3 font-mono text-xs font-bold text-white bg-[#0B0F19]/90 px-2.5 py-1 rounded-md tabular-nums">
                    {service.priceDisplay}
                  </div>

                  {/* Turnaround marker */}
                  <div className="absolute top-3 right-3 text-[11px] font-medium text-[#0B0F19] bg-white/95 px-2.5 py-1 rounded-md border border-[#0B0F19]/10">
                    {service.specs.turnaround}
                  </div>
                </div>

                {/* Body info */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-[#7C3AED] font-bold uppercase tracking-wider">
                      {service.category.replace('-', ' ')}
                    </div>
                    <h3
                      onClick={() => setActiveModalService(service)}
                      className="text-lg font-bold text-[#0B0F19] group-hover:text-[#6D28D9] transition-colors cursor-pointer"
                    >
                      {lang === 'en' ? service.title : service.titleHi}
                    </h3>
                    <p className="text-xs text-[#474D66] line-clamp-2 leading-relaxed">
                      {lang === 'en' ? service.description : service.descriptionHi}
                    </p>
                  </div>

                  {/* Spec metadata */}
                  <div className="pt-3 border-t border-[#0B0F19]/8 text-[11px] text-[#474D66] flex items-center justify-between">
                    <span className="truncate max-w-[155px] font-medium text-[#0B0F19]">{service.specs.material}</span>
                    <span className="text-[#0B0F19]/20">·</span>
                    <span className="text-emerald-700 font-semibold">{service.specs.durability}</span>
                  </div>

                  {/* Action buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectForQuote(service.slug)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-white bg-[#0B0F19] hover:bg-[#6D28D9] transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Request Quote' : 'कोटेशन लें'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveModalService(service)}
                      className="flex items-center justify-center gap-1 py-2 px-3 rounded-xl text-xs font-semibold text-[#0B0F19] bg-[#F3F4FA] hover:bg-[#ECEEF6] border border-[#0B0F19]/8 transition-colors cursor-pointer"
                    >
                      <span>{lang === 'en' ? 'Specifications' : 'जानकारी'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#474D66]" />
                    </button>
                  </div>
                </div>
              </div>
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
