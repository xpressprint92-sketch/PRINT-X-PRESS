import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  MessageCircle,
  Globe,
  MapPin,
  Contact,
  Download,
  Copy,
  Check,
} from 'lucide-react';
import { BUSINESS_INFO } from '../../data/printingData';

type QrMode = 'whatsapp' | 'website' | 'maps' | 'vcard';

export const QrCodeStudio: React.FC<{ lang: 'en' | 'hi' }> = ({ lang }) => {
  const [mode, setMode] = useState<QrMode>('whatsapp');
  const [waNumber, setWaNumber] = useState(BUSINESS_INFO.phonePrimary.replace('+', ''));
  const [waMessage, setWaMessage] = useState('Hello, I would like a printing quote.');
  const [websiteUrl, setWebsiteUrl] = useState('https://printxpresswebsite.netlify.app/');
  const [mapsQuery, setMapsQuery] = useState(
    'Near Shankar Press, Kazipur Naya Tola, Patna, Bihar 800004'
  );

  // Digital Visiting Card (vCard 3.0) fields
  const [vcName, setVcName] = useState('PRINT X PRESS Desk');
  const [vcOrg, setVcOrg] = useState('PRINT X PRESS');
  const [vcPhone, setVcPhone] = useState(BUSINESS_INFO.phonePrimary);
  const [vcEmail, setVcEmail] = useState(BUSINESS_INFO.email);
  const [vcAddress, setVcAddress] = useState(BUSINESS_INFO.address);

  const [fgColor, setFgColor] = useState('#101D38');
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const payload = React.useMemo(() => {
    if (mode === 'whatsapp') {
      const cleanPhone = waNumber.replace(/[^\d]/g, '') || '917481068602';
      return `https://wa.me/${cleanPhone}${
        waMessage.trim() ? `?text=${encodeURIComponent(waMessage.trim())}` : ''
      }`;
    }
    if (mode === 'website') {
      return websiteUrl.trim() || 'https://printxpresswebsite.netlify.app/';
    }
    if (mode === 'maps') {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        mapsQuery.trim() || BUSINESS_INFO.address
      )}`;
    }
    // vCard 3.0 standard payload
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${vcName.trim() || 'PRINT X PRESS'}`,
      `ORG:${vcOrg.trim() || 'PRINT X PRESS'}`,
      `TEL;TYPE=WORK,VOICE:${vcPhone.trim()}`,
      `EMAIL:${vcEmail.trim()}`,
      `ADR;TYPE=WORK:;;${vcAddress.trim()}`,
      'END:VCARD',
    ].join('\n');
  }, [mode, waNumber, waMessage, websiteUrl, mapsQuery, vcName, vcOrg, vcPhone, vcEmail, vcAddress]);

  useEffect(() => {
    let active = true;
    const render = async () => {
      try {
        if (canvasRef.current) {
          await QRCode.toCanvas(canvasRef.current, payload, {
            width: 240,
            margin: 2,
            color: {
              dark: fgColor,
              light: '#FFFFFF',
            },
            errorCorrectionLevel: 'M',
          });
        }
        const highResUrl = await QRCode.toDataURL(payload, {
          width: 720,
          margin: 3,
          color: {
            dark: fgColor,
            light: '#FFFFFF',
          },
          errorCorrectionLevel: 'H',
        });
        if (active) setQrDataUrl(highResUrl);
      } catch {
        // ignore encode transient error
      }
    };
    render();
    return () => {
      active = false;
    };
  }, [payload, fgColor]);

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `printxpress-qr-${mode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Configuration */}
      <div className="lg:col-span-7 bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'whatsapp', label: 'WhatsApp', labelHi: 'व्हाट्सएप', icon: <MessageCircle className="w-3.5 h-3.5" /> },
            { id: 'website', label: 'Website', labelHi: 'वेबसाइट', icon: <Globe className="w-3.5 h-3.5" /> },
            { id: 'maps', label: 'Google Maps', labelHi: 'लोकेशन मैप', icon: <MapPin className="w-3.5 h-3.5" /> },
            { id: 'vcard', label: 'Digital Card', labelHi: 'विजिटिंग कार्ड', icon: <Contact className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as QrMode)}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                mode === tab.id
                  ? 'bg-[#4388E8] text-white border-[#4388E8]'
                  : 'bg-[#101D38] text-[#C4CCD8] border-[#C4CCD8]/20 hover:border-[#C4CCD8]/45 hover:text-white'
              }`}
            >
              {tab.icon}
              <span>{lang === 'en' ? tab.label : tab.labelHi}</span>
            </button>
          ))}
        </div>

        {mode === 'whatsapp' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#FFFFFF]/85 block">
                {lang === 'en' ? 'WhatsApp Number (with country code)' : 'व्हाट्सएप नंबर (91 सहित)'}
              </label>
              <input
                type="text"
                value={waNumber}
                onChange={(e) => setWaNumber(e.target.value)}
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#4388E8]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#FFFFFF]/85 block">
                {lang === 'en' ? 'Pre-filled Greeting Message' : 'स्वत: भरा जाने वाला संदेश'}
              </label>
              <input
                type="text"
                value={waMessage}
                onChange={(e) => setWaMessage(e.target.value)}
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#4388E8]"
              />
            </div>
          </div>
        )}

        {mode === 'website' && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#FFFFFF]/85 block">
              {lang === 'en' ? 'Website or Catalog URL' : 'वेबसाइट लिंक'}
            </label>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#4388E8]"
            />
          </div>
        )}

        {mode === 'maps' && (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#FFFFFF]/85 block">
              {lang === 'en' ? 'Shop Address or Landmark for Google Maps' : 'दुकान का पता (गूगल मैप्स)'}
            </label>
            <input
              type="text"
              value={mapsQuery}
              onChange={(e) => setMapsQuery(e.target.value)}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#4388E8]"
            />
          </div>
        )}

        {mode === 'vcard' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#C4CCD8]">
                {lang === 'en' ? 'Full Name' : 'नाम'}
              </label>
              <input
                type="text"
                value={vcName}
                onChange={(e) => setVcName(e.target.value)}
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#C4CCD8]">
                {lang === 'en' ? 'Business Name' : 'व्यवसाय नाम'}
              </label>
              <input
                type="text"
                value={vcOrg}
                onChange={(e) => setVcOrg(e.target.value)}
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#C4CCD8]">
                {lang === 'en' ? 'Mobile Number' : 'फोन नंबर'}
              </label>
              <input
                type="text"
                value={vcPhone}
                onChange={(e) => setVcPhone(e.target.value)}
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#C4CCD8]">
                {lang === 'en' ? 'Email' : 'ईमेल'}
              </label>
              <input
                type="email"
                value={vcEmail}
                onChange={(e) => setVcEmail(e.target.value)}
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-semibold text-[#C4CCD8]">
                {lang === 'en' ? 'Office / Shop Address' : 'दुकान का पता'}
              </label>
              <input
                type="text"
                value={vcAddress}
                onChange={(e) => setVcAddress(e.target.value)}
                className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
              />
            </div>
          </div>
        )}

        {/* QR Ink Color Swatches */}
        <div className="pt-3 border-t border-[#C4CCD8]/15 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#C4CCD8]">
            {lang === 'en' ? 'QR Ink Style (High Contrast):' : 'क्यूआर रंग:'}
          </span>
          <div className="flex items-center gap-2">
            {[
              { hex: '#101D38', label: 'Deep Navy' },
              { hex: '#243C63', label: 'Corporate Blue' },
              { hex: '#1E293B', label: 'Slate Charcoal' },
            ].map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => setFgColor(swatch.hex)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer ${
                  fgColor === swatch.hex
                    ? 'border-[#4388E8] bg-[#4388E8]/20 text-white'
                    : 'border-[#C4CCD8]/20 bg-[#101D38] text-[#C4CCD8]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-white/30"
                  style={{ backgroundColor: swatch.hex }}
                />
                <span>{swatch.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Scannable QR Preview */}
      <div className="lg:col-span-5 bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl p-6 flex flex-col items-center text-center space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C4CCD8]">
          <QrCode className="w-4 h-4 text-[#4388E8]" />
          <span>{lang === 'en' ? 'Scannable High-DPI QR' : 'स्कैन करने योग्य क्यूआर कोड'}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border-2 border-[#4388E8] shadow-xl">
          <canvas ref={canvasRef} className="block mx-auto rounded-lg" />
          <div className="mt-2 text-[10px] font-black tracking-[0.2em] text-[#101D38]">
            PRINT X PRESS · PATNA
          </div>
        </div>

        <div className="w-full bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-2.5 text-[11px] font-mono text-[#C4CCD8] truncate">
          {payload.split('\n')[0]}
        </div>

        <div className="grid grid-cols-2 gap-3 w-full">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] border border-[#C4CCD8]/35 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'en' ? 'Download PNG' : 'PNG डाउनलोड'}</span>
          </button>
          <button
            type="button"
            onClick={handleCopyPayload}
            className="py-3 px-4 rounded-xl bg-[#243C63] hover:bg-[#2F4E80] border border-[#C4CCD8]/25 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>
              {copied
                ? lang === 'en'
                  ? 'Copied'
                  : 'कॉपी हुआ'
                : lang === 'en'
                ? 'Copy Data'
                : 'कॉपी करें'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
