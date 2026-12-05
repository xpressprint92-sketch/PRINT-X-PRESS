import React, { useState } from 'react';
import {
  ShoppingBag,
  FileText,
  Image as ImageIcon,
  Receipt,
  RotateCcw,
  X,
  CheckCircle2,
} from 'lucide-react';
import { usePrintStore, OrderItem } from '../../context/PrintStore';

interface CustomerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
  onOpenTracker: () => void;
  onOpenProofs: () => void;
  onOpenReorder: (order: OrderItem) => void;
}

export const CustomerDashboardModal: React.FC<CustomerDashboardModalProps> = ({
  isOpen,
  onClose,
  lang,
  onOpenTracker,
  onOpenProofs,
  onOpenReorder,
}) => {
  const { orders, designProofs } = usePrintStore();
  const [activeTab, setActiveTab] = useState<
    'orders' | 'quotes' | 'files' | 'proofs' | 'invoices'
  >('orders');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  if (!isOpen) return null;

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
          aria-label="Close Dashboard"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 pr-10">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em] block">
              {lang === 'en' ? 'Customer Portal' : 'कस्टमर पोर्टल'}
            </span>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'My Print Dashboard' : 'मेरा प्रिंट डैशबोर्ड'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Manage your orders, design proofs, saved files, quotes, and quick reorders.'
                : 'अपने आर्डर, डिज़ाइन प्रूफ, सहेजी गई फ़ाइलें और कोटेशन प्रबंधित करें।'}
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-3 border-b border-neutral-200">
            {[
              {
                id: 'orders',
                label: lang === 'en' ? 'My Orders' : 'मेरे आर्डर',
                icon: <ShoppingBag className="w-3.5 h-3.5" />,
              },
              {
                id: 'quotes',
                label: lang === 'en' ? 'My Quotes' : 'कोटेशन',
                icon: <FileText className="w-3.5 h-3.5" />,
              },
              {
                id: 'files',
                label: lang === 'en' ? 'My Files' : 'मेरी फ़ाइलें',
                icon: <ImageIcon className="w-3.5 h-3.5" />,
              },
              {
                id: 'proofs',
                label: lang === 'en' ? 'Design Proofs' : 'डिज़ाइन प्रूफ',
                icon: <CheckCircle2 className="w-3.5 h-3.5" />,
              },
              {
                id: 'invoices',
                label: lang === 'en' ? 'Invoices' : 'इनवॉइस',
                icon: <Receipt className="w-3.5 h-3.5" />,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-4 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-neutral-900 text-white'
                    : 'bg-[#FAFAF9] text-neutral-600 hover:text-neutral-900 border border-neutral-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="space-y-4">
            {activeTab === 'orders' && (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-rose-600 tabular-nums">
                          {o.orderId}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                          {o.status}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-neutral-900">{o.product}</h4>
                      <p className="text-xs text-neutral-600">
                        Size: {o.size} · Qty: {o.quantity} · Date: {o.date}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                      <span className="text-sm font-extrabold text-neutral-900 mr-2 tabular-nums">
                        ₹{o.amount}
                      </span>
                      <button
                        onClick={onOpenTracker}
                        className="py-2 px-3 rounded-lg bg-white hover:bg-neutral-100 text-neutral-800 text-xs font-semibold border border-neutral-300 transition-colors cursor-pointer"
                      >
                        Track
                      </button>
                      <button
                        onClick={() => onOpenReorder(o)}
                        className="py-2 px-4 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>REORDER</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'quotes' && (
              <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-8 text-center space-y-2">
                <FileText className="w-9 h-9 text-neutral-400 mx-auto" />
                <h4 className="text-sm font-bold text-neutral-900">Active Custom Quotes</h4>
                <p className="text-xs text-neutral-600">
                  All your custom quotation requests submitted via WhatsApp or the quote form appear here.
                </p>
              </div>
            )}

            {activeTab === 'files' && (
              <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-8 text-center space-y-2">
                <ImageIcon className="w-9 h-9 text-neutral-400 mx-auto" />
                <h4 className="text-sm font-bold text-neutral-900">Uploaded Artwork Files</h4>
                <p className="text-xs text-neutral-600">
                  CDR, PDF, AI, and PSD artwork files submitted for printing are archived for quick repeat runs.
                </p>
              </div>
            )}

            {activeTab === 'proofs' && (
              <div className="space-y-3">
                {designProofs.map((p) => (
                  <div
                    key={p.id}
                    className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5 flex justify-between items-center gap-4"
                  >
                    <div>
                      <span className="text-xs font-bold text-rose-600 tabular-nums">
                        {p.orderId} · Ver {p.version}
                      </span>
                      <h4 className="text-sm font-bold text-neutral-900">{p.productName}</h4>
                      <p className="text-xs text-neutral-600">Status: {p.status}</p>
                    </div>
                    <button
                      onClick={onOpenProofs}
                      className="py-2 px-4 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      View Proof
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'invoices' && (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-5 flex justify-between items-center gap-4"
                  >
                    <div>
                      <span className="text-xs font-bold text-rose-600 tabular-nums">
                        Invoice #{o.orderId}
                      </span>
                      <h4 className="text-sm font-bold text-neutral-900">{o.product}</h4>
                      <p className="text-xs text-neutral-600 tabular-nums">
                        Amount: ₹{o.amount} · Status: {o.paymentStatus}
                      </p>
                    </div>
                    <button
                      onClick={() => setDownloadedId(o.orderId)}
                      className="py-2 px-4 rounded-lg bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-semibold border border-neutral-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Receipt className="w-3.5 h-3.5 text-rose-600" />
                      <span>
                        {downloadedId === o.orderId ? 'Summary Ready' : 'Download Summary'}
                      </span>
                    </button>
                  </div>
                ))}
                {downloadedId && (
                  <p className="text-xs text-emerald-700 font-semibold px-1">
                    Tax invoice summary prepared for order {downloadedId}.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
