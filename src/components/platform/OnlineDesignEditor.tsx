import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  ImagePlus,
  CheckCircle2,
  Move,
  Type as TypeIcon,
  ShieldCheck,
  MessageCircle,
  RotateCcw,
} from 'lucide-react';
import { usePrintStore, DesignEditorProductType } from '../../context/PrintStore';
import { BUSINESS_INFO } from '../../data/printingData';

interface CanvasLayer {
  id: string;
  kind: 'text' | 'image';
  text?: string;
  imageSrc?: string;
  xPct: number; // 0..100
  yPct: number; // 0..100
  fontSize: number; // relative px scale
  color: string;
  fontFamily: 'sans' | 'serif' | 'mono';
  bold: boolean;
  imageWidthPct: number;
}

interface OnlineDesignEditorProps {
  lang: 'en' | 'hi';
  onGoToApprovals?: () => void;
}

const FORMAT_ASPECTS: Record<
  DesignEditorProductType,
  { label: string; labelHi: string; w: number; h: number; desc: string }
> = {
  'Visiting Card': {
    label: 'Visiting Card',
    labelHi: 'विजिटिंग कार्ड',
    w: 1050,
    h: 600,
    desc: '3.5 x 2 in (300 DPI)',
  },
  Banner: {
    label: 'Flex Banner',
    labelHi: 'फ्लेक्स बैनर',
    w: 1200,
    h: 540,
    desc: '10 x 4.5 ft Ratio',
  },
  Poster: {
    label: 'A3/A4 Poster',
    labelHi: 'पोस्टर (A3/A4)',
    w: 840,
    h: 1120,
    desc: 'Portrait Print Layout',
  },
  Signage: {
    label: 'LED Signage Board',
    labelHi: 'LED साइन बोर्ड',
    w: 1280,
    h: 520,
    desc: 'Shop Front Ratio',
  },
};

