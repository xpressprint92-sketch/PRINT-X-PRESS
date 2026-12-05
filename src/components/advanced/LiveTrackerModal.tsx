import React, { useState } from 'react';
import { Search, CheckCircle2, Clock, X } from 'lucide-react';
import { usePrintStore, OrderItem } from '../../context/PrintStore';

interface LiveTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

const statusSteps: OrderItem['status'][] = [
  'Order Received',
  'Quote Confirmed',
  'Designing',
  'Proof Ready',
  'Design Approved',
  'Printing',
  'Finishing',
  'Ready',
  'Delivered',
];

export const LiveTrackerModal: React.FC<LiveTrackerModalProps> = ({ isOpen, onClose, lang }) => {
  const { orders } = usePrintStore();
  const [searchId, setSearchId] = useState('');
  const [searchMobile, setSearchMobile] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<OrderItem | null>(null);
  const [searched, setSearched] = useState(false);

  if (!isOpen) return null;

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    const idQuery = searchId.trim().toLowerCase();
    const mobQuery = searchMobile.trim();
    const found = orders.find(
      (o) =>
        (idQuery && o.orderId.toLowerCase().includes(idQuery)) ||
        (mobQuery && o.mobile.includes(mobQuery))
    );
    setTrackedOrder(found || null);
  };

  const getStepIndex = (status: OrderItem['status']) => {
    return statusSteps.indexOf(status);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Close Order Tracker"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 text-center sm:text-left pr-10">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em] block">
              {lang === 'en' ? 'Live Order Tracking' : 'लाइव आर्डर ट्रैकिंग'}
            </span>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'Track Your Print Order' : 'अपने प्रिंट आर्डर की स्थिति देखें'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Enter your Order ID (e.g. XP-8942) or Mobile Number to view production stage.'
                : 'रियल-टाइम प्रगति देखने के लिए अपना आर्डर आईडी या मोबाइल नंबर दर्ज करें।'}
            </p>
          </div>

          <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder={lang === 'en' ? 'Order ID (XP-8942)' : 'आर्डर आईडी'}
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="bg-[#FAFAF9] border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900 text-xs placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
            />
            <input
              type="tel"
              placeholder={lang === 'en' ? 'Mobile Number' : 'मोबाइल नंबर'}
              value={searchMobile}
              onChange={(e) => setSearchMobile(e.target.value)}
              className="bg-[#FAFAF9] border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900 text-xs placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900"
            />
            <button
              type="submit"
              className="py-3 px-6 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{lang === 'en' ? 'Track Status' : 'ट्रैक करें'}</span>
            </button>
          </form>

          {searched && (
            <div className="mt-6">
              {trackedOrder ? (
                <div className="space-y-6 bg-[#FAFAF9] border border-neutral-200 rounded-xl p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-neutral-200">
                    <div>
                      <div className="text-xs font-bold text-rose-600 tabular-nums">
                        {trackedOrder.orderId}
                      </div>
                      <h3 className="text-lg font-extrabold text-neutral-900">
                        {trackedOrder.product}
                      </h3>
                      <p className="text-xs text-neutral-600">
                        Size: {trackedOrder.size} · Qty: {trackedOrder.quantity}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <span className="px-3 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 inline-block">
                        {trackedOrder.status}
                      </span>
                      <p className="text-[11px] text-neutral-500 mt-1 tabular-nums">
                        Date: {trackedOrder.date}
                      </p>
                    </div>
                  </div>

                  {/* Visual Progress Timeline */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
                      {lang === 'en' ? 'Production Timeline' : 'आर्डर प्रगति समयरेखा'}
                    </h4>
                    <div className="space-y-3 pt-2">
                      {statusSteps.map((step, idx) => {
                        const currentIndex = getStepIndex(trackedOrder.status);
                        const isCompleted = idx <= currentIndex;
                        const isCurrent = idx === currentIndex;

                        return (
                          <div key={step} className="flex items-center gap-3">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                                isCompleted
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-white text-neutral-400 border border-neutral-300'
                              }`}
                            >
                              {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                            </div>
                            <div className="flex-1 flex items-center justify-between">
                              <span
                                className={`text-xs ${
                                  isCurrent
                                    ? 'text-neutral-900 font-bold'
                                    : isCompleted
                                    ? 'text-neutral-700 font-medium'
                                    : 'text-neutral-400 font-medium'
                                }`}
                              >
                                {step}
                              </span>
                              {isCurrent && (
                                <span className="text-[10px] text-rose-600 font-bold uppercase tracking-wider">
                                  Current Stage
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center space-y-2 bg-[#FAFAF9] rounded-xl border border-neutral-200">
                  <Clock className="w-9 h-9 text-neutral-400 mx-auto" />
                  <p className="text-sm font-bold text-neutral-900">
                    {lang === 'en'
                      ? 'No order found with these details.'
                      : 'इन विवरणों के साथ कोई आर्डर नहीं मिला।'}
                  </p>
                  <p className="text-xs text-neutral-600">
                    {lang === 'en'
                      ? 'Check your Order ID (e.g. XP-8942) or call +91 7481068602.'
                      : 'अपनी आर्डर आईडी जांचें या +91 7481068602 पर कॉल करें।'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
