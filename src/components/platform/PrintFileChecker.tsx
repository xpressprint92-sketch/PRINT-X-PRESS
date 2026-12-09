import React, { useState } from 'react';
import {
  FileCheck2,
  Upload,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Ruler,
  Info,
  MessageCircle,
} from 'lucide-react';
import { BUSINESS_INFO } from '../../data/printingData';

interface PrintTargetPreset {
  id: string;
  label: string;
  labelHi: string;
  widthIn: number;
  heightIn: number;
  recommendedDpi: number;
}

const PRINT_TARGETS: PrintTargetPreset[] = [
  { id: 'card', label: 'Visiting Card (3.5 x 2 in)', labelHi: 'विजिटिंग कार्ड (3.5 x 2 इंच)', widthIn: 3.5, heightIn: 2, recommendedDpi: 300 },
  { id: 'a4', label: 'A4 Flyer / Pamphlet (8.27 x 11.69 in)', labelHi: 'A4 पैम्फलेट (8.27 x 11.69 इंच)', widthIn: 8.27, heightIn: 11.69, recommendedDpi: 300 },
  { id: 'a3', label: 'A3 Wall Poster (11.69 x 16.53 in)', labelHi: 'A3 पोस्टर (11.69 x 16.53 इंच)', widthIn: 11.69, heightIn: 16.53, recommendedDpi: 200 },
  { id: 'standee', label: 'Roll-Up Standee (30 x 72 in)', labelHi: 'स्टैंडी (2.5 x 6 फीट)', widthIn: 30, heightIn: 72, recommendedDpi: 100 },
  { id: 'banner', label: 'Shop Flex Banner (120 x 48 in / 10x4 ft)', labelHi: 'दुकान बैनर (10 x 4 फीट)', widthIn: 120, heightIn: 48, recommendedDpi: 72 },
];

interface CheckedFileInfo {
  fileName: string;
  fileType: 'PNG' | 'JPG' | 'PDF';
  sizeBytes: number;
  widthPx?: number;
  heightPx?: number;
  aspectRatioLabel: string;
  pdfVersion?: string;
  pdfPageCount?: number;
  pdfWidthIn?: number;
  pdfHeightIn?: number;
  pdfCompressedStreams?: boolean;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export const PrintFileChecker: React.FC<{ lang: 'en' | 'hi' }> = ({ lang }) => {
  const [targetId, setTargetId] = useState<string>('banner');
  const [fileInfo, setFileInfo] = useState<CheckedFileInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inspecting, setInspecting] = useState(false);

  const selectedTarget = PRINT_TARGETS.find((t) => t.id === targetId) || PRINT_TARGETS[4];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setFileInfo(null);

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const isPdf = file.type === 'application/pdf' || ext === 'pdf';
    const isPng = file.type === 'image/png' || ext === 'png';
    const isJpg = file.type === 'image/jpeg' || ext === 'jpg' || ext === 'jpeg';

    if (!isPdf && !isPng && !isJpg) {
      setError(
        lang === 'en'
          ? 'Unsupported file format. Upload PDF, PNG, or JPG artwork only.'
          : 'केवल PDF, PNG या JPG फाइल अपलोड करें।'
      );
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError(
        lang === 'en' ? 'File exceeds 50 MB inspection limit.' : 'फाइल का साइज 50 MB से अधिक है।'
      );
      return;
    }

    setInspecting(true);

    try {
      if (isPdf) {
        const buf = await file.slice(0, 2 * 1024 * 1024).arrayBuffer();
        const textSample = new TextDecoder('latin1').decode(buf);
        if (!textSample.startsWith('%PDF-')) {
          throw new Error(
            lang === 'en'
              ? 'File does not contain a valid PDF header.'
              : 'यह मान्य PDF फाइल नहीं है।'
          );
        }

        const versionMatch = textSample.match(/^%PDF-(\d+\.\d+)/);
        const mediaBoxMatch = textSample.match(
          /\/MediaBox\s*\[\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\]/
        );
        const pageMatches = textSample.match(/\/Type\s*\/Page\b/g);

        let pdfWidthIn: number | undefined;
        let pdfHeightIn: number | undefined;
        let aspectRatioLabel = lang === 'en' ? 'Compressed Stream' : 'कम्प्रेस्ड PDF';

        if (mediaBoxMatch) {
          const x1 = parseFloat(mediaBoxMatch[1]);
          const y1 = parseFloat(mediaBoxMatch[2]);
          const x2 = parseFloat(mediaBoxMatch[3]);
          const y2 = parseFloat(mediaBoxMatch[4]);
          const ptW = Math.abs(x2 - x1);
          const ptH = Math.abs(y2 - y1);
          if (ptW > 0 && ptH > 0) {
            pdfWidthIn = Number((ptW / 72).toFixed(2));
            pdfHeightIn = Number((ptH / 72).toFixed(2));
            const divisor = gcd(Math.round(ptW), Math.round(ptH));
            aspectRatioLabel = `${Math.round(ptW / divisor)}:${Math.round(ptH / divisor)} (${(
              ptW / ptH
            ).toFixed(2)}:1)`;
          }
        }

        setFileInfo({
          fileName: file.name,
          fileType: 'PDF',
          sizeBytes: file.size,
          aspectRatioLabel,
          pdfVersion: versionMatch ? versionMatch[1] : '1.x',
          pdfPageCount: pageMatches ? pageMatches.length : undefined,
          pdfWidthIn,
          pdfHeightIn,
          pdfCompressedStreams: !mediaBoxMatch,
        });
      } else {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Failed to read image file.'));
          reader.readAsDataURL(file);
        });

