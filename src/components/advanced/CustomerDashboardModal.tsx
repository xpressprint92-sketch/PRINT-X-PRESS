import React, { useState } from 'react';
import {
  ShoppingBag,
  FileText,
  Image as ImageIcon,
  Receipt,
  RotateCcw,
  X,
  CheckCircle2,
  Clock,
  Printer,
  ChevronRight,
  ExternalLink,
  Download,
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

  // Realistic sample quotes for customer
  const SAMPLE_QUOTES = [
    {
      id: 'QT-9041',
      product: '3D Cast Acrylic LED Glow Sign (12 x 3 ft)',
      productHi: '3D ऐक्रेलिक LED ग्लो साइन बोर्ड',
      date: 'Dec 4, 2026',
      rate: '₹6,480',
      status: 'Ready for Approval',
      statusHi: 'अनुमोदन के लिए तैयार',
    },
    {
      id: 'QT-8820',
      product: '1,000 Pcs Premium Spot UV Visiting Cards (350 GSM)',
      productHi: '1000 प्रीमियम विजिटिंग कार्ड',
      date: 'Nov 28, 2026',
      rate: '₹1,650',
      status: 'Approved',
      statusHi: 'स्वीकृत',
    },
    {
      id: 'QT-8755',
      product: 'Heavy Star Flex Banner (20 x 8 ft) with Iron Frame',
      productHi: 'स्टार फ्लेक्स बैनर + लोहे का फ्रेम',
      date: 'Nov 15, 2026',
      rate: '₹2,880',
      status: 'Completed',
      statusHi: 'पूर्ण',
    },
  ];

  // Realistic sample uploaded artwork files
  const SAMPLE_FILES = [
    {
      id: 'F-101',
      name: 'Showroom_Storefront_Board_Master.cdr',
      format: 'CorelDRAW CDR',
      size: '24.8 MB',
      date: 'Dec 02, 2026',
    },
    {
      id: 'F-102',
      name: 'Visiting_Card_SpotUV_Diecut.ai',
      format: 'Adobe Illustrator AI',
      size: '12.4 MB',
      date: 'Nov 27, 2026',
    },
    {
      id: 'F-103',
      name: 'Flex_Hoarding_40x15_PrintReady.tiff',
      format: 'TIFF (300 DPI CMYK)',
      size: '88.2 MB',
      date: 'Nov 12, 2026',
    },
  ];

  const handlePrintInvoice = (order: OrderItem) => {
    setDownloadedId(order.orderId);
    const invoiceWindow = window.open('', '_blank');
    if (!invoiceWindow) return;

    invoiceWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice #${order.orderId} - PRINT X PRESS</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #101D38; }
            .header { border-bottom: 2px solid #101D38; padding-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start; }
            .logo { font-size: 24px; font-weight: 800; color: #101D38; }
            .badge { background: #F3F6FA; border: 1px solid #C4CCD8; padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; color: #101D38; }
            table { width: 100%; border-collapse: collapse; margin-top: 30px; }
            th { text-align: left; background: #F3F6FA; padding: 10px; font-size: 13px; color: #101D38; }
            td { padding: 12px 10px; border-bottom: 1px solid #C4CCD8; font-size: 13px; }
            .total { text-align: right; margin-top: 30px; font-size: 18px; font-weight: 800; color: #101D38; }
            .footer { margin-top: 50px; font-size: 12px; color: #243C63; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">PRINT X PRESS</div>
              <div style="font-size: 12px; color: #243C63; margin-top: 4px;">Kazipur Gali, Bhikhana Pahari, Patna, Bihar 800016</div>
              <div style="font-size: 12px; color: #243C63;">Phone: +91 74810 68602 · GSTIN: 10AABCP9241Q1ZV</div>
            </div>
            <div style="text-align: right;">
              <div class="badge">TAX INVOICE</div>
              <div style="font-size: 14px; font-weight: 700; margin-top: 6px;">#${order.orderId}</div>
              <div style="font-size: 12px; color: #243C63;">Date: ${order.date}</div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Item Description</th>
                <th>Dimensions / Spec</th>
                <th>Qty</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>${order.product}</strong></td>
                <td>${order.size}</td>
                <td>${order.quantity}</td>
                <td style="text-align: right;">₹${order.amount}</td>
              </tr>
            </tbody>
          </table>
          <div class="total">
            Total Payable: ₹${order.amount}
          </div>
          <div class="footer">
            Thank you for choosing PRINT X PRESS Patna. For any inquiries, call +91 7481068602.
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    invoiceWindow.document.close();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101D38]/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#C4CCD8] rounded-2xl max-w-4xl w-full p-5 sm:p-8 relative shadow-[0_25px_60px_rgba(16,29,56,0.3)] overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 text-[#243C63] hover:text-[#101D38] p-2 rounded-xl hover:bg-[#F3F6FA] transition-colors cursor-pointer"
          aria-label="Close Dashboard"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1 pr-10">
            <span className="text-[10px] font-bold text-[#4388E8] uppercase tracking-[0.18em] block">
              {lang === 'en' ? 'Customer Workspace' : 'कस्टमर पोर्टल'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101D38] tracking-tight">
              {lang === 'en' ? 'My Print Dashboard' : 'मेरा प्रिंट डैशबोर्ड'}
            </h2>
            <p className="text-xs sm:text-sm text-[#243C63]">
              {lang === 'en'
                ? 'Manage your live orders, approved design proofs, quotes, saved artwork files, and quick reorders.'
                : 'अपने आर्डर, डिज़ाइन प्रूफ, कोटेशन और सहेजी गई फाइलों को एक जगह प्रबंधित करें।'}
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-2 border-b border-[#C4CCD8]/60">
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
                label: lang === 'en' ? 'Artwork Files' : 'मेरी फ़ाइलें',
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
                className={`py-2 px-3.5 sm:px-4 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#101D38] text-white shadow-sm'
                    : 'bg-[#F3F6FA] text-[#243C63] hover:text-[#101D38] border border-[#C4CCD8] hover:bg-white'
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
                    className="bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#4388E8] transition-all shadow-[0_2px_8px_rgba(16,29,56,0.03)]"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#4388E8] tabular-nums">
                          {o.orderId}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                          {o.status}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-[#101D38]">{o.product}</h4>
                      <p className="text-xs text-[#243C63]">
                        Size: {o.size} · Qty: {o.quantity} · Date: {o.date}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                      <span className="text-base font-mono font-extrabold text-[#101D38] mr-2 tabular-nums">
                        ₹{o.amount}
                      </span>
                      <button
                        onClick={onOpenTracker}
                        className="py-2 px-3.5 rounded-xl bg-white hover:bg-[#F3F6FA] text-[#101D38] text-xs font-semibold border border-[#C4CCD8] transition-colors cursor-pointer shadow-sm"
                      >
                        Track Status
                      </button>
                      <button
                        onClick={() => onOpenReorder(o)}
                        className="py-2 px-4 rounded-xl bg-[#101D38] hover:bg-[#4388E8] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reorder</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'quotes' && (
              <div className="space-y-3">
                {SAMPLE_QUOTES.map((q) => (
                  <div
                    key={q.id}
                    className="bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#4388E8] transition-all shadow-[0_2px_8px_rgba(16,29,56,0.03)]"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#4388E8]">
                          {q.id}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#4388E8]/10 text-[#101D38] text-[10px] font-bold border border-[#4388E8]/25">
                          {lang === 'en' ? q.status : q.statusHi}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-[#101D38]">
                        {lang === 'en' ? q.product : q.productHi}
                      </h4>
                      <p className="text-xs text-[#243C63]">Quotation Date: {q.date}</p>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                      <span className="text-base font-mono font-extrabold text-[#101D38] mr-2 tabular-nums">
                        {q.rate}
                      </span>
                      <a
                        href={`https://wa.me/917481068602?text=${encodeURIComponent(
                          `Hi PRINT X PRESS! I am approving quotation ${q.id} (${q.product}). Please proceed with production.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                      >
                        <span>Approve on WhatsApp</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'files' && (
              <div className="space-y-3">
                {SAMPLE_FILES.map((f) => (
                  <div
                    key={f.id}
                    className="bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#4388E8] transition-all shadow-[0_2px_8px_rgba(16,29,56,0.03)]"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-white border border-[#C4CCD8] flex items-center justify-center text-[#4388E8] shadow-sm">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-xs sm:text-sm font-bold text-[#101D38] truncate max-w-xs sm:max-w-md">
                          {f.name}
                        </h4>
                        <p className="text-[11px] text-[#243C63]">
                          {f.format} · {f.size} · Saved on {f.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                      <span className="px-2.5 py-1 rounded-md bg-white border border-[#C4CCD8] text-[11px] font-semibold text-[#101D38]">
                        Archived
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'proofs' && (
              <div className="space-y-3">
                {designProofs.map((p) => (
                  <div
                    key={p.id}
                    className="bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl p-4 sm:p-5 flex justify-between items-center gap-4 hover:border-[#4388E8] transition-all shadow-[0_2px_8px_rgba(16,29,56,0.03)]"
                  >
                    <div>
                      <span className="text-xs font-mono font-bold text-[#4388E8] tabular-nums">
                        {p.orderId} · Version {p.version}
                      </span>
                      <h4 className="text-sm font-bold text-[#101D38] mt-0.5">{p.productName}</h4>
                      <p className="text-xs text-[#243C63]">Status: {p.status}</p>
                    </div>
                    <button
                      onClick={onOpenProofs}
                      className="py-2 px-4 rounded-xl bg-[#101D38] hover:bg-[#4388E8] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
                    >
                      View &amp; Approve Proof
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
                    className="bg-[#F3F6FA] border border-[#C4CCD8] rounded-xl p-4 sm:p-5 flex justify-between items-center gap-4 hover:border-[#4388E8] transition-all shadow-[0_2px_8px_rgba(16,29,56,0.03)]"
                  >
                    <div>
                      <span className="text-xs font-mono font-bold text-[#4388E8] tabular-nums">
                        Invoice #{o.orderId}
                      </span>
                      <h4 className="text-sm font-bold text-[#101D38] mt-0.5">{o.product}</h4>
                      <p className="text-xs text-[#243C63] tabular-nums">
                        Amount: ₹{o.amount} · Payment: {o.paymentStatus}
                      </p>
                    </div>
                    <button
                      onClick={() => handlePrintInvoice(o)}
                      className="py-2 px-4 rounded-xl bg-white hover:bg-[#F3F6FA] text-[#101D38] text-xs font-semibold border border-[#C4CCD8] flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#4388E8]" />
                      <span>Print Summary</span>
                    </button>
                  </div>
                ))}
                {downloadedId && (
                  <p className="text-xs text-emerald-700 font-semibold px-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Tax invoice summary generated for Order #{downloadedId}.</span>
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
