import React, { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  FileDown,
  Calculator,
  ShieldCheck,
  MessageCircle,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { BUSINESS_INFO, SERVICES_DATA } from '../../data/printingData';
import { usePrintStore } from '../../context/PrintStore';

interface QuoteMaterialOption {
  id: string;
  name: string;
  nameHi: string;
  rate: number;
  unit: 'sq.ft' | 'piece' | '100 pcs' | 'book' | 'set';
  notes: string;
}

const QUOTE_CATALOG: QuoteMaterialOption[] = [
  { id: 'flex-280', name: 'Normal Flex Banner (280 GSM)', nameHi: 'नॉर्मल फ्लेक्स (280 GSM)', rate: 12, unit: 'sq.ft', notes: 'Solvent print with eyelets' },
  { id: 'star-340', name: 'Heavy Star Flex (340 GSM)', nameHi: 'स्टार फ्लेक्स (340 GSM)', rate: 18, unit: 'sq.ft', notes: 'Black-back UV weatherproof weave' },
  { id: 'backlit-box', name: '3D Acrylic & LED Glow Sign Board', nameHi: '3D ऐक्रेलिक एवं LED ग्लो बोर्ड', rate: 180, unit: 'sq.ft', notes: 'Waterproof LED + Acrylic face' },
  { id: 'vinyl-sunboard', name: 'Eco-Solvent Vinyl + Sunboard', nameHi: 'विनाइल + सनबोर्ड (3mm/5mm)', rate: 35, unit: 'sq.ft', notes: '1440 DPI laminated PVC sheet' },
  { id: 'one-way', name: 'One-Way Vision Glass Film', nameHi: 'वन-वे विज़न ग्लास स्टीकर', rate: 30, unit: 'sq.ft', notes: 'Perforated storefront vinyl' },
  { id: 'acp-steel', name: 'ACP + 3D / Stainless Steel Signage', nameHi: 'ACP + स्टील / 3D साइन बोर्ड', rate: 260, unit: 'sq.ft', notes: 'Architectural ACP cladding + 3D letters' },
  { id: 'standee', name: 'Roll-Up Exhibition Standee (6x2.5 ft)', nameHi: 'रोल-अप स्टैंडी (6x2.5 फीट)', rate: 850, unit: 'piece', notes: 'Aluminum base + carry bag' },
  { id: 'cards', name: 'Visiting Cards (350 GSM Art Card)', nameHi: 'विजिटिंग कार्ड (350 GSM)', rate: 250, unit: '100 pcs', notes: 'Per pack of 100 matte/gloss cards' },
  { id: 'tshirt', name: 'Custom Printed T-Shirt (DTF)', nameHi: 'कस्टम प्रिंटेड टी-शर्ट', rate: 350, unit: 'piece', notes: 'Full color chest/back DTF' },
  { id: 'billbook', name: 'Bill Books (Duplicate NCR)', nameHi: 'बिल बुक (डुप्लीकेट)', rate: 150, unit: 'book', notes: '100 leaves numbered & bound' },
];

export const InstantQuotationPdf: React.FC<{ lang: 'en' | 'hi' }> = ({ lang }) => {
  const { addDesignProof, openSmartTool } = usePrintStore();

  const [selectedId, setSelectedId] = useState<string>('star-340');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [widthFt, setWidthFt] = useState<number>(10);
  const [heightFt, setHeightFt] = useState<number>(4);
  const [quantity, setQuantity] = useState<number>(1);
  const [includeIronFrame, setIncludeIronFrame] = useState<boolean>(false);
  const [includeGst, setIncludeGst] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const selectedItem = QUOTE_CATALOG.find((i) => i.id === selectedId) || QUOTE_CATALOG[0];
  const isAreaBased = selectedItem.unit === 'sq.ft';

  const calc = useMemo(() => {
    const safeW = Math.max(1, Number(widthFt) || 1);
    const safeH = Math.max(1, Number(heightFt) || 1);
    const safeQty = Math.max(1, Math.round(Number(quantity) || 1));

    const areaPerPiece = isAreaBased ? safeW * safeH : 1;
    const totalArea = areaPerPiece * safeQty;
    const printSubtotal = isAreaBased
      ? Math.round(totalArea * selectedItem.rate)
      : Math.round(safeQty * selectedItem.rate);
    const frameCost = isAreaBased && includeIronFrame ? Math.round(totalArea * 45) : 0;
    const preTax = printSubtotal + frameCost;
    const gstAmount = includeGst ? Math.round(preTax * 0.18) : 0;
    const grandTotal = preTax + gstAmount;

    // Match reference catalog entry for transparency
    const matchedCatalog = SERVICES_DATA.find((s) => s.baseRate === selectedItem.rate);

    return {
      areaPerPiece,
      totalArea,
      printSubtotal,
      frameCost,
      preTax,
      gstAmount,
      grandTotal,
      safeQty,
      safeW,
      safeH,
      matchedCatalog,
    };
  }, [selectedItem, isAreaBased, widthFt, heightFt, quantity, includeIronFrame, includeGst]);

  const quoteRef = useMemo(
    () => `PXP-Q-${new Date().getFullYear()}-${String((calc.grandTotal % 8999) + 1000)}`,
    [calc.grandTotal]
  );

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    // Top Navy Blue & Accent Blue Header Band
    doc.setFillColor(16, 29, 56);
    doc.rect(0, 0, 210, 42, 'F');
    doc.setFillColor(67, 136, 232);
    doc.rect(0, 40, 210, 2.5, 'F');

    doc.setTextColor(196, 204, 216);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('PRINT X PRESS', 16, 18);

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('WE TURN IDEAS INTO IMPACT  |  Commercial Printing & LED Signage Studio', 16, 25);
    doc.text(`${BUSINESS_INFO.address}`, 16, 31);
    doc.text(`Phone / WhatsApp: ${BUSINESS_INFO.phoneDisplay}   |   Email: ${BUSINESS_INFO.email}`, 16, 36);

    // Quotation Title & Metadata
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('ESTIMATED QUOTATION', 16, 56);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const todayStr = new Date().toISOString().split('T')[0];
    doc.text(`Quotation Ref: ${quoteRef}`, 135, 52);
    doc.text(`Date: ${todayStr}`, 135, 58);
    doc.text('Validity: 7 Days', 135, 64);

    // Customer Block
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(16, 70, 178, 22, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('PREPARED FOR:', 22, 78);
    doc.setFont('helvetica', 'normal');
    doc.text(`Client Name: ${customerName.trim() || 'Valued Customer'}`, 22, 85);
    doc.text(`Contact: ${customerPhone.trim() || 'Walk-in / WhatsApp Inquiry'}`, 115, 85);

    // Line Items Table Header
    doc.setFillColor(36, 60, 99);
    doc.rect(16, 100, 178, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('ITEM / SPECIFICATION', 20, 106.5);
    doc.text('SIZE / QTY', 110, 106.5);
    doc.text('RATE', 143, 106.5);
    doc.text('AMOUNT (INR)', 166, 106.5);

    // Row 1: Primary Print Item
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(selectedItem.name, 20, 120);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(selectedItem.notes, 20, 126);

    doc.setTextColor(15, 23, 42);
    doc.text(
      isAreaBased
        ? `${calc.safeW} x ${calc.safeH} ft (${calc.totalArea} sq.ft) x ${calc.safeQty}`
        : `${calc.safeQty} x (${selectedItem.unit})`,
      110,
      120
    );
    doc.text(`INR ${selectedItem.rate}/${selectedItem.unit}`, 143, 120);
    doc.setFont('helvetica', 'bold');
    doc.text(`INR ${calc.printSubtotal.toLocaleString('en-IN')}`, 166, 120);

    let yCursor = 136;
    doc.setDrawColor(226, 232, 240);
    doc.line(16, yCursor - 4, 194, yCursor - 4);

    if (calc.frameCost > 0) {
      doc.setFont('helvetica', 'normal');
      doc.text('Heavy MS Square-Pipe Iron Frame & Mounting Prep', 20, yCursor + 4);
      doc.text(`${calc.totalArea} sq.ft`, 110, yCursor + 4);
      doc.text('INR 45/sq.ft', 143, yCursor + 4);
      doc.setFont('helvetica', 'bold');
      doc.text(`INR ${calc.frameCost.toLocaleString('en-IN')}`, 166, yCursor + 4);
      yCursor += 14;
    }

    // Summary Totals Box
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(114, yCursor + 6, 80, includeGst ? 38 : 28, 2, 2, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Subtotal:', 120, yCursor + 15);
    doc.text(`INR ${calc.preTax.toLocaleString('en-IN')}`, 162, yCursor + 15);

    if (includeGst) {
      doc.text('GST (18%):', 120, yCursor + 23);
      doc.text(`INR ${calc.gstAmount.toLocaleString('en-IN')}`, 162, yCursor + 23);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(67, 136, 232);
    doc.text('Estimated Total:', 120, includeGst ? yCursor + 34 : yCursor + 26);
    doc.text(`INR ${calc.grandTotal.toLocaleString('en-IN')}`, 160, includeGst ? yCursor + 34 : yCursor + 26);

    // Terms & Notes
    const termsY = yCursor + 58;
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('Notes & Production Terms:', 16, termsY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('1. This automated quotation uses standard PRINT X PRESS base material rates.', 16, termsY + 7);
    doc.text('2. Custom electrical wiring, crane height mounting, or special metallic finishes may vary after site survey.', 16, termsY + 13);
    doc.text('3. 50% advance payment confirms press scheduling. Design proofs require client approval before print.', 16, termsY + 19);
    doc.text(`4. Store Hours: ${BUSINESS_INFO.workingHours}`, 16, termsY + 25);

    doc.save(`PRINT_X_PRESS_Quote_${quoteRef}.pdf`);
    setSavedNotice(
      lang === 'en'
        ? `Quotation PDF (${quoteRef}) downloaded!`
        : `कोटेशन PDF (${quoteRef}) डाउनलोड हो गया!`
    );
  };

  const handleSaveToApproval = async () => {
    const dimText = isAreaBased
      ? `${calc.safeW} x ${calc.safeH} ft (${calc.safeQty} pcs)`
      : `${calc.safeQty} x ${selectedItem.unit}`;
    const res = await addDesignProof({
      orderId: quoteRef,
      productName: selectedItem.name,
      version: 1,
      dimensions: dimText,
      material: selectedItem.name,
      amount: calc.grandTotal,
      customerName: customerName.trim() || 'Quote Client',
      designerNote: `Instant Quotation ${quoteRef} (${dimText})${
        includeIronFrame ? ' + Iron Frame' : ''
      }. Awaiting artwork approval.`,
      status: 'Pending Review',
    });
    if (res.ok) {
      setSavedNotice(
        lang === 'en'
          ? `Quotation ${quoteRef} saved to Design Approval System.`
          : `कोटेशन ${quoteRef} डिज़ाइन अप्रूवल सिस्टम में सेव हो गया।`
      );
      setTimeout(() => openSmartTool('approvals'), 700);
    }
  };

  const handleSendWhatsApp = () => {
    const msg =
      `*Instant Quotation Request - PRINT X PRESS*\n\n` +
      `Quote Ref: ${quoteRef}\n` +
      `Product: ${selectedItem.name}\n` +
      (isAreaBased
        ? `Dimensions: ${calc.safeW} x ${calc.safeH} ft (Total ${calc.totalArea} sq.ft)\n`
        : '') +
      `Quantity: ${calc.safeQty} (${selectedItem.unit})\n` +
      `Iron Frame: ${includeIronFrame && isAreaBased ? 'Yes (+₹45/sq.ft)' : 'No'}\n` +
      `GST Included: ${includeGst ? 'Yes (18%)' : 'No'}\n` +
      `*Estimated Total: ₹${calc.grandTotal.toLocaleString('en-IN')}*\n` +
      (customerName ? `Name: ${customerName}\n` : '') +
      (customerPhone ? `Phone: ${customerPhone}\n` : '') +
      `\nPlease confirm final press schedule.`;
    window.open(
      `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Configuration Controls */}
      <div className="lg:col-span-7 bg-[#1C3057] border border-[#C4CCD8]/25 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-[#C4CCD8] text-xs font-bold uppercase tracking-[0.14em]">
          <Calculator className="w-4 h-4 text-[#4388E8]" />
          <span>{lang === 'en' ? 'Patna Factory Rate Calculator' : 'फैक्टरी रेट कोटेशन कैलकुलेटर'}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#C4CCD8] block">
              {lang === 'en' ? 'Customer / Business Name' : 'ग्राहक / दुकान का नाम'}
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={lang === 'en' ? 'Optional for PDF header' : 'PDF पर प्रिंट करने के लिए'}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-[#C4CCD8]/45 focus:outline-none focus:border-[#4388E8]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#C4CCD8] block">
              {lang === 'en' ? 'Mobile Number' : 'मोबाइल नंबर'}
            </label>
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+91 ..."
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-[#C4CCD8]/45 focus:outline-none focus:border-[#4388E8]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#C4CCD8] block">
            {lang === 'en' ? 'Select Product & Material' : 'प्रोडक्ट और मटेरियल चुनें'}
          </label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#4388E8]"
          >
            {QUOTE_CATALOG.map((item) => (
              <option key={item.id} value={item.id}>
                {lang === 'en' ? item.name : item.nameHi} — ₹{item.rate}/{item.unit}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {isAreaBased && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#C4CCD8] block">
                  {lang === 'en' ? 'Width (ft)' : 'चौड़ाई (फीट)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  step="0.5"
                  value={widthFt}
                  onChange={(e) => setWidthFt(Number(e.target.value))}
                  className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-[#4388E8]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#C4CCD8] block">
                  {lang === 'en' ? 'Height (ft)' : 'ऊंचाई (फीट)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  step="0.5"
                  value={heightFt}
                  onChange={(e) => setHeightFt(Number(e.target.value))}
                  className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-[#4388E8]"
                />
              </div>
            </>
          )}

          <div className={`space-y-1.5 ${isAreaBased ? '' : 'sm:col-span-3'}`}>
            <label className="text-xs font-semibold text-[#C4CCD8] block">
              {lang === 'en'
                ? `Quantity (${selectedItem.unit === 'sq.ft' ? 'Pieces' : selectedItem.unit})`
                : `मात्रा (${selectedItem.unit === 'sq.ft' ? 'नग / पीस' : selectedItem.unit})`}
            </label>
            <input
              type="number"
              min={1}
              max={10000}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2.5 text-sm text-white tabular-nums focus:outline-none focus:border-[#4388E8]"
            />
          </div>
        </div>

        {/* Add-ons */}
        <div className="flex flex-wrap gap-3 pt-2">
          {isAreaBased && (
            <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#101D38] border border-[#C4CCD8]/20 text-xs text-white/90 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeIronFrame}
                onChange={(e) => setIncludeIronFrame(e.target.checked)}
                className="accent-[#4388E8] w-4 h-4"
              />
              <span>
                {lang === 'en'
                  ? 'Add Iron Pipe Frame (+₹45/sq.ft)'
                  : 'लोहे का पाइप फ्रेम जोड़ें (+₹45/sq.ft)'}
              </span>
            </label>
          )}
          <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#101D38] border border-[#C4CCD8]/20 text-xs text-white/90 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeGst}
              onChange={(e) => setIncludeGst(e.target.checked)}
              className="accent-[#4388E8] w-4 h-4"
            />
            <span>{lang === 'en' ? 'Include 18% GST Invoice' : '18% GST बिल जोड़ें'}</span>
          </label>
        </div>

        {savedNotice && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}
      </div>

      {/* Live Quotation Sheet Preview & PDF Actions */}
      <div className="lg:col-span-5 bg-[#1C3057] border border-[#4388E8]/40 rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#C4CCD8]/20">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#C4CCD8] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>PRINT X PRESS · PATNA</span>
            </span>
            <h3 className="text-lg font-extrabold text-white mt-1">
              {lang === 'en' ? 'Quotation Summary' : 'कोटेशन सारांश'}
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[#C4CCD8] bg-[#101D38] px-2.5 py-1 rounded border border-[#C4CCD8]/25">
            {quoteRef}
          </span>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between gap-3 text-white/90">
            <span>{lang === 'en' ? selectedItem.name : selectedItem.nameHi}</span>
            <span className="font-bold text-white tabular-nums">
              ₹{calc.printSubtotal.toLocaleString('en-IN')}
            </span>
          </div>

          {isAreaBased && (
            <div className="flex justify-between gap-3 text-[#C4CCD8]">
              <span>
                {lang === 'en' ? 'Calculated Area' : 'कुल क्षेत्रफल'} ({calc.safeW}×{calc.safeH} ft ×{' '}
                {calc.safeQty})
              </span>
              <span className="tabular-nums">{calc.totalArea} sq.ft</span>
            </div>
          )}

          {calc.frameCost > 0 && (
            <div className="flex justify-between gap-3 text-[#C4CCD8]">
              <span>{lang === 'en' ? 'MS Iron Pipe Frame' : 'लोहे का फ्रेम'}</span>
              <span className="font-semibold tabular-nums text-white">
                ₹{calc.frameCost.toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {includeGst && (
            <div className="flex justify-between gap-3 text-[#C4CCD8]">
              <span>GST (18%)</span>
              <span className="font-semibold tabular-nums text-white">
                ₹{calc.gstAmount.toLocaleString('en-IN')}
              </span>
            </div>
          )}

          <div className="pt-3 border-t border-[#C4CCD8]/25 flex items-baseline justify-between">
            <span className="text-sm font-bold text-white">
              {lang === 'en' ? 'Estimated Payable' : 'अनुमानित कुल राशि'}
            </span>
            <span className="text-2xl font-black text-white tabular-nums">
              ₹{calc.grandTotal.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] border border-[#C4CCD8]/35 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" />
            <span>{lang === 'en' ? 'Download Official PDF Quote' : 'आधिकारिक PDF कोटेशन डाउनलोड करें'}</span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleSaveToApproval}
              className="py-2.5 px-3 rounded-xl bg-[#243C63] hover:bg-[#2F4E80] border border-[#C4CCD8]/30 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C4CCD8]" />
              <span>{lang === 'en' ? 'Send to Approval' : 'अप्रूवल में भेजें'}</span>
            </button>

            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'WhatsApp Quote' : 'व्हाट्सएप करें'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