        const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
          img.onerror = () => reject(new Error('Corrupted or unreadable image file.'));
          img.src = dataUrl;
        });

        const d = gcd(dims.w, dims.h);
        setFileInfo({
          fileName: file.name,
          fileType: isPng ? 'PNG' : 'JPG',
          sizeBytes: file.size,
          widthPx: dims.w,
          heightPx: dims.h,
          aspectRatioLabel: `${Math.round(dims.w / d)}:${Math.round(dims.h / d)} (${(
            dims.w / Math.max(1, dims.h)
          ).toFixed(2)}:1)`,
        });
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to inspect uploaded file.');
    } finally {
      setInspecting(false);
    }
    e.target.value = '';
  };

  // Evaluate effective DPI and aspect match for raster files
  let effectiveDpi: number | null = null;
  let aspectDiffPct: number | null = null;
  let suitability: 'good' | 'warn' | 'low' | 'pdf' = 'pdf';

  if (fileInfo && fileInfo.widthPx && fileInfo.heightPx) {
    const dpiX = fileInfo.widthPx / selectedTarget.widthIn;
    const dpiY = fileInfo.heightPx / selectedTarget.heightIn;
    effectiveDpi = Math.round(Math.min(dpiX, dpiY));

    const fileRatio = fileInfo.widthPx / fileInfo.heightPx;
    const targetRatio = selectedTarget.widthIn / selectedTarget.heightIn;
    aspectDiffPct = Math.round(Math.abs((fileRatio - targetRatio) / targetRatio) * 100);

    if (effectiveDpi >= selectedTarget.recommendedDpi) {
      suitability = 'good';
    } else if (effectiveDpi >= selectedTarget.recommendedDpi * 0.55) {
      suitability = 'warn';
    } else {
      suitability = 'low';
    }
  } else if (fileInfo?.fileType === 'PDF' && fileInfo.pdfWidthIn && fileInfo.pdfHeightIn) {
    const fileRatio = fileInfo.pdfWidthIn / fileInfo.pdfHeightIn;
    const targetRatio = selectedTarget.widthIn / selectedTarget.heightIn;
    aspectDiffPct = Math.round(Math.abs((fileRatio - targetRatio) / targetRatio) * 100);
  }

  const handleSendToPrepress = () => {
    if (!fileInfo) return;
    const msg =
      `*Prepress File Check Inquiry - PRINT X PRESS*\n\n` +
      `File Name: ${fileInfo.fileName} (${fileInfo.fileType}, ${(
        fileInfo.sizeBytes /
        (1024 * 1024)
      ).toFixed(2)} MB)\n` +
      `Target Print: ${selectedTarget.label}\n` +
      (fileInfo.widthPx
        ? `Resolution: ${fileInfo.widthPx} x ${fileInfo.heightPx} px (~${effectiveDpi} DPI at target size)\n`
        : `PDF Version: ${fileInfo.pdfVersion}${
            fileInfo.pdfWidthIn ? ` | Page Box: ${fileInfo.pdfWidthIn}" x ${fileInfo.pdfHeightIn}"` : ''
          }\n`) +
      `\nPlease inspect my artwork before printing.`;
    window.open(
      `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Upload & Print Size Selector */}
      <div className="lg:col-span-5 bg-[#1C3057] border border-[#C4CCD8]/25 rounded-2xl p-6 space-y-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#C4CCD8] text-xs font-bold uppercase tracking-[0.14em]">
            <FileCheck2 className="w-4 h-4 text-[#4388E8]" />
            <span>{lang === 'en' ? 'Artwork Pre-Check Tool' : 'प्रिंट फाइल जाँच टूल'}</span>
          </div>
          <p className="text-xs text-[#C4CCD8]/85">
            {lang === 'en'
              ? 'Select intended print size and upload your PDF, PNG, or JPG artwork.'
              : 'अपना प्रिंट साइज चुनें और PDF, PNG या JPG फाइल अपलोड करें।'}
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#C4CCD8] block">
            {lang === 'en' ? 'Target Print Size' : 'अपेक्षित प्रिंट साइज'}
          </label>
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#4388E8]"
          >
            {PRINT_TARGETS.map((t) => (
              <option key={t.id} value={t.id}>
                {lang === 'en' ? t.label : t.labelHi}
              </option>
            ))}
          </select>
          <span className="text-[11px] text-[#C4CCD8]/70 block">
            {lang === 'en'
              ? `Target Density Benchmark: ${selectedTarget.recommendedDpi}+ DPI`
              : `मानक रेज़ोल्यूशन लक्ष्य: ${selectedTarget.recommendedDpi}+ DPI`}
          </span>
        </div>

        <label className="block border-2 border-dashed border-[#C4CCD8]/35 hover:border-[#4388E8] bg-[#101D38] rounded-2xl p-8 text-center cursor-pointer transition-colors">
          <Upload className="w-8 h-8 text-[#4388E8] mx-auto mb-2.5" />
          <div className="text-sm font-bold text-white">
            {inspecting
              ? lang === 'en'
                ? 'Inspecting Artwork...'
                : 'फाइल की जाँच हो रही है...'
              : lang === 'en'
              ? 'Click to Upload PDF, PNG, or JPG'
              : 'PDF, PNG या JPG फाइल अपलोड करें'}
          </div>
          <p className="text-[11px] text-[#C4CCD8]/75 mt-1">
            {lang === 'en'
              ? 'Runs locally in your browser · Files stay private'
              : 'आपके ब्राउज़र में सुरक्षित जाँच · फाइल सर्वर पर नहीं जाती'}
          </p>
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {/* Honest Limitation Notice */}
        <div className="p-3.5 rounded-xl bg-[#101D38]/80 border border-[#C4CCD8]/20 text-[11px] text-[#C4CCD8] flex items-start gap-2.5 leading-relaxed">
          <Info className="w-4 h-4 text-[#4388E8] shrink-0 mt-0.5" />
          <span>
            {lang === 'en'
              ? 'Important: This basic automated checker inspects pixel dimensions, aspect ratio, and PDF box metadata only. It does not guarantee print quality — our prepress team manually verifies CMYK inks, bleed, and fonts before final press run.'
              : 'महत्वपूर्ण: यह बेसिक टूल केवल पिक्सेल रेज़ोल्यूशन, अनुपात और फाइल आकार जाँचता है। यह प्रिंट क्वालिटी की गारंटी नहीं देता — हमारी टीम प्रिंटिंग से पहले CMYK रंग, ब्लीड और फ़ॉन्ट की जाँच स्वयं करती है।'}
          </span>
        </div>
      </div>

      {/* Inspection Report */}
      <div className="lg:col-span-7 bg-[#1C3057] border border-[#C4CCD8]/25 rounded-2xl p-6 space-y-5 min-h-[380px] flex flex-col justify-between">
        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!fileInfo && !error && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#101D38] border border-[#C4CCD8]/25 flex items-center justify-center text-[#4388E8]">
              <Ruler className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-white">
              {lang === 'en' ? 'No File Inspected Yet' : 'अभी कोई फाइल अपलोड नहीं की गई'}
            </h3>
            <p className="text-xs text-[#C4CCD8]/80 max-w-sm">
              {lang === 'en'
                ? 'Upload your banner, card, or poster file to inspect pixel resolution, physical aspect ratio, and low-DPI print warnings.'
                : 'पिक्सेल साइज, अनुपात और कम रेज़ोल्यूशन की चेतावनी देखने के लिए फाइल अपलोड करें।'}
            </p>
          </div>
        )}

        {fileInfo && (
          <div className="space-y-5">
            {/* Status Header Banner */}
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                suitability === 'good' || (suitability === 'pdf' && !fileInfo.pdfCompressedStreams)
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                  : suitability === 'warn' || (suitability === 'pdf' && fileInfo.pdfCompressedStreams)
                  ? 'bg-[#4388E8]/15 border-[#4388E8]/40 text-white'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
              }`}
            >
              {suitability === 'low' ? (
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              ) : suitability === 'warn' ? (
                <AlertTriangle className="w-5 h-5 text-[#C4CCD8] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 text-xs">
                <div className="font-extrabold text-sm">
                  {fileInfo.fileType === 'PDF'
                    ? lang === 'en'
                      ? 'PDF Structure Inspected'
                      : 'PDF फाइल संरचना जाँची गई'
                    : suitability === 'good'
                    ? lang === 'en'
                      ? 'Strong Resolution for Selected Size'
                      : 'चुने गए साइज के लिए बढ़िया रेज़ोल्यूशन'
                    : suitability === 'warn'
                    ? lang === 'en'
                      ? 'Moderate Resolution — Suitable Mostly for Distant Viewing'
                      : 'मध्यम रेज़ोल्यूशन — दूर से देखने वाले बैनर के लिए ठीक'
                    : lang === 'en'
                    ? 'Low Resolution Warning — Likely Blurry or Pixelated in Print'
                    : 'कम रेज़ोल्यूशन चेतावनी — प्रिंट धुंधला आ सकता है'}
                </div>
                {fileInfo.fileType === 'PDF' && fileInfo.pdfCompressedStreams && (
                  <p className="opacity-85">
                    {lang === 'en'
                      ? 'PDF uses compressed object streams; physical /MediaBox page boundaries require full Adobe/CorelDRAW prepress inspection at our shop.'
                      : 'यह PDF कम्प्रेस्ड स्ट्रीम उपयोग करती है; सटीक पेज साइज हमारे डिज़ाइनर CorelDRAW में जाँचेंगे।'}
                  </p>
                )}
              </div>
            </div>

            {/* Technical Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-[#C4CCD8]/70">
                  {lang === 'en' ? 'Format & File Size' : 'फॉर्मेट व साइज'}
                </span>
                <div className="font-bold text-white tabular-nums">
                  {fileInfo.fileType} ·{' '}
                  {fileInfo.sizeBytes < 1024 * 1024
                    ? `${Math.round(fileInfo.sizeBytes / 1024)} KB`
                    : `${(fileInfo.sizeBytes / (1024 * 1024)).toFixed(2)} MB`}
                </div>
              </div>

              <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-[#C4CCD8]/70">
                  {fileInfo.widthPx
                    ? lang === 'en'
                      ? 'Pixel Dimensions'
                      : 'पिक्सेल साइज'
                    : lang === 'en'
                    ? 'PDF MediaBox'
                    : 'PDF पेज साइज'}
                </span>
                <div className="font-bold text-[#C4CCD8] tabular-nums">
                  {fileInfo.widthPx
                    ? `${fileInfo.widthPx} × ${fileInfo.heightPx} px`
                    : fileInfo.pdfWidthIn
                    ? `${fileInfo.pdfWidthIn}" × ${fileInfo.pdfHeightIn}"`
                    : `PDF v${fileInfo.pdfVersion || '1.x'}`}
                </div>
              </div>

              <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] uppercase tracking-wider text-[#C4CCD8]/70">
                  {lang === 'en' ? 'Aspect Ratio' : 'अनुपात (Aspect)'}
                </span>
                <div className="font-bold text-white tabular-nums">{fileInfo.aspectRatioLabel}</div>
              </div>

              {effectiveDpi !== null && (
                <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-3.5 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#C4CCD8]/70">
                    {lang === 'en' ? 'Effective Print DPI' : 'अनुमानित प्रिंट DPI'}
                  </span>
                  <div
                    className={`font-extrabold tabular-nums ${
                      suitability === 'good'
                        ? 'text-emerald-400'
                        : suitability === 'warn'
                        ? 'text-[#4388E8]'
                        : 'text-rose-400'
                    }`}
                  >
                    ~{effectiveDpi} DPI
                  </div>
                </div>
              )}

              {aspectDiffPct !== null && (
                <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-3.5 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#C4CCD8]/70">
                    {lang === 'en' ? 'Proportion Match' : 'साइज अनुपात अंतर'}
                  </span>
                  <div
                    className={`font-bold tabular-nums ${
                      aspectDiffPct > 15 ? 'text-[#4388E8]' : 'text-emerald-400'
                    }`}
                  >
                    {aspectDiffPct <= 5
                      ? lang === 'en'
                        ? 'Exact Match'
                        : 'बिल्कुल सटीक'
                      : `${aspectDiffPct}% ${lang === 'en' ? 'crop/stretch diff' : 'अंतर'}`}
                  </div>
                </div>
              )}

              {fileInfo.pdfPageCount !== undefined && (
                <div className="bg-[#101D38] border border-[#C4CCD8]/20 rounded-xl p-3.5 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#C4CCD8]/70">
                    {lang === 'en' ? 'Detected Pages' : 'पेज संख्या'}
                  </span>
                  <div className="font-bold text-white tabular-nums">{fileInfo.pdfPageCount}</div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#C4CCD8]/20">
              <div className="text-xs text-[#C4CCD8] flex items-center gap-2 truncate">
                <FileText className="w-4 h-4 text-[#4388E8] shrink-0" />
                <span className="truncate">{fileInfo.fileName}</span>
              </div>
              <button
                type="button"
                onClick={handleSendToPrepress}
                className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {lang === 'en' ? 'Verify with Patna Prepress' : 'पटना प्रीप्रेस टीम से जाँच कराएं'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
