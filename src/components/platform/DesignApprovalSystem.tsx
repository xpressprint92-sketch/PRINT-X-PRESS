import React, { useState } from 'react';
import {
  CheckCircle2,
  MessageSquare,
  Send,
  Plus,
  Search,
  RefreshCw,
  Eye,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { usePrintStore, DesignProofItem } from '../../context/PrintStore';

export const DesignApprovalSystem: React.FC<{ lang: 'en' | 'hi' }> = ({ lang }) => {
  const {
    designProofs,
    approvalsLoading,
    approvalsError,
    refreshApprovals,
    updateProofStatus,
    addDesignProof,
  } = usePrintStore();

  const [selectedId, setSelectedId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [revisionNote, setRevisionNote] = useState('');
  const [showRevisionInput, setShowRevisionInput] = useState(false);
  const [showNewProofForm, setShowNewProofForm] = useState(false);

  const [newOrderCode, setNewOrderCode] = useState('');
  const [newProductName, setNewProductName] = useState('');
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newNote, setNewNote] = useState('');

  const [busyAction, setBusyAction] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const filtered = designProofs.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.orderId.toLowerCase().includes(q) ||
      p.productName.toLowerCase().includes(q) ||
      (p.customerName || '').toLowerCase().includes(q)
    );
  });

  const selected: DesignProofItem | null =
    filtered.find((p) => p.id === selectedId) || filtered[0] || designProofs[0] || null;

  const isRevision = (status: DesignProofItem['status']) =>
    status === 'Revision Requested' || status === 'Changes Requested';

  const handleApprove = async () => {
    if (!selected) return;
    setBusyAction(true);
    setStatusFeedback(null);
    const res = await updateProofStatus(selected.id, 'Approved');
    setBusyAction(false);
    if (res.ok) {
      setShowRevisionInput(false);
      setStatusFeedback({
        type: 'ok',
        text:
          lang === 'en'
            ? `Order ${selected.orderId} approved & persisted for press production.`
            : `ऑर्डर ${selected.orderId} प्रिंटिंग के लिए स्वीकृत और सेव हो गया है।`,
      });
    } else {
      setStatusFeedback({ type: 'err', text: res.error || 'Failed to save approval.' });
    }
  };

  const handleSendRevision = async () => {
    if (!selected) return;
    if (!revisionNote.trim()) {
      setStatusFeedback({
        type: 'err',
        text:
          lang === 'en'
            ? 'Please enter specific revision instructions first.'
            : 'कृपया सुधार का विवरण लिखें।',
      });
      return;
    }
    setBusyAction(true);
    setStatusFeedback(null);
    const res = await updateProofStatus(selected.id, 'Revision Requested', revisionNote.trim());
    setBusyAction(false);
    if (res.ok) {
      setRevisionNote('');
      setShowRevisionInput(false);
      setStatusFeedback({
        type: 'ok',
        text:
          lang === 'en'
            ? 'Revision request saved & routed to prepress designer.'
            : 'सुधार का अनुरोध डिज़ाइनर को भेजकर सेव कर दिया गया है।',
      });
    } else {
      setStatusFeedback({ type: 'err', text: res.error || 'Failed to submit revision.' });
    }
  };

  const handleCreateProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName.trim()) return;
    setBusyAction(true);
    const res = await addDesignProof({
      orderId: newOrderCode.trim() || `XP-${Math.floor(1000 + Math.random() * 9000)}`,
      productName: newProductName.trim(),
      customerName: newCustomerName.trim() || undefined,
      version: 1,
      designerNote: newNote.trim() || 'Submitted for customer layout & spelling sign-off.',
      status: 'Pending Review',
    });
    setBusyAction(false);
    if (res.ok && res.item) {
      setSelectedId(res.item.id);
      setShowNewProofForm(false);
      setNewOrderCode('');
      setNewProductName('');
      setNewCustomerName('');
      setNewNote('');
      setStatusFeedback({
        type: 'ok',
        text:
          lang === 'en'
            ? `Created approval record ${res.item.orderId}.`
            : `नया अप्रूवल रिकॉर्ड ${res.item.orderId} बनाया गया।`,
      });
    } else {
      setStatusFeedback({ type: 'err', text: res.error || 'Unable to create record.' });
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-[#C4CCD8]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              lang === 'en' ? 'Search Order ID or product...' : 'ऑर्डर आईडी या नाम खोजें...'
            }
            className="w-full bg-[#1C3057] border border-[#C4CCD8]/25 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-[#C4CCD8]/55 focus:outline-none focus:border-[#4388E8]"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refreshApprovals()}
            disabled={approvalsLoading}
            className="px-3 py-2 rounded-xl bg-[#1C3057] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs text-[#C4CCD8] hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${approvalsLoading ? 'animate-spin' : ''}`} />
            <span>{lang === 'en' ? 'Sync' : 'रिफ्रेश'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNewProofForm(!showNewProofForm)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] hover:brightness-110 border border-[#C4CCD8]/35 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Log New Proof' : 'नया प्रूफ जोड़ें'}</span>
          </button>
        </div>
      </div>

      {approvalsError && (
        <div className="px-4 py-2.5 rounded-xl bg-[#4388E8]/15 border border-[#4388E8]/35 text-[#C4CCD8] text-xs">
          {approvalsError}
        </div>
      )}

      {statusFeedback && (
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs font-semibold ${
            statusFeedback.type === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          }`}
        >
          {statusFeedback.text}
        </div>
      )}

      {showNewProofForm && (
        <form
          onSubmit={handleCreateProof}
          className="bg-[#1C3057] border border-[#4388E8]/40 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <input
            type="text"
            value={newOrderCode}
            onChange={(e) => setNewOrderCode(e.target.value)}
            placeholder={lang === 'en' ? 'Order Ref (e.g. XP-9012)' : 'ऑर्डर नंबर (जैसे XP-9012)'}
            className="bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-[#C4CCD8]/50 focus:outline-none focus:border-[#4388E8]"
          />
          <input
            type="text"
            required
            value={newProductName}
            onChange={(e) => setNewProductName(e.target.value)}
            placeholder={lang === 'en' ? 'Product Name *' : 'प्रोडक्ट का नाम *'}
            className="bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-[#C4CCD8]/50 focus:outline-none focus:border-[#4388E8]"
          />
          <input
            type="text"
            value={newCustomerName}
            onChange={(e) => setNewCustomerName(e.target.value)}
            placeholder={lang === 'en' ? 'Customer Name' : 'ग्राहक का नाम'}
            className="bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-[#C4CCD8]/50 focus:outline-none focus:border-[#4388E8]"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder={lang === 'en' ? 'Checklist note...' : 'नोट...'}
              className="flex-1 bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-[#C4CCD8]/50 focus:outline-none focus:border-[#4388E8]"
            />
            <button
              type="submit"
              disabled={busyAction}
              className="px-4 py-2 rounded-xl bg-[#4388E8] hover:bg-[#3472C9] text-white font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              {lang === 'en' ? 'Save' : 'सेव'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Proofs Sidebar List */}
        <div className="lg:col-span-4 space-y-2 max-h-[460px] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const active = selected?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setShowRevisionInput(false);
                  setStatusFeedback(null);
                }}
                className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer space-y-2 ${
                  active
                    ? 'bg-[#243C63] border-[#4388E8] shadow-lg'
                    : 'bg-[#1C3057]/80 border-[#C4CCD8]/20 hover:border-[#C4CCD8]/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-[#C4CCD8]">
                    {item.orderId} · V{item.version}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      item.status === 'Approved'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : isRevision(item.status)
                        ? 'bg-sky-500/15 text-sky-200 border-sky-400/35'
                        : 'bg-[#4388E8]/20 text-white border-[#4388E8]/45'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <div className="text-sm font-bold text-white truncate">{item.productName}</div>
                <div className="text-[11px] text-[#C4CCD8]/80 flex items-center justify-between">
                  <span>{item.customerName || 'PRINT X PRESS Client'}</span>
                  <span className="tabular-nums">{item.date}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Proof Inspection & Sign-Off */}
        <div className="lg:col-span-8 bg-[#1C3057] border border-[#C4CCD8]/25 rounded-2xl p-6 space-y-5">
          {selected ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#C4CCD8]/20">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#C4CCD8]">
                    <ShieldCheck className="w-4 h-4 text-[#4388E8]" />
                    <span>{selected.orderId}</span>
                    <span className="text-[#C4CCD8]/45">|</span>
                    <span>Version {selected.version}</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-white mt-1">{selected.productName}</h3>
                  <p className="text-xs text-[#C4CCD8]/85 mt-0.5 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#4388E8]" />
                    <span>
                      {selected.date}
                      {selected.dimensions ? ` · ${selected.dimensions}` : ''}
                      {selected.amount ? ` · ₹${selected.amount.toLocaleString('en-IN')}` : ''}
                    </span>
                  </p>
                </div>

                <span
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    selected.status === 'Approved'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : isRevision(selected.status)
                      ? 'bg-sky-500/15 text-sky-200 border-sky-400/35'
                      : 'bg-[#4388E8]/20 text-white border-[#4388E8]/45'
                  }`}
                >
                  {selected.status}
                </span>
              </div>

              {/* Artwork / Quotation Visual Container */}
              <div className="rounded-2xl bg-[#101D38] border border-[#C4CCD8]/20 p-5 flex flex-col items-center justify-center min-h-[200px]">
                {selected.previewDataUrl ? (
                  <img
                    src={selected.previewDataUrl}
                    alt={selected.productName}
                    className="max-h-64 w-auto rounded-lg border border-[#C4CCD8]/25 shadow-lg"
                  />
                ) : (
                  <div className="text-center space-y-2 py-6">
                    <Eye className="w-8 h-8 text-[#4388E8] mx-auto" />
                    <div className="text-sm font-bold text-white">
                      {selected.productName} (V{selected.version})
                    </div>
                    <p className="text-xs text-[#C4CCD8]/85 max-w-md">
                      {selected.material || 'CMYK Prepress Layout & Specification Verified'}
                    </p>
                  </div>
                )}
              </div>

              {/* Prepress Note + Customer Revision Feedback */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C4CCD8]">
                    {lang === 'en' ? 'Prepress Checklist Note' : 'प्रीप्रेस विवरण'}
                  </span>
                  <p className="text-white/90 leading-relaxed">{selected.designerNote}</p>
                </div>

                <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#4388E8]">
                    {lang === 'en' ? 'Revision Log' : 'संशोधन लॉग'}
                  </span>
                  <p className="text-[#C4CCD8] leading-relaxed">
                    {selected.changesFeedback ||
                      (lang === 'en'
                        ? 'No change requests recorded yet.'
                        : 'अभी तक कोई बदलाव अनुरोध नहीं।')}
                  </p>
                </div>
              </div>

              {/* Approval Controls */}
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busyAction || selected.status === 'Approved'}
                    onClick={handleApprove}
                    className="flex-1 min-w-[180px] py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {selected.status === 'Approved'
                        ? lang === 'en'
                          ? 'Approved for Print'
                          : 'प्रिंट के लिए स्वीकृत'
                        : lang === 'en'
                        ? 'Approve for Print'
                        : 'प्रिंट के लिए स्वीकृति दें'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowRevisionInput(!showRevisionInput)}
                    className="flex-1 min-w-[180px] py-3 px-5 rounded-xl bg-[#243C63] hover:bg-[#2F4E80] border border-[#C4CCD8]/30 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4 text-[#C4CCD8]" />
                    <span>{lang === 'en' ? 'Request Revisions' : 'बदलाव का अनुरोध करें'}</span>
                  </button>
                </div>

                {showRevisionInput && (
                  <div className="bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl p-4 space-y-3">
                    <textarea
                      rows={3}
                      value={revisionNote}
                      onChange={(e) => setRevisionNote(e.target.value)}
                      placeholder={
                        lang === 'en'
                          ? 'Describe text corrections, phone number changes, or spacing tweaks...'
                          : 'टेक्स्ट सुधार, फोन नंबर या रंग बदलाव का विवरण लिखें...'
                      }
                      className="w-full bg-[#1C3057] border border-[#C4CCD8]/25 rounded-xl p-3 text-xs text-white placeholder:text-[#C4CCD8]/50 focus:outline-none focus:border-[#4388E8] resize-none"
                    />
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={handleSendRevision}
                      className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] hover:brightness-110 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Submit Revision Note' : 'सुधार अनुरोध भेजें'}</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-[#C4CCD8]/70">
              {lang === 'en' ? 'No approval records match your search.' : 'कोई रिकॉर्ड नहीं मिला।'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
