import React, { useState } from 'react';
import { Eye, CheckCircle2, MessageSquare, X, Send } from 'lucide-react';
import { usePrintStore, DesignProofItem } from '../../context/PrintStore';

interface DesignProofModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'en' | 'hi';
}

export const DesignProofModal: React.FC<DesignProofModalProps> = ({ isOpen, onClose, lang }) => {
  const { designProofs, updateProofStatus } = usePrintStore();
  const [selectedId, setSelectedId] = useState<string>(designProofs[0]?.id || '');
  const [feedback, setFeedback] = useState('');
  const [showChangesBox, setShowChangesBox] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  if (!isOpen) return null;

  const selectedProof: DesignProofItem | null =
    designProofs.find((p) => p.id === selectedId) || designProofs[0] || null;

  const handleApprove = (id: string) => {
    updateProofStatus(id, 'Approved');
    setShowChangesBox(false);
    setStatusNotice({
      type: 'ok',
      text:
        lang === 'en'
          ? 'Design proof approved. Scheduled for press production.'
          : 'डिज़ाइन प्रूफ स्वीकृत हो गया है। प्रिंटिंग के लिए भेज दिया गया है।',
    });
  };

  const handleRequestChanges = (id: string) => {
    if (!feedback.trim()) {
      setStatusNotice({
        type: 'err',
        text:
          lang === 'en'
            ? 'Please describe the required revisions before sending.'
            : 'कृपया भेजने से पहले आवश्यक बदलावों का विवरण दें।',
      });
      return;
    }
    updateProofStatus(id, 'Changes Requested', feedback);
    setFeedback('');
    setShowChangesBox(false);
    setStatusNotice({
      type: 'ok',
      text:
        lang === 'en'
          ? 'Revision notes sent to our prepress designer.'
          : 'सुधार का अनुरोध डिजाइनर को भेज दिया गया है।',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-neutral-200 rounded-2xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-500 hover:text-neutral-900 p-2 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Close Design Proofs"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1.5 pr-10">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-[0.14em] block">
              {lang === 'en' ? 'Prepress Proofing' : 'ऑनलाइन डिज़ाइन प्रूफ अप्रूवल'}
            </span>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
              {lang === 'en' ? 'Review Your Design Proof' : 'अपनी डिज़ाइन प्रूफ की समीक्षा करें'}
            </h2>
            <p className="text-xs text-neutral-600">
              {lang === 'en'
                ? 'Verify layout, dimensions, spelling, and color notes before press run.'
                : 'प्रिंट से पहले लेआउट, आकार, वर्तनी और रंग विवरण की जाँच करें।'}
            </p>
          </div>

          {statusNotice && (
            <div
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border ${
                statusNotice.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {statusNotice.text}
            </div>
          )}

          {/* Proof Selector */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {designProofs.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedId(p.id);
                  setShowChangesBox(false);
                  setStatusNotice(null);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                  selectedProof?.id === p.id
                    ? 'bg-neutral-900 text-white'
                    : 'bg-[#FAFAF9] text-neutral-700 hover:text-neutral-900 border border-neutral-200'
                }`}
              >
                <span>{p.productName}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    selectedProof?.id === p.id
                      ? 'bg-white/15 text-white'
                      : 'bg-neutral-200 text-neutral-700'
                  }`}
                >
                  V{p.version}
                </span>
              </button>
            ))}
          </div>

          {selectedProof ? (
            <div className="bg-[#FAFAF9] border border-neutral-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-neutral-200">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-rose-600 tabular-nums">
                      {selectedProof.orderId}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-neutral-200 text-neutral-700 text-[10px] font-bold">
                      Version {selectedProof.version}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-neutral-900 mt-1">
                    {selectedProof.productName}
                  </h3>
                  <p className="text-xs text-neutral-500 tabular-nums">
                    Uploaded: {selectedProof.date}
                  </p>
                </div>
                <div>
                  <span
                    className={`px-3 py-1 rounded-md text-xs font-bold border ${
                      selectedProof.status === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : selectedProof.status === 'Changes Requested'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {selectedProof.status}
                  </span>
                </div>
              </div>

              {/* Proof Preview Frame */}
              <div className="aspect-[16/9] w-full bg-white rounded-xl border border-neutral-200 relative flex items-center justify-center overflow-hidden">
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-14 h-14 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800 mb-3">
                    <Eye className="w-7 h-7" />
                  </div>
                  <h4 className="text-base font-extrabold text-neutral-900">
                    {selectedProof.productName} (Proof V{selectedProof.version})
                  </h4>
                  <p className="text-xs text-neutral-500 mt-1">
                    CMYK Prepress Layout Ready for Sign-off
                  </p>
                </div>
              </div>

              {/* Designer Note */}
              <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-1">
                <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
                  Designer Note
                </span>
                <p className="text-xs text-neutral-800 leading-relaxed">
                  {selectedProof.designerNote}
                </p>
              </div>

              {/* Action Buttons */}
              {selectedProof.status !== 'Approved' && (
                <div className="space-y-4 pt-2">
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => handleApprove(selectedProof.id)}
                      className="flex-1 py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{lang === 'en' ? 'APPROVE DESIGN' : 'डिज़ाइन स्वीकृत करें'}</span>
                    </button>
                    <button
                      onClick={() => setShowChangesBox(!showChangesBox)}
                      className="flex-1 py-3 px-6 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-neutral-300 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{lang === 'en' ? 'REQUEST CHANGES' : 'बदलाव का अनुरोध करें'}</span>
                    </button>
                  </div>

                  {showChangesBox && (
                    <div className="space-y-3 bg-white p-4 rounded-xl border border-neutral-200">
                      <label className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
                        {lang === 'en'
                          ? 'Describe Required Changes'
                          : 'आवश्यक बदलावों का वर्णन करें'}
                      </label>
                      <textarea
                        rows={3}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="e.g. Increase phone number size and adjust logo margins..."
                        className="w-full bg-[#FAFAF9] border border-neutral-300 rounded-xl p-3 text-neutral-900 text-xs placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 resize-none"
                      />
                      <button
                        onClick={() => handleRequestChanges(selectedProof.id)}
                        className="py-2.5 px-5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'en' ? 'Send Feedback to Designer' : 'डिजाइनर को भेजें'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 text-center text-neutral-500 text-xs">No design proofs found.</div>
          )}
        </div>
      </div>
    </div>
  );
};
