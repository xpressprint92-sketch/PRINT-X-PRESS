import React from 'react';
import { X, Check, MessageCircle, Phone } from 'lucide-react';
import { ServiceItem } from '../types';
import { BUSINESS_INFO } from '../data/printingData';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  lang: 'en' | 'hi';
  onSelectForQuote: (slug: string) => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  onClose,
  lang,
  onSelectForQuote,
}) => {
  if (!service) return null;

  const whatsappMessage = encodeURIComponent(
    `Hello PRINT X PRESS! I would like to inquire about "${service.title}" in Patna.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col text-neutral-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with image */}
        <div className="relative h-48 sm:h-56 bg-neutral-100 overflow-hidden shrink-0">
          <img
            src={service.image}
            alt={service.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/85 via-neutral-950/35 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 p-2 rounded-lg bg-white/95 text-neutral-800 hover:text-neutral-950 hover:bg-white border border-neutral-200 transition-colors cursor-pointer shadow-sm"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-6 right-6">
            <span className="text-[11px] font-bold text-rose-300 uppercase tracking-widest">
              {service.category.replace('-', ' ')}
            </span>
            <h3 className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
              {lang === 'en' ? service.title : service.titleHi}
            </h3>
            <div className="text-sm font-mono font-bold text-emerald-300 mt-1 tabular-nums">
              Starting from {service.priceDisplay}
            </div>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-6 text-neutral-700 text-sm bg-white">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1.5">
              {lang === 'en' ? 'Overview' : 'विवरण'}
            </h4>
            <p className="leading-relaxed text-neutral-700">
              {lang === 'en' ? service.longDescription : service.longDescriptionHi}
            </p>
          </div>

          {/* Technical Specifications */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-[#FAFAF9] border border-neutral-200 text-xs">
            <div>
              <div className="text-neutral-500 font-medium">Material / GSM</div>
              <div className="font-semibold text-neutral-900 mt-0.5">{service.specs.material}</div>
            </div>
            <div>
              <div className="text-neutral-500 font-medium">Durability</div>
              <div className="font-semibold text-neutral-900 mt-0.5">{service.specs.durability}</div>
            </div>
            <div>
              <div className="text-neutral-500 font-medium">Turnaround</div>
              <div className="font-semibold text-neutral-900 mt-0.5">{service.specs.turnaround}</div>
            </div>
            <div>
              <div className="text-neutral-500 font-medium">Finishing</div>
              <div className="font-semibold text-neutral-900 mt-0.5">{service.specs.finish}</div>
            </div>
          </div>

          {/* Standard Size & Pricing Variants */}
          {service.variants && service.variants.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                {lang === 'en' ? 'Standard Sizes & Price Options' : 'मानक साइज एवं मूल्य सूची'}
              </h4>
              <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 overflow-hidden bg-[#FAFAF9]">
                {service.variants.map((v, idx) => (
                  <div key={idx} className="flex items-center justify-between px-4 py-2.5 text-xs">
                    <span className="font-medium text-neutral-800">{v.size}</span>
                    <span className="font-mono font-bold text-emerald-700 tabular-nums">
                      ₹{v.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Service features checklist */}
          <div className="space-y-1.5 text-xs text-neutral-700">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Full color high-resolution UV &amp; solvent printing</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Custom size fabrication available on request</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>Free design review &amp; artwork layout assistance</span>
            </div>
          </div>
        </div>

        {/* Modal Footer actions */}
        <div className="p-4 sm:p-5 bg-[#FAFAF9] border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onSelectForQuote(service.slug);
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-neutral-900 hover:bg-rose-600 transition-colors cursor-pointer"
          >
            {lang === 'en' ? 'Request Custom Size Quote' : 'कस्टम साइज कोटेशन भेजें'}
          </button>

          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/917481068602?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Inquiry</span>
            </a>
            <a
              href={`tel:${BUSINESS_INFO.phonePrimary}`}
              className="p-2.5 rounded-xl text-neutral-700 hover:text-neutral-950 bg-white hover:bg-neutral-100 border border-neutral-200 transition-colors"
              title="Call Us"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