export const OnlineDesignEditor: React.FC<OnlineDesignEditorProps> = ({
  lang,
  onGoToApprovals,
}) => {
  const { editorDraft, addDesignProof, addOrder, openSmartTool } = usePrintStore();

  const [productType, setProductType] = useState<DesignEditorProductType>('Visiting Card');
  const [bgColor, setBgColor] = useState('#101D38');
  const [accentBorderColor, setAccentBorderColor] = useState('#C4CCD8');
  const [layers, setLayers] = useState<CanvasLayer[]>([
    {
      id: 'layer-1',
      kind: 'text',
      text: 'PRINT X PRESS',
      xPct: 50,
      yPct: 36,
      fontSize: 34,
      color: '#FFFFFF',
      fontFamily: 'sans',
      bold: true,
      imageWidthPct: 24,
    },
    {
      id: 'layer-2',
      kind: 'text',
      text: 'FLEX · LED SIGNAGE · VISITING CARDS',
      xPct: 50,
      yPct: 56,
      fontSize: 15,
      color: '#4388E8',
      fontFamily: 'sans',
      bold: true,
      imageWidthPct: 24,
    },
    {
      id: 'layer-3',
      kind: 'text',
      text: 'Patna · +91 74810 68602',
      xPct: 50,
      yPct: 74,
      fontSize: 14,
      color: '#D1D5DB',
      fontFamily: 'mono',
      bold: false,
      imageWidthPct: 24,
    },
  ]);

  const [selectedId, setSelectedId] = useState<string>('layer-1');
  const [notice, setNotice] = useState<string | null>(null);
  const [submittingProof, setSubmittingProof] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync incoming AI concept draft into canvas layers
  useEffect(() => {
    if (!editorDraft) return;
    setProductType(editorDraft.productType);
    setBgColor(editorDraft.bgColor || '#101D38');
    setAccentBorderColor(editorDraft.accentColor || '#C4CCD8');
    const fontChoice: CanvasLayer['fontFamily'] =
      editorDraft.fontStyle === 'editorial-serif' ? 'serif' : 'sans';

    const importedLayers: CanvasLayer[] = [
      {
        id: `ai-1-${editorDraft.nonce}`,
        kind: 'text',
        text: editorDraft.headline || 'YOUR BUSINESS NAME',
        xPct: 50,
        yPct: 36,
        fontSize: 34,
        color: editorDraft.textColor || '#FFFFFF',
        fontFamily: fontChoice,
        bold: true,
        imageWidthPct: 24,
      },
      {
        id: `ai-2-${editorDraft.nonce}`,
        kind: 'text',
        text: editorDraft.subheadline || 'Quality Services',
        xPct: 50,
        yPct: 56,
        fontSize: 16,
        color: editorDraft.accentColor || '#4388E8',
        fontFamily: 'sans',
        bold: true,
        imageWidthPct: 24,
      },
      {
        id: `ai-3-${editorDraft.nonce}`,
        kind: 'text',
        text: editorDraft.tagline || 'Near Main Market · Call Now',
        xPct: 50,
        yPct: 76,
        fontSize: 14,
        color: editorDraft.textColor || '#E5E7EB',
        fontFamily: 'sans',
        bold: false,
        imageWidthPct: 24,
      },
    ];
    setLayers(importedLayers);
    setSelectedId(importedLayers[0].id);
    setNotice(
      lang === 'en'
        ? 'AI design concept loaded into editor. Drag text, upload logos, or export PNG.'
        : 'AI डिज़ाइन कॉन्सेप्ट एडिटर में लोड हो गया है। अब आप बदलाव और PNG एक्सपोर्ट कर सकते हैं।'
    );
  }, [editorDraft, lang]);

  const selectedLayer = layers.find((l) => l.id === selectedId) || layers[0] || null;

  const updateSelected = (patch: Partial<CanvasLayer>) => {
    if (!selectedLayer) return;
    setLayers((prev) => prev.map((l) => (l.id === selectedLayer.id ? { ...l, ...patch } : l)));
  };

  const handleAddText = () => {
    const newId = `txt-${Date.now()}`;
    const item: CanvasLayer = {
      id: newId,
      kind: 'text',
      text: lang === 'en' ? 'New Text Line' : 'नया टेक्स्ट',
      xPct: 50,
      yPct: 50,
      fontSize: 20,
      color: '#FFFFFF',
      fontFamily: 'sans',
      bold: true,
      imageWidthPct: 24,
    };
    setLayers((prev) => [...prev, item]);
    setSelectedId(newId);
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setNotice(lang === 'en' ? 'Upload JPG, PNG or WEBP logo/photo only.' : 'केवल JPG, PNG या WEBP इमेज अपलोड करें।');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice(lang === 'en' ? 'Image size must be under 5 MB.' : 'इमेज का साइज 5 MB से कम होना चाहिए।');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      const newId = `img-${Date.now()}`;
      setLayers((prev) => [
        ...prev,
        {
          id: newId,
          kind: 'image',
          imageSrc: result,
          xPct: 20,
          yPct: 35,
          fontSize: 18,
          color: '#FFFFFF',
          fontFamily: 'sans',
          bold: false,
          imageWidthPct: 22,
        },
      ]);
      setSelectedId(newId);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteLayer = (id: string) => {
    if (layers.length <= 1) return;
    const remaining = layers.filter((l) => l.id !== id);
    setLayers(remaining);
    if (selectedId === id && remaining[0]) {
      setSelectedId(remaining[0].id);
    }
  };

  const handleReset = () => {
    setBgColor('#101D38');
    setAccentBorderColor('#C4CCD8');
    setLayers([
      {
        id: 'layer-1',
        kind: 'text',
        text: 'YOUR BRAND NAME',
        xPct: 50,
        yPct: 38,
        fontSize: 34,
        color: '#FFFFFF',
        fontFamily: 'sans',
        bold: true,
        imageWidthPct: 24,
      },
      {
        id: 'layer-2',
        kind: 'text',
        text: 'Quality Products · Trusted Service',
        xPct: 50,
        yPct: 58,
        fontSize: 16,
        color: '#4388E8',
        fontFamily: 'sans',
        bold: true,
        imageWidthPct: 24,
      },
    ]);
    setSelectedId('layer-1');
  };

  const onPointerDownLayer = (e: React.PointerEvent, layer: CanvasLayer) => {
    e.stopPropagation();
    setSelectedId(layer.id);
    dragStateRef.current = {
      id: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.xPct,
      origY: layer.yPct,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMoveLayer = (e: React.PointerEvent) => {
    const drag = dragStateRef.current;
    const stage = stageRef.current;
    if (!drag || !stage) return;
    const rect = stage.getBoundingClientRect();
    const dxPct = ((e.clientX - drag.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startY) / rect.height) * 100;
    const nextX = Math.max(5, Math.min(95, drag.origX + dxPct));
    const nextY = Math.max(6, Math.min(94, drag.origY + dyPct));
    setLayers((prev) =>
      prev.map((l) => (l.id === drag.id ? { ...l, xPct: nextX, yPct: nextY } : l))
    );
  };

  const onPointerUpLayer = () => {
    dragStateRef.current = null;
  };

  const renderCompositeToDataUrl = async (): Promise<string> => {
    const spec = FORMAT_ASPECTS[productType];
    const canvas = document.createElement('canvas');
    canvas.width = spec.w;
    canvas.height = spec.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    // Background fill
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, spec.w, spec.h);

    // Subtle decorative corner border frame
    ctx.strokeStyle = accentBorderColor;
    ctx.lineWidth = Math.max(4, Math.round(spec.w * 0.005));
    ctx.strokeRect(20, 20, spec.w - 40, spec.h - 40);

    const stageWidth = stageRef.current?.clientWidth || 640;
    const scaleFactor = spec.w / stageWidth;

    for (const layer of layers) {
      const cx = (layer.xPct / 100) * spec.w;
      const cy = (layer.yPct / 100) * spec.h;

      if (layer.kind === 'image' && layer.imageSrc) {
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const targetW = (layer.imageWidthPct / 100) * spec.w;
            const targetH = (img.naturalHeight / Math.max(1, img.naturalWidth)) * targetW;
            ctx.drawImage(img, cx - targetW / 2, cy - targetH / 2, targetW, targetH);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = layer.imageSrc!;
        });
      } else if (layer.kind === 'text' && layer.text) {
        const pxSize = Math.round(layer.fontSize * scaleFactor);
        const fontFace =
          layer.fontFamily === 'serif'
            ? 'Georgia, serif'
            : layer.fontFamily === 'mono'
            ? 'monospace'
            : 'Inter, system-ui, sans-serif';
        ctx.font = `${layer.bold ? '800' : '500'} ${pxSize}px ${fontFace}`;
        ctx.fillStyle = layer.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.text, cx, cy, spec.w - 64);
      }
    }

    return canvas.toDataURL('image/png');
  };

  const handleExportPng = async () => {
    try {
      const dataUrl = await renderCompositeToDataUrl();
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `printxpress-${productType.toLowerCase().replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setNotice(
        lang === 'en' ? 'PNG design exported successfully!' : 'PNG डिज़ाइन सफलतापूर्वक डाउनलोड हो गया!'
      );
    } catch {
      setNotice(lang === 'en' ? 'Unable to export PNG.' : 'PNG एक्सपोर्ट करने में त्रुटि।');
    }
  };

  const handleSubmitForApproval = async () => {
    setSubmittingProof(true);
    try {
      const previewDataUrl = await renderCompositeToDataUrl();
      const headlineText =
        layers.find((l) => l.kind === 'text' && l.text)?.text || `${productType} Custom Design`;
      const orderId = `XP-EDI-${Math.floor(1000 + Math.random() * 9000)}`;

      addOrder({
        orderId,
        product: `Custom ${productType}: ${headlineText}`,
        size: FORMAT_ASPECTS[productType].desc,
        quantity: '1 Set / Lot',
        material: 'Custom Studio Layout',
        finishing: 'Prepress Verified',
        amount: productType === 'Visiting Card' ? 250 : productType === 'Poster' ? 450 : 950,
        status: 'Proof Ready',
        customerName: 'Online Editor Customer',
        mobile: BUSINESS_INFO.phonePrimary,
        paymentStatus: 'Pending',
        readinessScore: 95,
      });

      const res = await addDesignProof({
        orderId,
        productName: `${productType} — ${headlineText.slice(0, 42)}`,
        version: 1,
        dimensions: FORMAT_ASPECTS[productType].desc,
        material: productType,
        designerNote: `Created in Online Design Editor with ${layers.length} layer(s). Ready for review.`,
        previewDataUrl,
        status: 'Pending Review',
      });

      if (res.ok) {
        setNotice(
          lang === 'en'
            ? `Saved to Design Approval System (${orderId}). Redirecting...`
            : `डिज़ाइन अप्रूवल सिस्टम में सेव हो गया (${orderId})।`
        );
        setTimeout(() => {
          if (onGoToApprovals) onGoToApprovals();
          else openSmartTool('approvals');
        }, 700);
      } else {
        setNotice(res.error || 'Could not save proof.');
      }
    } finally {
      setSubmittingProof(false);
    }
  };

  const handleOrderWhatsApp = () => {
    const textSummary = layers
      .filter((l) => l.kind === 'text' && l.text)
      .map((l) => l.text)
      .join(' | ');
    const msg =
      `*Custom Design Studio Order - PRINT X PRESS*\n\n` +
      `Format: ${productType} (${FORMAT_ASPECTS[productType].desc})\n` +
      `Colors: BG ${bgColor}, Border ${accentBorderColor}\n` +
      `Text Content: ${textSummary}\n\n` +
      `I have designed this layout in the PRINT X PRESS Online Editor and exported the PNG preview.`;
    window.open(
      `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const spec = FORMAT_ASPECTS[productType];

  return (
    <div className="space-y-5">
      {/* Format Selector & Quick Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(FORMAT_ASPECTS) as DesignEditorProductType[]).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setProductType(fmt)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                productType === fmt
                  ? 'bg-[#4388E8] text-white border-[#C4CCD8]/45'
                  : 'bg-[#1C3057] text-[#C4CCD8] border-[#C4CCD8]/20 hover:border-[#4388E8]/60 hover:text-white'
              }`}
            >
              {lang === 'en' ? FORMAT_ASPECTS[fmt].label : FORMAT_ASPECTS[fmt].labelHi}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddText}
            className="px-3 py-2 rounded-xl bg-[#1C3057] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#4388E8]" />
            <span>{lang === 'en' ? 'Add Text' : 'टेक्स्ट जोड़ें'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2 rounded-xl bg-[#1C3057] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImagePlus className="w-3.5 h-3.5 text-[#C4CCD8]" />
            <span>{lang === 'en' ? 'Upload Logo/Photo' : 'फोटो/लोगो जोड़ें'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleUploadImage}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl bg-[#1C3057]/70 hover:bg-[#243C63] border border-[#C4CCD8]/20 text-[#C4CCD8] hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Reset' : 'रीसेट'}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-xl bg-[#4388E8]/15 border border-[#4388E8]/40 text-white text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4388E8] shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Layer & Style Controls */}
        <div className="lg:col-span-4 bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl p-5 space-y-5">
          {/* Canvas Theme Colors */}
          <div className="space-y-2.5 pb-4 border-b border-[#C4CCD8]/20">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C4CCD8] block">
              {lang === 'en' ? 'Canvas Surface & Frame' : 'पृष्ठभूमि और बॉर्डर रंग'}
            </span>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-[11px] text-[#C4CCD8]">
                <span>{lang === 'en' ? 'Background' : 'बैकग्राउंड'}</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-full h-9 rounded-lg bg-[#101D38] border border-[#C4CCD8]/25 p-1 cursor-pointer"
                />
              </label>
              <label className="space-y-1 text-[11px] text-[#C4CCD8]">
                <span>{lang === 'en' ? 'Border Accent' : 'बॉर्डर रंग'}</span>
                <input
                  type="color"
                  value={accentBorderColor}
                  onChange={(e) => setAccentBorderColor(e.target.value)}
                  className="w-full h-9 rounded-lg bg-[#101D38] border border-[#C4CCD8]/25 p-1 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Active Layers List */}
          <div className="space-y-2 pb-4 border-b border-[#C4CCD8]/20">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C4CCD8] block">
              {lang === 'en' ? 'Layers (Click or Drag on Canvas)' : 'लेयर्स (कैनवास पर खींचें)'}
            </span>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {layers.map((layer, index) => (
                <div
                  key={layer.id}
                  onClick={() => setSelectedId(layer.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs cursor-pointer border transition-colors ${
                    selectedLayer?.id === layer.id
                      ? 'bg-[#4388E8]/20 border-[#4388E8] text-white'
                      : 'bg-[#101D38] border-[#C4CCD8]/20 text-[#C4CCD8] hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {layer.kind === 'text' ? (
                      <TypeIcon className="w-3.5 h-3.5 text-[#C4CCD8] shrink-0" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5 text-[#4388E8] shrink-0" />
                    )}
                    <span className="truncate">
                      {layer.kind === 'text'
                        ? layer.text || `Text ${index + 1}`
                        : `Uploaded Image ${index + 1}`}
                    </span>
                  </div>
                  {layers.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteLayer(layer.id);
                      }}
                      className="text-[#C4CCD8]/60 hover:text-rose-400 p-1 cursor-pointer"
                      aria-label="Remove layer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Selected Layer Properties */}
          {selectedLayer && (
            <div className="space-y-3.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#4388E8] block">
                {lang === 'en' ? 'Selected Layer Properties' : 'चुनी गई लेयर सेटिंग्स'}
              </span>

              {selectedLayer.kind === 'text' ? (
                <>
                  <div className="space-y-1">
                    <label className="text-[11px] text-[#C4CCD8]">
                      {lang === 'en' ? 'Text Content' : 'टेक्स्ट लिखें'}
                    </label>
                    <input
                      type="text"
                      value={selectedLayer.text || ''}
                      onChange={(e) => updateSelected({ text: e.target.value })}
                      className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] text-[#C4CCD8]">
                        {lang === 'en' ? 'Font' : 'फ़ॉन्ट'}
                      </label>
                      <select
                        value={selectedLayer.fontFamily}
                        onChange={(e) =>
                          updateSelected({ fontFamily: e.target.value as CanvasLayer['fontFamily'] })
                        }
                        className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
                      >
                        <option value="sans">Modern Sans</option>
                        <option value="serif">Classic Serif</option>
                        <option value="mono">Technical Mono</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-[#C4CCD8]">
                        {lang === 'en' ? 'Ink Color' : 'टेक्स्ट रंग'}
                      </label>
                      <input
                        type="color"
                        value={selectedLayer.color}
                        onChange={(e) => updateSelected({ color: e.target.value })}
                        className="w-full h-9 bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl p-1 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[#C4CCD8]">
                      <span>{lang === 'en' ? 'Font Size' : 'फ़ॉन्ट साइज'}</span>
                      <span className="tabular-nums text-white font-semibold">{selectedLayer.fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={11}
                      max={64}
                      value={selectedLayer.fontSize}
                      onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })}
                      className="w-full accent-[#4388E8] cursor-pointer"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => updateSelected({ bold: !selectedLayer.bold })}
                    className={`w-full py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      selectedLayer.bold
                        ? 'bg-[#4388E8]/20 border-[#4388E8] text-white'
                        : 'bg-[#101D38] border-[#C4CCD8]/25 text-[#C4CCD8]'
                    }`}
                  >
                    {selectedLayer.bold
                      ? lang === 'en'
                        ? 'Bold Weight: ON'
                        : 'बोल्ड: चालू'
                      : lang === 'en'
                      ? 'Bold Weight: OFF'
                      : 'बोल्ड: बंद'}
                  </button>
                </>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-[#C4CCD8]">
                    <span>{lang === 'en' ? 'Image Width' : 'इमेज साइज'}</span>
                    <span className="tabular-nums text-white font-semibold">{selectedLayer.imageWidthPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={65}
                    value={selectedLayer.imageWidthPct}
                    onChange={(e) => updateSelected({ imageWidthPct: Number(e.target.value) })}
                    className="w-full accent-[#4388E8] cursor-pointer"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Interactive Drag Canvas & Export */}
        <div className="lg:col-span-8 bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-[#C4CCD8]">
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <Move className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>
                {lang === 'en'
                  ? `Interactive Canvas · ${spec.label} (${spec.desc})`
                  : `इंटरैक्टिव कैनवास · ${spec.labelHi}`}
              </span>
            </span>
            <span className="text-[11px] hidden sm:inline">
              {lang === 'en' ? 'Drag any element freely' : 'किसी भी एलिमेंट को ड्रैग करें'}
            </span>
          </div>

          <div className="flex items-center justify-center bg-[#0D1830] rounded-2xl border border-[#C4CCD8]/20 p-4 sm:p-6">
            <div
              ref={stageRef}
              style={{
                backgroundColor: bgColor,
                aspectRatio: `${spec.w} / ${spec.h}`,
                borderColor: accentBorderColor,
              }}
              className="w-full max-w-[660px] max-h-[420px] relative overflow-hidden rounded-xl border-2 select-none shadow-2xl touch-none"
            >
              {layers.map((layer) => {
                const isSelected = selectedLayer?.id === layer.id;
                const fontClass =
                  layer.fontFamily === 'serif'
                    ? 'font-serif'
                    : layer.fontFamily === 'mono'
                    ? 'font-mono'
                    : 'font-sans';

                return (
                  <div
                    key={layer.id}
                    onPointerDown={(e) => onPointerDownLayer(e, layer)}
                    onPointerMove={onPointerMoveLayer}
                    onPointerUp={onPointerUpLayer}
                    style={{
                      left: `${layer.xPct}%`,
                      top: `${layer.yPct}%`,
                      transform: 'translate(-50%, -50%)',
                      width: layer.kind === 'image' ? `${layer.imageWidthPct}%` : 'auto',
                    }}
                    className={`absolute cursor-grab active:cursor-grabbing px-2 py-1 rounded ${
                      isSelected ? 'ring-1 ring-[#4388E8] bg-white/5' : ''
                    }`}
                  >
                    {layer.kind === 'image' && layer.imageSrc ? (
                      <img
                        src={layer.imageSrc}
                        alt="Uploaded design graphic"
                        className="w-full h-auto pointer-events-none rounded"
                        draggable={false}
                      />
                    ) : (
                      <div
                        style={{
                          color: layer.color,
                          fontSize: `${layer.fontSize}px`,
                          fontWeight: layer.bold ? 800 : 500,
                        }}
                        className={`${fontClass} whitespace-nowrap leading-tight text-center`}
                      >
                        {layer.text}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={handleExportPng}
              className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] border border-[#C4CCD8]/35 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'en' ? 'Export PNG' : 'PNG डाउनलोड करें'}</span>
            </button>

            <button
              type="button"
              onClick={handleSubmitForApproval}
              disabled={submittingProof}
              className="py-3 px-4 rounded-xl bg-[#243C63] hover:bg-[#2F4E80] border border-[#C4CCD8]/30 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 text-[#C4CCD8]" />
              <span>
                {submittingProof
                  ? lang === 'en'
                    ? 'Saving Proof...'
                    : 'सेव हो रहा है...'
                  : lang === 'en'
                  ? 'Save for Approval'
                  : 'अप्रूवल के लिए सेव करें'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleOrderWhatsApp}
              className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{lang === 'en' ? 'Print on WhatsApp' : 'व्हाट्सएप ऑर्डर'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
