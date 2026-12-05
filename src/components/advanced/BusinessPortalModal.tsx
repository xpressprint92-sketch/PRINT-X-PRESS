import React, { useState } from 'react';
import { Building2, RotateCcw, X, Check } from 'lucide-react';
import { usePrintStore } from '../../context/PrintStore';
import { BUSINESS_INFO } from '../../data/printingData';

interface BusinessPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const BusinessPortalModal: React.FC<BusinessPortalModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const { orders } = usePrintStore();
  const [reorderedId, setReorderedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleBusinessReorder = (orderId: string, product: string, size: string, qty: string) => {
    setReorderedId(orderId);
    const msg =
      `*B2B Quick Reorder - PRINT X PRESS*\n` +
      `Ref Order: ${orderId}\nProduct: ${product}\nSize: ${size}\nQty: ${qty}`;
    const url = `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl max-w-4xl w-full p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Close Business Portal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 pr-10">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em]">
              <Building2 className="w-3.5 h-3.5" />
              <span>B2B Corporate Desk</span>
            </div>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'Business Customer Portal' : 'व्यावसायिक ग्राहक पोर्टल'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Manage corporate print accounts, saved brand templates, bulk orders, and GST invoices.'
                : 'कॉर्पोरेट प्रिंट खाते, सहेजे गए ब्रांड डिज़ाइन और थोक ऑर्डर प्रबंधित करें।'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5 space-y-1.5">
              <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">
                Corporate Account
              </span>
              <h3 className="text-lg font-extrabold text-neutral-900">Patna Enterprises</h3>
              <p className="text-xs text-neutral-600 font-mono">GSTIN: 10AAAAA0000A1Z5</p>
            </div>
            <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5 space-y-1.5">
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                Credit Facility
              </span>
              <h3 className="text-lg font-extrabold text-neutral-900">Active (Net 30)</h3>
              <p className="text-xs text-neutral-600 tabular-nums">Available Limit: ₹50,000</p>
            </div>
            <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5 space-y-1.5">
              <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                Recurring SKUs
              </span>
              <h3 className="text-lg font-extrabold text-neutral-900 tabular-nums">
                14 Templates
              </h3>
              <p className="text-xs text-neutral-600">Ready for 1-click repeat print</p>
            </div>
          </div>

          {/* Previous Orders & Quick Reorder */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
              Frequently Ordered Business Items
            </h3>
            <div className="space-y-3">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div>
                    <span className="text-xs font-bold text-rose-600 tabular-nums">{o.orderId}</span>
                    <h4 className="text-base font-bold text-neutral-900">{o.product}</h4>
                    <p className="text-xs text-neutral-600">
                      Size: {o.size} · Qty: {o.quantity}
                    </p>
                  </div>
                  <button
                    onClick={() => handleBusinessReorder(o.orderId, o.product, o.size, o.quantity)}
                    className="py-2.5 px-5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {reorderedId === o.orderId ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <RotateCcw className="w-4 h-4" />
                    )}
                    <span>{reorderedId === o.orderId ? 'Sent to Desk' : 'Quick Reorder'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
