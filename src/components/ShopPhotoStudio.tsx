import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Sparkles,
  Download,
  MessageCircle,
  RotateCcw,
  SlidersHorizontal,
  Move,
  Sun,
  Moon,
  Trash2,
  RefreshCw,
  Send,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Maximize2,
  X,
  Columns2,
  Crosshair,
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/printingData';
import { usePrintStore } from '../context/PrintStore';
import { SwissParallaxWatermark } from './common/SwissParallax';

interface ShopPhotoStudioProps {
  lang: 'en' | 'hi';
}

type SignageTypeId =
  | 'led-glow'
  | '3d-acrylic'
  | 'stainless-steel'
  | 'acp-board'
  | 'backlit';

interface SignageTypeOption {
  id: SignageTypeId;
  label: string;
  labelHi: string;
  badge: string;
  defaultBoardColor: string | null;
  defaultTextColor: string;
  defaultGlowColor: string;
  defaultGlowIntensity: number;
}

const SIGNAGE_TYPES: SignageTypeOption[] = [
  {
    id: 'led-glow',
    label: 'LED Glow Letters',
    labelHi: 'LED ग्लो लेटर्स',
    badge: 'Night Pop',
    defaultBoardColor: '#101D38',
    defaultTextColor: '#FFFFFF',
    defaultGlowColor: '#4388E8',
    defaultGlowIntensity: 82,
  },
  {
    id: '3d-acrylic',
    label: '3D Acrylic Letters',
    labelHi: '3D एक्रिलिक लेटर्स',
    badge: '3D Depth',
    defaultBoardColor: null,
    defaultTextColor: '#F6C445',
    defaultGlowColor: '#F6C445',
    defaultGlowIntensity: 35,
  },
  {
    id: 'stainless-steel',
    label: 'Stainless Steel Letters',
    labelHi: 'स्टेनलेस स्टील लेटर्स',
    badge: 'Metallic',
    defaultBoardColor: null,
    defaultTextColor: '#E2E8F0',
    defaultGlowColor: '#FDE68A',
    defaultGlowIntensity: 48,
  },
  {
    id: 'acp-board',
    label: 'ACP Sign Board',
    labelHi: 'ACP साइन बोर्ड',
    badge: 'Weatherproof',
    defaultBoardColor: '#111827',
    defaultTextColor: '#F6C445',
    defaultGlowColor: '#FF6B00',
    defaultGlowIntensity: 30,
  },
  {
    id: 'backlit',
    label: 'Backlit Signage',
    labelHi: 'बैकलिट लाइट बॉक्स',
    badge: 'Full Glow',
    defaultBoardColor: '#17120E',
    defaultTextColor: '#FFFFFF',
    defaultGlowColor: '#FDE68A',
    defaultGlowIntensity: 90,
  },
];

const FONT_OPTIONS = [
  { id: 'bricolage', label: 'Bricolage Display', css: '"Bricolage Grotesque", sans-serif', canvas: '"Bricolage Grotesque", sans-serif' },
  { id: 'jakarta', label: 'Modern Geometric', css: '"Plus Jakarta Sans", sans-serif', canvas: '"Plus Jakarta Sans", sans-serif' },
  { id: 'mono', label: 'Architectural Mono', css: '"JetBrains Mono", monospace', canvas: '"JetBrains Mono", monospace' },
  { id: 'impact', label: 'Bold Block', css: 'Impact, "Arial Black", sans-serif', canvas: 'Impact, "Arial Black", sans-serif' },
  { id: 'serif', label: 'Classic Serif', css: 'Georgia, "Times New Roman", serif', canvas: 'Georgia, serif' },
];

const TEXT_SWATCHES = [
  { label: 'Pure White', hex: '#FFFFFF' },
  { label: 'Metallic Gold', hex: '#F6C445' },
  { label: 'Electric Orange', hex: '#FF6B00' },
  { label: 'Brushed Silver', hex: '#E2E8F0' },
  { label: 'Royal Cyan', hex: '#00AEEF' },
  { label: 'Crimson Red', hex: '#EF4444' },
  { label: 'Obsidian Black', hex: '#0B0F19' },
];

const BOARD_SWATCHES: { label: string; value: string | null }[] = [
  { label: 'No Backing (Wall Mount)', value: null },
  { label: 'Corporate Navy', value: '#101D38' },
  { label: 'Secondary Navy', value: '#243C63' },
  { label: 'Graphite Slate', value: '#1E293B' },
  { label: 'Maroon Bronze', value: '#450A0A' },
  { label: 'Pearl White', value: '#F8FAFC' },
];

const GLOW_SWATCHES = [
  { label: 'Accent Blue', hex: '#4388E8' },
  { label: 'Cool Ice White', hex: '#E0F2FE' },
  { label: 'Warm Gold', hex: '#F6C445' },
  { label: 'Electric Orange', hex: '#FF6B00' },
  { label: 'Neon Cyan', hex: '#00AEEF' },
  { label: 'Emerald', hex: '#10B981' },
];

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 12 * 1024 * 1024; // 12 MB

interface PhotoState {
  dataUrl: string;
  fileName: string;
  fileSizeKb: number;
  naturalWidth: number;
  naturalHeight: number;
}

function getSelectedFont(fontId: string) {
  return FONT_OPTIONS.find((f) => f.id === fontId) || FONT_OPTIONS[0];
}

function buildRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export const ShopPhotoStudio: React.FC<ShopPhotoStudioProps> = ({ lang }) => {
  const { setQuoteDraft, addOrder } = usePrintStore();

  // Photo state (100% browser memory, never leaves user device unless shared by user)
  const [photo, setPhoto] = useState<PhotoState | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Signage state
  const [signageType, setSignageType] = useState<SignageTypeId>('led-glow');
  const [shopName, setShopName] = useState('SHARMA ELECTRONICS');
  const [tagline, setTagline] = useState('PATNA · SALES & SERVICE');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [boardColor, setBoardColor] = useState<string | null>('#101D38');
  const [fontId, setFontId] = useState('bricolage');
  const [scale, setScale] = useState(1.0);
  const [rotation, setRotation] = useState(0);
  const [perspX, setPerspX] = useState(0); // Horizontal yaw tilt (-35 to 35 deg)
  const [perspY, setPerspY] = useState(0); // Vertical pitch tilt (-25 to 25 deg)
  const [glowColor, setGlowColor] = useState('#4388E8');
  const [glowIntensity, setGlowIntensity] = useState(82);
  const [shadowDepth, setShadowDepth] = useState(72);
  const [duskPreview, setDuskPreview] = useState(false);

  // Positioning on uploaded photo (percentage of stage width & height)
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(28);

  // Preview modes: 'edit' or 'compare' (Before/After slider)
  const [previewMode, setPreviewMode] = useState<'edit' | 'compare'>('edit');
  const [compareSplit, setCompareSplit] = useState(50);

  // Dragging signage / slider state
  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragModeRef = useRef<'none' | 'move-sign' | 'resize-sign' | 'compare-slider'>('none');
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    startPosX: number;
    startPosY: number;
    startScale: number;
  }>({ clientX: 0, clientY: 0, startPosX: 50, startPosY: 28, startScale: 1 });

  // Quotation modal state
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quoteCompositeUrl, setQuoteCompositeUrl] = useState<string | null>(null);
  const [quoteThumbUrl, setQuoteThumbUrl] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [boardDimensionsNote, setBoardDimensionsNote] = useState('');
  const [quoteFormError, setQuoteFormError] = useState<string | null>(null);
  const [quoteSuccessUrl, setQuoteSuccessUrl] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);

  const selectedSignageMeta = useMemo(
    () => SIGNAGE_TYPES.find((t) => t.id === signageType) || SIGNAGE_TYPES[0],
    [signageType]
  );
  const activeFont = useMemo(() => getSelectedFont(fontId), [fontId]);

  const showToast = useCallback((msg: string) => {
    setActionToast(msg);
  }, []);

  useEffect(() => {
    if (!actionToast) return;
    const t = window.setTimeout(() => setActionToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [actionToast]);

  // Select Signage preset while keeping user's Shop Name / Tagline intact
  const handleSelectSignageType = (type: SignageTypeOption) => {
    setSignageType(type.id);
    setBoardColor(type.defaultBoardColor);
    setTextColor(type.defaultTextColor);
    setGlowColor(type.defaultGlowColor);
    setGlowIntensity(type.defaultGlowIntensity);
  };

  // Strict client-side file validation & decoding
  const processUploadedFile = useCallback((file: File | null | undefined) => {
    if (!file) return;
    setUploadError(null);

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const validExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
    const validMime = !file.type || ALLOWED_MIME_TYPES.has(file.type.toLowerCase());

    if (!validExt || !validMime) {
      setUploadError(
        'Unsupported file format. Please upload a valid JPG, PNG, or WEBP photograph of your shop.'
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError(
        `Photo is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum supported size is 12 MB.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setUploadError('Could not read the selected image file. Please try another photo.');
        return;
      }
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth < 120 || probe.naturalHeight < 120) {
          setUploadError('Image resolution is too small. Please upload a clearer shop photo.');
          return;
        }
        setPhoto({
          dataUrl: result,
          fileName: file.name,
          fileSizeKb: Math.round(file.size / 1024),
          naturalWidth: probe.naturalWidth,
          naturalHeight: probe.naturalHeight,
        });
        setPosX(50);
        setPosY(26);
        setPreviewMode('edit');
      };
      probe.onerror = () => {
        setUploadError('This file could not be decoded as a valid image. Please select another JPG, PNG, or WEBP file.');
      };
      probe.src = result;
    };
    reader.onerror = () => {
      setUploadError('Failed to load file from your device.');
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processUploadedFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    processUploadedFile(file);
  };

  // Pointer interaction on Stage (move signage, resize signage, or slide Before/After divider)
  const handlePointerMoveStage = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage || dragModeRef.current === 'none') return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    if (dragModeRef.current === 'compare-slider') {
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setCompareSplit(Math.max(2, Math.min(98, pct)));
      return;
    }

    if (dragModeRef.current === 'move-sign') {
      const dxPct = ((e.clientX - dragStartRef.current.clientX) / rect.width) * 100;
      const dyPct = ((e.clientY - dragStartRef.current.clientY) / rect.height) * 100;
      setPosX(Math.max(8, Math.min(92, dragStartRef.current.startPosX + dxPct)));
      setPosY(Math.max(8, Math.min(92, dragStartRef.current.startPosY + dyPct)));
      return;
    }

    if (dragModeRef.current === 'resize-sign') {
      const dx = e.clientX - dragStartRef.current.clientX;
      const deltaScale = dx / Math.max(140, rect.width * 0.25);
      setScale(Math.max(0.45, Math.min(2.2, +(dragStartRef.current.startScale + deltaScale).toFixed(2))));
    }
  };

  const endStagePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragModeRef.current !== 'none') {
      dragModeRef.current = 'none';
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }
  };

  // Real HTML5 2D Canvas Compositor for Download & Quotation Mockup Attachment
  const renderCompositeImage = useCallback(
    async (maxWidth = 1400): Promise<{ compositeUrl: string; thumbUrl: string } | null> => {
      if (!photo) return null;

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Failed to decode shop image for export'));
        el.src = photo.dataUrl;
      });

      const outRatio = Math.min(1, maxWidth / Math.max(1, img.naturalWidth));
      const canvasW = Math.round(img.naturalWidth * outRatio);
      const canvasH = Math.round(img.naturalHeight * outRatio);

      // 1. Original scaled thumbnail for lightweight quotation attachment
      const thumbCanvas = document.createElement('canvas');
      const thumbRatio = Math.min(1, 560 / Math.max(1, img.naturalWidth));
      thumbCanvas.width = Math.round(img.naturalWidth * thumbRatio);
      thumbCanvas.height = Math.round(img.naturalHeight * thumbRatio);
      const thumbCtx = thumbCanvas.getContext('2d');
      if (thumbCtx) {
        thumbCtx.drawImage(img, 0, 0, thumbCanvas.width, thumbCanvas.height);
      }
      const thumbUrl = thumbCanvas.toDataURL('image/jpeg', 0.82);

      // 2. Full composite canvas
      const canvas = document.createElement('canvas');
      canvas.width = canvasW;
      canvas.height = canvasH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // Draw shop photograph
      ctx.save();
      if (duskPreview) {
        ctx.filter = 'brightness(0.66) contrast(1.08) saturate(0.92)';
      }
      ctx.drawImage(img, 0, 0, canvasW, canvasH);
      ctx.restore();

      if (duskPreview) {
        const duskVignette = ctx.createRadialGradient(
          (posX / 100) * canvasW,
          (posY / 100) * canvasH,
          canvasW * 0.08,
          canvasW * 0.5,
          canvasH * 0.5,
          canvasW * 0.85
        );
        duskVignette.addColorStop(0, 'rgba(67, 136, 232, 0.09)');
        duskVignette.addColorStop(1, 'rgba(16, 29, 56, 0.36)');
        ctx.fillStyle = duskVignette;
        ctx.fillRect(0, 0, canvasW, canvasH);
      }

      // Compute signage metrics matched to preview container
      const baseTitleSize = Math.max(22, canvasW * 0.045) * scale;
      const baseTagSize = Math.max(11, baseTitleSize * 0.32);
      const cleanName = (shopName.trim() || 'YOUR SHOP NAME').toUpperCase();
      const cleanTag = tagline.trim().toUpperCase();

      ctx.font = `800 ${baseTitleSize}px ${activeFont.canvas}`;
      const nameWidth = ctx.measureText(cleanName).width;
      ctx.font = `700 ${baseTagSize}px "JetBrains Mono", monospace`;
      const tagWidth = cleanTag ? ctx.measureText(cleanTag).width : 0;

      const padX = baseTitleSize * 0.72;
      const padY = baseTitleSize * 0.42;
      const boxW = Math.max(nameWidth, tagWidth) + padX * 2;
      const boxH = baseTitleSize + (cleanTag ? baseTagSize * 1.9 : 0) + padY * 2;

      const centerX = (posX / 100) * canvasW;
      const centerY = (posY / 100) * canvasH;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((rotation * Math.PI) / 180);

      // Perspective foreshortening + subtle skew approximation matching CSS 3D rotateX / rotateY
      const foreshortenX = Math.max(0.55, Math.cos((perspX * Math.PI) / 180));
      const foreshortenY = Math.max(0.6, Math.cos((perspY * Math.PI) / 180));
      const skewY = Math.sin((perspX * Math.PI) / 180) * 0.14;
      const skewX = -Math.sin((perspY * Math.PI) / 180) * 0.12;
      ctx.transform(foreshortenX, skewY, skewX, foreshortenY, 0, 0);

      const glowStrength = (glowIntensity / 100) * Math.max(14, baseTitleSize * 0.75);
      const dropStrength = (shadowDepth / 100) * Math.max(10, baseTitleSize * 0.48);

      // Board Backing (for ACP / Backlit / any backed board)
      if (boardColor) {
        ctx.save();
        if (signageType === 'backlit' || signageType === 'led-glow') {
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = glowStrength * (signageType === 'backlit' ? 1.55 : 0.9);
        } else {
          ctx.shadowColor = `rgba(0, 0, 0, ${0.35 + (shadowDepth / 100) * 0.48})`;
          ctx.shadowBlur = dropStrength;
          ctx.shadowOffsetY = dropStrength * 0.35;
        }

        buildRoundedRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, Math.max(8, baseTitleSize * 0.18));

        if (signageType === 'backlit') {
          const backlitGrad = ctx.createRadialGradient(0, 0, boxW * 0.08, 0, 0, boxW * 0.65);
          backlitGrad.addColorStop(0, '#27201A');
          backlitGrad.addColorStop(0.65, boardColor);
          backlitGrad.addColorStop(1, '#09090D');
          ctx.fillStyle = backlitGrad;
        } else {
          ctx.fillStyle = boardColor;
        }
        ctx.fill();
        ctx.restore();

        // Metallic frame border for ACP / LED Box / Backlit
        ctx.save();
        buildRoundedRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, Math.max(8, baseTitleSize * 0.18));
        ctx.lineWidth = Math.max(2, baseTitleSize * 0.045);
        ctx.strokeStyle =
          signageType === 'acp-board'
            ? 'rgba(196, 204, 216, 0.78)'
            : signageType === 'backlit'
            ? glowColor
            : 'rgba(255, 255, 255, 0.24)';
        ctx.stroke();
        ctx.restore();
      }

      // Draw Typography with true 3D extrusion / Stainless metallic gradient / LED Glow
      const titleY = cleanTag ? -baseTagSize * 0.62 : 0;
      const tagY = baseTitleSize * 0.64;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${baseTitleSize}px ${activeFont.canvas}`;

      // 3D Extruded Depth layers for 3D Acrylic or Stainless Steel
      if (signageType === '3d-acrylic' || signageType === 'stainless-steel') {
        const layers = Math.max(3, Math.round(baseTitleSize * 0.09));
        for (let i = layers; i >= 1; i--) {
          ctx.fillStyle = signageType === 'stainless-steel' ? '#334155' : 'rgba(15, 23, 42, 0.88)';
          ctx.fillText(cleanName, i * 0.85, titleY + i * 1.15);
        }
      }

      // Outer LED Glow / Drop Shadow pass
      ctx.save();
      if (glowIntensity > 4) {
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = glowStrength;
      } else {
        ctx.shadowColor = `rgba(0,0,0,${0.4 + (shadowDepth / 100) * 0.5})`;
        ctx.shadowBlur = dropStrength;
        ctx.shadowOffsetY = dropStrength * 0.25;
      }

      if (signageType === 'stainless-steel') {
        const steelGrad = ctx.createLinearGradient(0, titleY - baseTitleSize * 0.5, 0, titleY + baseTitleSize * 0.5);
        steelGrad.addColorStop(0, '#FFFFFF');
        steelGrad.addColorStop(0.45, textColor);
        steelGrad.addColorStop(0.55, '#64748B');
        steelGrad.addColorStop(1, '#F8FAFC');
        ctx.fillStyle = steelGrad;
      } else {
        ctx.fillStyle = textColor;
      }
      ctx.fillText(cleanName, 0, titleY);

      if (cleanTag) {
        ctx.font = `700 ${baseTagSize}px "JetBrains Mono", monospace`;
        ctx.fillStyle = boardColor === '#F8FAFC' ? '#334155' : '#C4CCD8';
        ctx.shadowBlur = glowStrength * 0.45;
        ctx.fillText(cleanTag, 0, tagY);
      }
      ctx.restore();

      ctx.restore(); // end signage transform

      // Illustrative watermark strip at bottom edge
      const stripH = Math.max(26, canvasH * 0.042);
      ctx.fillStyle = 'rgba(16, 29, 56, 0.85)';
      ctx.fillRect(0, canvasH - stripH, canvasW, stripH);
      ctx.fillStyle = '#C4CCD8';
      ctx.font = `700 ${Math.max(11, stripH * 0.42)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `PRINT X PRESS · ${selectedSignageMeta.label.toUpperCase()} · ILLUSTRATIVE PREVIEW ONLY`,
        Math.max(14, canvasW * 0.02),
        canvasH - stripH / 2
      );

      return {
        compositeUrl: canvas.toDataURL('image/png'),
        thumbUrl,
      };
    },
    [
      photo,
      duskPreview,
      posX,
      posY,
      scale,
      shopName,
      tagline,
      activeFont,
      rotation,
      perspX,
      perspY,
      glowIntensity,
      shadowDepth,
      boardColor,
      signageType,
      glowColor,
      textColor,
      selectedSignageMeta.label,
    ]
  );

  // Action 1: Download Preview
  const handleDownloadPreview = async () => {
    if (!photo) return;
    const rendered = await renderCompositeImage(1500);
    if (!rendered) return;
    const a = document.createElement('a');
    a.href = rendered.compositeUrl;
    const slug = (shopName.trim() || 'shop').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.download = `printxpress-${slug}-${signageType}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Downloaded shop signage preview PNG!');
  };

  // Build readable spec summary for WhatsApp / Quotation
  const buildSpecSummary = () => {
    return [
      `Signage Type: ${selectedSignageMeta.label}`,
      `Shop Name: ${shopName.trim() || 'Not entered'}`,
      `Tagline: ${tagline.trim() || 'None'}`,
      `Font: ${activeFont.label}`,
      `Text Color: ${textColor}`,
      `Board Backing: ${boardColor ? boardColor : 'Direct Wall Mount (No Board)'}`,
      `LED Glow: ${glowIntensity}% (${glowColor})`,
      `Preview Scale/Angle: ${Math.round(scale * 100)}%, Rot ${rotation}°`,
    ].join('\n');
  };

  // Action 2: Open Quotation Drawer + populate QuoteSection draft
  const handleOpenQuotation = async () => {
    if (!photo) return;
    const rendered = await renderCompositeImage(1100);
    if (!rendered) return;

    setQuoteCompositeUrl(rendered.compositeUrl);
    setQuoteThumbUrl(rendered.thumbUrl);
    setQuoteSuccessUrl(null);
    setQuoteFormError(null);

    // Sync into main QuoteSection too
    setQuoteDraft({
      service: selectedSignageMeta.label,
      size: boardDimensionsNote.trim() || 'Custom Shop Fascia',
      quantity: '1',
      requirement: `Shop Photo Studio Customization:\n${buildSpecSummary()}`,
      shopPhotoName: photo.fileName,
      shopPhotoDataUrl: rendered.thumbUrl,
      shopPhotoPreviewUrl: rendered.compositeUrl,
      nonce: Date.now(),
    });

    setIsQuoteModalOpen(true);
  };

  // Submit Quick Quotation directly from modal
  const handleSubmitQuickQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerMobile.trim()) {
      setQuoteFormError('Please enter your Name and Mobile Number to submit the quotation enquiry.');
      return;
    }
    setQuoteFormError(null);

    const specText = buildSpecSummary();
    addOrder({
      orderId: `XP-${Math.floor(1000 + Math.random() * 9000)}`,
      product: `${selectedSignageMeta.label} (${shopName.trim() || 'Shop Board'})`,
      size: boardDimensionsNote.trim() || 'On-Site Measurement Needed',
      quantity: '1 Board',
      material: selectedSignageMeta.label,
      finishing: boardColor ? `Board ${boardColor}` : 'Direct Wall Mount',
      amount: 0,
      status: 'Order Received',
      customerName: customerName.trim(),
      mobile: customerMobile.trim(),
      paymentStatus: 'Pending',
    });

    // Update QuoteDraft with user note as well
    setQuoteDraft({
      service: selectedSignageMeta.label,
      size: boardDimensionsNote.trim() || 'On-Site Measurement',
      quantity: '1',
      requirement: `${specText}\nDimensions Note: ${boardDimensionsNote.trim() || 'Site visit needed'}`,
      shopPhotoName: photo?.fileName,
      shopPhotoDataUrl: quoteThumbUrl || undefined,
      shopPhotoPreviewUrl: quoteCompositeUrl || undefined,
      nonce: Date.now(),
    });

    const msg =
      `*FREE QUOTATION REQUEST — YOUR SHOP, YOUR DESIGN*\n\n` +
      `*Customer:* ${customerName.trim()}\n` +
      `*Mobile:* ${customerMobile.trim()}\n` +
      `*Uploaded Shop Photo:* ${photo?.fileName || 'Shop Photo'} (${photo?.fileSizeKb || 0} KB)\n` +
      `*Approx Size / Location:* ${boardDimensionsNote.trim() || 'Request Patna measurement'}\n\n` +
      `*Customization Details:*\n${specText}\n\n` +
      `_(I am attaching my downloaded composite preview PNG in this chat)_`;

    const waUrl = `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`;
    setQuoteSuccessUrl(waUrl);
    window.open(waUrl, '_blank');
  };

  // Action 3: Direct Share on WhatsApp
  const handleShareWhatsApp = async () => {
    const specText = buildSpecSummary();
    const msg =
      `*PRINT X PRESS — Shop Signage Mockup*\n\n` +
      `${specText}\n` +
      (photo ? `\n*Shop Photo File:* ${photo.fileName}\n` : '') +
      `\nPlease share an estimated price for this setup in Patna.`;
    const waUrl = `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank');
    showToast('WhatsApp opened! Download PNG to attach your visual directly in chat.');
  };

  // Action 4: Start Again
  const handleStartAgain = (clearPhotoToo = false) => {
    const def = SIGNAGE_TYPES[0];
    setSignageType(def.id);
    setShopName('SHARMA ELECTRONICS');
    setTagline('PATNA · SALES & SERVICE');
    setTextColor(def.defaultTextColor);
    setBoardColor(def.defaultBoardColor);
    setGlowColor(def.defaultGlowColor);
    setGlowIntensity(def.defaultGlowIntensity);
    setFontId('bricolage');
    setScale(1.0);
    setRotation(0);
    setPerspX(0);
    setPerspY(0);
    setShadowDepth(72);
    setDuskPreview(false);
    setPosX(50);
    setPosY(26);
    setPreviewMode('edit');
    setCompareSplit(50);
    if (clearPhotoToo) {
      setPhoto(null);
      setUploadError(null);
    }
    showToast(clearPhotoToo ? 'Cleared photo & reset studio.' : 'Reset signage customization.');
  };

  // Build dynamic CSS styles matching the canvas compositor
  const renderSignageOverlayElement = (interactive: boolean) => {
    const cleanName = (shopName.trim() || 'YOUR SHOP NAME').toUpperCase();
    const cleanTag = tagline.trim().toUpperCase();

    const glowPx = Math.round((glowIntensity / 100) * 32);
    const shadowPx = Math.round((shadowDepth / 100) * 20);

    const textShadowParts: string[] = [];
    if (signageType === '3d-acrylic' || signageType === 'stainless-steel') {
      const depthCol = signageType === 'stainless-steel' ? '#334155' : 'rgba(15,23,42,0.92)';
      textShadowParts.push(
        `1px 1px 0 ${depthCol}`,
        `2px 2px 0 ${depthCol}`,
        `3px 3px 0 ${depthCol}`
      );
    }
    if (glowIntensity > 4) {
      textShadowParts.push(`0 0 ${Math.max(6, Math.round(glowPx * 0.45))}px ${glowColor}`);
      textShadowParts.push(`0 0 ${glowPx}px ${glowColor}`);
    }
    if (shadowDepth > 5) {
      textShadowParts.push(`0 ${Math.round(shadowPx * 0.4)}px ${shadowPx}px rgba(0,0,0,0.85)`);
    }

    const boxGlowShadow =
      signageType === 'backlit'
        ? `0 0 ${Math.max(18, glowPx * 1.4)}px ${glowColor}, 0 12px 32px rgba(0,0,0,0.75)`
        : signageType === 'led-glow' && boardColor
        ? `0 0 ${Math.max(12, glowPx)}px ${glowColor}88, 0 ${shadowPx}px ${shadowPx * 1.4}px rgba(0,0,0,0.72)`
        : boardColor
        ? `0 ${shadowPx}px ${shadowPx * 1.4}px rgba(0,0,0,0.75)`
        : 'none';

    const wrapperStyle: React.CSSProperties = {
      left: `${posX}%`,
      top: `${posY}%`,
      transform: `translate(-50%, -50%) perspective(850px) rotateX(${perspY}deg) rotateY(${perspX}deg) rotateZ(${rotation}deg) scale(${scale})`,
      transformOrigin: 'center center',
    };

    const boardStyle: React.CSSProperties = boardColor
      ? {
          background:
            signageType === 'backlit'
              ? `radial-gradient(circle at 50% 45%, #27201A 0%, ${boardColor} 70%, #09090D 100%)`
              : boardColor,
          border:
            signageType === 'acp-board'
              ? '2px solid rgba(196,204,216,0.78)'
              : signageType === 'backlit'
              ? `2px solid ${glowColor}`
              : '1.5px solid rgba(255,255,255,0.22)',
          boxShadow: boxGlowShadow,
        }
      : {};

    const textStyle: React.CSSProperties = {
      fontFamily: activeFont.css,
      color: signageType === 'stainless-steel' ? undefined : textColor,
      textShadow: textShadowParts.join(', '),
      ...(signageType === 'stainless-steel'
        ? {
            backgroundImage: `linear-gradient(180deg, #FFFFFF 0%, ${textColor} 45%, #64748B 60%, #F8FAFC 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: glowIntensity > 10 ? `drop-shadow(0 0 ${Math.round(glowPx * 0.5)}px ${glowColor})` : undefined,
          }
        : {}),
    };

    return (
      <div
        style={wrapperStyle}
        onPointerDown={
          interactive
            ? (e) => {
                e.stopPropagation();
                stageRef.current?.setPointerCapture(e.pointerId);
                dragModeRef.current = 'move-sign';
                dragStartRef.current = {
                  clientX: e.clientX,
                  clientY: e.clientY,
                  startPosX: posX,
                  startPosY: posY,
                  startScale: scale,
                };
              }
            : undefined
        }
        className={`absolute select-none ${
          interactive
            ? 'cursor-grab active:cursor-grabbing touch-none group/sign ring-1 ring-dashed ring-[#C4CCD8]/60 hover:ring-[#4388E8] rounded-xl'
            : 'pointer-events-none'
        }`}
      >
        <div
          style={boardStyle}
          className={`px-5 py-2.5 sm:px-7 sm:py-3.5 rounded-xl text-center transition-shadow ${
            boardColor ? 'backdrop-blur-[2px]' : ''
          }`}
        >
          <div
            style={textStyle}
            className="text-lg sm:text-2xl md:text-3xl font-extrabold tracking-wide whitespace-nowrap leading-tight"
          >
            {cleanName}
          </div>
          {cleanTag && (
            <div
              style={{
                color: boardColor === '#F8FAFC' ? '#334155' : '#C4CCD8',
                textShadow: glowIntensity > 15 ? `0 0 ${Math.round(glowPx * 0.35)}px ${glowColor}` : '0 2px 4px rgba(0,0,0,0.8)',
              }}
              className="font-mono text-[9px] sm:text-[11px] font-bold tracking-[0.18em] whitespace-nowrap mt-0.5"
            >
              {cleanTag}
            </div>
          )}
        </div>

        {/* Interactive Corner Resize Handle */}
        {interactive && (
          <button
            type="button"
            title="Drag right/left to resize signage"
            aria-label="Drag to resize signage"
            onPointerDown={(e) => {
              e.stopPropagation();
              stageRef.current?.setPointerCapture(e.pointerId);
              dragModeRef.current = 'resize-sign';
              dragStartRef.current = {
                clientX: e.clientX,
                clientY: e.clientY,
                startPosX: posX,
                startPosY: posY,
                startScale: scale,
              };
            }}
            className="absolute -bottom-2.5 -right-2.5 w-6 h-6 rounded-full bg-[#4388E8] text-white shadow-lg border-2 border-white flex items-center justify-center cursor-ew-resize touch-none opacity-90 sm:opacity-75 group-hover/sign:opacity-100"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
        )}
      </div>
    );
  };

  return (
    <section
      id="portfolio"
      className="py-16 sm:py-24 bg-[#101D38] text-white border-b border-[#C4CCD8]/15 relative overflow-hidden"
    >
      {/* Subtle Architectural Lighting & Parallax Watermark */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 18% 18%, rgba(67, 136, 232, 0.14) 0%, transparent 48%), radial-gradient(circle at 82% 80%, rgba(196, 204, 216, 0.08) 0%, transparent 50%)',
        }}
        aria-hidden="true"
      />
      <SwissParallaxWatermark text="STUDIO" speed={0.14} align="left" className="opacity-20 invert" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative z-10 space-y-8 sm:space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#C4CCD8]/15 pb-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[#C4CCD8] text-xs font-mono font-bold uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>{lang === 'en' ? 'Interactive Customer Mockup Studio' : 'इंटरैक्टिव शॉप ब्रांडिंग स्टूडियो'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              YOUR SHOP,{' '}
              <span className="bg-gradient-to-r from-[#FFFFFF] via-[#C4CCD8] to-[#4388E8] bg-clip-text text-transparent">
                YOUR DESIGN
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#C4CCD8] leading-relaxed">
              {lang === 'en'
                ? 'Upload your shop photo and see how your business will look with premium PRINT X PRESS branding.'
                : 'अपनी दुकान की फोटो अपलोड करें और PRINT X PRESS प्रीमियम साइनेज का लाइव प्रिव्यू देखें।'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#152445] border border-[#C4CCD8]/20 text-[11px] text-[#C4CCD8] self-start md:self-auto shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#4388E8] shrink-0" />
            <span>Private browser editor · JPG, PNG, WEBP up to 12 MB</span>
          </div>
        </div>

        {/* Toast Feedback */}
        {actionToast && (
          <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-40 px-4 py-2.5 rounded-xl bg-[#152445] border border-[#4388E8]/50 text-xs font-semibold text-white shadow-[0_12px_36px_rgba(16,29,56,0.65)] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionToast}</span>
          </div>
        )}

        {/* Validation Error Alert */}
        {uploadError && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/40 text-rose-200 text-xs sm:text-sm flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
            <button
              type="button"
              onClick={() => setUploadError(null)}
              className="text-rose-200/70 hover:text-white cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Photo Stage + Toolbar + Customer Actions (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Hidden Shared File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileInput}
              className="hidden"
            />

            {!photo ? (
              /* Upload Dropzone when no shop photo uploaded yet */
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFile(true);
                }}
                onDragLeave={() => setIsDraggingFile(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative rounded-3xl border-2 border-dashed p-8 sm:p-14 text-center transition-all cursor-pointer min-h-[360px] sm:min-h-[460px] flex flex-col items-center justify-center gap-5 ${
                  isDraggingFile
                    ? 'border-[#4388E8] bg-[#4388E8]/15 shadow-[0_0_40px_rgba(67,136,232,0.28)]'
                    : 'border-[#C4CCD8]/30 bg-[#152445]/60 hover:border-[#4388E8]/70 hover:bg-[#152445]'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4388E8] to-[#243C63] text-white flex items-center justify-center shadow-[0_12px_32px_rgba(67,136,232,0.35)]">
                  <Upload className="w-7 h-7" />
                </div>

                <div className="space-y-2 max-w-md">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                    {lang === 'en' ? 'Upload Your Shop Photo' : 'अपनी दुकान की फोटो अपलोड करें'}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#C4CCD8] leading-relaxed">
                    {lang === 'en'
                      ? 'Drag & drop a front photo of your shop or click to browse from your phone or computer. Supported: JPG, PNG, WEBP (Max 12 MB).'
                      : 'अपनी दुकान के फ्रंट की फोटो चुनें (JPG, PNG, WEBP, अधिकतम 12 MB)।'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <span className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] text-white text-xs font-extrabold uppercase tracking-wider shadow-lg">
                    Select Shop Photo
                  </span>
                </div>

                <div className="text-[11px] text-[#C4CCD8]/70 font-mono">
                  Your photo stays strictly inside your browser — zero external AI uploads.
                </div>
              </div>
            ) : (
              /* Active Uploaded Photo Editor & Before/After Stage */
              <div className="space-y-3.5">
                {/* Top Preview Toolbar */}
                <div className="bg-[#152445] border border-[#C4CCD8]/15 rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2">
                  {/* Mode Switch: Interactive Edit vs Before/After Slider */}
                  <div className="inline-flex items-center p-1 rounded-xl bg-[#101D38] border border-[#C4CCD8]/20">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('edit')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        previewMode === 'edit'
                          ? 'bg-[#4388E8] text-white'
                          : 'text-[#C4CCD8] hover:text-white'
                      }`}
                    >
                      <Move className="w-3.5 h-3.5" />
                      <span>Edit Signage</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('compare')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        previewMode === 'compare'
                          ? 'bg-[#4388E8] text-white'
                          : 'text-[#C4CCD8] hover:text-white'
                      }`}
                    >
                      <Columns2 className="w-3.5 h-3.5" />
                      <span>Before / After</span>
                    </button>
                  </div>

                  {/* Quick Lighting + Photo Management */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDuskPreview((v) => !v)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                        duskPreview
                          ? 'bg-[#4388E8]/25 border-[#4388E8]/60 text-white'
                          : 'bg-[#101D38] border-[#C4CCD8]/20 text-[#C4CCD8] hover:text-white'
                      }`}
                      title="Toggle evening storefront lighting to preview LED glow"
                    >
                      {duskPreview ? <Moon className="w-3.5 h-3.5 text-[#C4CCD8]" /> : <Sun className="w-3.5 h-3.5 text-[#4388E8]" />}
                      <span className="hidden sm:inline">{duskPreview ? 'Evening Mode' : 'Daylight'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPosX(50);
                        setPosY(26);
                        setRotation(0);
                        setPerspX(0);
                        setPerspY(0);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-xs font-medium text-[#C4CCD8] hover:text-white flex items-center gap-1 cursor-pointer"
                      title="Center signage on storefront"
                    >
                      <Crosshair className="w-3.5 h-3.5 text-[#4388E8]" />
                      <span className="hidden sm:inline">Center</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-xl bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#4388E8]" />
                      <span>Change Photo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPhoto(null)}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/25 text-xs font-semibold text-rose-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Remove Photo</span>
                    </button>
                  </div>
                </div>

                {/* Live Compositing Preview Canvas */}
                <div className="bg-[#0B1426] border border-[#C4CCD8]/20 rounded-3xl p-2 sm:p-3 shadow-[0_24px_60px_rgba(16,29,56,0.65)]">
                  <div
                    ref={stageRef}
                    onPointerMove={handlePointerMoveStage}
                    onPointerUp={endStagePointer}
                    onPointerCancel={endStagePointer}
                    style={{
                      aspectRatio: `${photo.naturalWidth} / ${photo.naturalHeight}`,
                    }}
                    className="relative w-full max-h-[540px] mx-auto overflow-hidden rounded-2xl bg-[#070E1E] select-none"
                  >
                    {previewMode === 'edit' ? (
                      <>
                        {/* Uploaded Shop Photo */}
                        <img
                          src={photo.dataUrl}
                          alt="Uploaded customer storefront"
                          draggable={false}
                          className={`w-full h-full object-cover transition-[filter] duration-300 ${
                            duskPreview ? 'brightness-[0.66] contrast-[1.08] saturate-[0.92]' : ''
                          }`}
                        />
                        {duskPreview && (
                          <div
                            className="absolute inset-0 pointer-events-none"
                            style={{
                              background: `radial-gradient(circle at ${posX}% ${posY}%, rgba(67,136,232,0.14) 0%, rgba(16,29,56,0.36) 75%)`,
                            }}
                          />
                        )}
                        {/* Draggable & Resizable Live Signage Overlay */}
                        {renderSignageOverlayElement(true)}
                      </>
                    ) : (
                      /* Before / After Comparison Slider Mode */
                      <div
                        className="relative w-full h-full touch-none cursor-ew-resize"
                        onPointerDown={(e) => {
                          e.currentTarget.setPointerCapture(e.pointerId);
                          dragModeRef.current = 'compare-slider';
                          const rect = stageRef.current?.getBoundingClientRect();
                          if (rect && rect.width > 0) {
                            const pct = ((e.clientX - rect.left) / rect.width) * 100;
                            setCompareSplit(Math.max(2, Math.min(98, pct)));
                          }
                        }}
                      >
                        {/* Customized "After" Base Layer */}
                        <div className="absolute inset-0">
                          <img
                            src={photo.dataUrl}
                            alt="After custom branding"
                            draggable={false}
                            className={`w-full h-full object-cover ${
                              duskPreview ? 'brightness-[0.66] contrast-[1.08] saturate-[0.92]' : ''
                            }`}
                          />
                          {renderSignageOverlayElement(false)}
                        </div>

                        {/* Original "Before" Layer clipped to slider split */}
                        <div
                          className="absolute inset-0 overflow-hidden"
                          style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
                        >
                          <img
                            src={photo.dataUrl}
                            alt="Original shop photo"
                            draggable={false}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Before / After Badges */}
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#101D38]/85 border border-[#C4CCD8]/25 text-[10px] font-mono font-bold uppercase tracking-wider text-white pointer-events-none">
                          Before (Original)
                        </span>
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#4388E8] text-white text-[10px] font-mono font-bold uppercase tracking-wider pointer-events-none shadow">
                          After (Custom Signage)
                        </span>

                        {/* Vertical Draggable Divider */}
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#C4CCD8] via-[#4388E8] to-[#C4CCD8] pointer-events-none"
                          style={{ left: `${compareSplit}%` }}
                        >
                          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#101D38] border-2 border-[#C4CCD8] text-[#C4CCD8] flex items-center justify-center shadow-xl text-xs font-bold">
                            ↔
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Helper Hint + Illustrative Disclaimer */}
                  <div className="mt-2.5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#C4CCD8]/80">
                    <span>
                      {previewMode === 'edit'
                        ? 'Tip: Drag signage directly onto your shop fascia. Pull the blue corner handle to resize.'
                        : 'Tip: Drag the vertical handle left or right to compare your original shop vs customized signage.'}
                    </span>
                    <span className="font-mono text-[#C4CCD8]/60 shrink-0">
                      {photo.fileName} ({photo.fileSizeKb} KB)
                    </span>
                  </div>
                </div>

                {/* Mandatory Illustrative Disclaimer */}
                <div className="px-4 py-3 rounded-xl bg-[#243C63]/35 border border-[#C4CCD8]/25 text-[11px] sm:text-xs text-[#C4CCD8] flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-[#4388E8] shrink-0 mt-0.5" />
                  <span>
                    <strong>Illustrative Preview Only:</strong> Visual mockup for concept alignment — not an exact scale measurement or final production blueprint. Final board dimensions and wiring are confirmed after site check.
                  </span>
                </div>

                {/* 4 Required Customer Action Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadPreview}
                    className="px-3.5 py-3 rounded-xl bg-[#152445] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#4388E8] shrink-0" />
                    <span>Download Preview</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenQuotation}
                    className="px-3.5 py-3 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] hover:brightness-110 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(67,136,232,0.3)] transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>Get Free Quotation</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="px-3.5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Share on WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartAgain(false)}
                    className="px-3.5 py-3 rounded-xl bg-[#152445] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-xs font-semibold text-[#C4CCD8] hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>Start Again</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Signage Customization Control Panel (5 cols) */}
          <div className="lg:col-span-5 bg-[#152445] border border-[#C4CCD8]/15 rounded-3xl p-5 sm:p-6 space-y-5 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-[#C4CCD8]/15 pb-3.5">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#4388E8]" />
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
                  Customize Your Signage
                </h3>
              </div>
              {photo && (
                <button
                  type="button"
                  onClick={() => handleStartAgain(true)}
                  className="text-[11px] font-mono text-[#C4CCD8]/70 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* 1. Signage Type Selector */}
            <div className="space-y-2">
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#4388E8]">
                1. Signage Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SIGNAGE_TYPES.map((item) => {
                  const active = signageType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSignageType(item)}
                      className={`px-3 py-2.5 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#4388E8]/22 border-[#4388E8] text-white shadow-[0_0_20px_rgba(67,136,232,0.22)]'
                          : 'bg-[#101D38]/70 border-[#C4CCD8]/15 text-[#C4CCD8] hover:bg-[#243C63] hover:text-white'
                      }`}
                    >
                      <span className="text-xs font-bold truncate">
                        {lang === 'en' ? item.label : item.labelHi}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          active ? 'bg-[#4388E8] text-white font-bold' : 'bg-white/10 text-[#C4CCD8]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Shop Name & Tagline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#C4CCD8]">
                  Shop Name
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Enter Shop Name"
                  className="w-full bg-[#101D38] border border-[#C4CCD8]/25 focus:border-[#4388E8] rounded-xl px-3.5 py-2.5 text-sm font-bold text-white placeholder:text-[#C4CCD8]/45 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#C4CCD8]">
                  Tagline (Optional)
                </label>
                <input
                  type="text"
                  maxLength={42}
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. PATNA · SINCE 2018"
                  className="w-full bg-[#101D38] border border-[#C4CCD8]/25 focus:border-[#4388E8] rounded-xl px-3.5 py-2.5 text-xs font-mono text-white placeholder:text-[#C4CCD8]/45 focus:outline-none"
                />
              </div>
            </div>

            {/* 3. Font & Colors */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#C4CCD8]">
                  Typography Font
                </label>
                <select
                  value={fontId}
                  onChange={(e) => setFontId(e.target.value)}
                  className="w-full bg-[#101D38] border border-[#C4CCD8]/25 focus:border-[#4388E8] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Text Color */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#C4CCD8]">
                      Letter Color
                    </span>
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                      aria-label="Custom letter color"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TEXT_SWATCHES.map((s) => (
                      <button
                        key={s.hex}
                        type="button"
                        title={s.label}
                        onClick={() => setTextColor(s.hex)}
                        style={{ backgroundColor: s.hex }}
                        className={`w-6 h-6 rounded-lg border transition-transform cursor-pointer ${
                          textColor.toLowerCase() === s.hex.toLowerCase()
                            ? 'border-[#4388E8] scale-110 ring-2 ring-[#4388E8]/60'
                            : 'border-[#C4CCD8]/35 hover:scale-105'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Board / Background Color */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#C4CCD8]">
                      Board Backing
                    </span>
                    {boardColor && (
                      <input
                        type="color"
                        value={boardColor}
                        onChange={(e) => setBoardColor(e.target.value)}
                        className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                        aria-label="Custom board backing color"
                      />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {BOARD_SWATCHES.map((b) => {
                      const active = boardColor === b.value;
                      return (
                        <button
                          key={b.label}
                          type="button"
                          title={b.label}
                          onClick={() => setBoardColor(b.value)}
                          style={{
                            background:
                              b.value === null
                                ? 'linear-gradient(135deg, #1f2937 45%, #ef4444 50%, #1f2937 55%)'
                                : b.value,
                          }}
                          className={`w-6 h-6 rounded-lg border transition-transform cursor-pointer ${
                            active
                              ? 'border-[#4388E8] scale-110 ring-2 ring-[#4388E8]/60'
                              : 'border-[#C4CCD8]/35 hover:scale-105'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Size, Rotation & Perspective Controls */}
            <div className="space-y-3 border-t border-[#C4CCD8]/15 pt-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-[#C4CCD8]">
                    <span>Size</span>
                    <span className="text-[#4388E8] tabular-nums">{Math.round(scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.45}
                    max={2.2}
                    step={0.05}
                    value={scale}
                    onChange={(e) => setScale(parseFloat(e.target.value))}
                    className="w-full accent-[#4388E8] cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-[#C4CCD8]">
                    <span>Rotate</span>
                    <span className="text-[#4388E8] tabular-nums">{rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={-45}
                    max={45}
                    step={1}
                    value={rotation}
                    onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                    className="w-full accent-[#4388E8] cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-[#C4CCD8]">
                    <span>Angle Tilt H</span>
                    <span className="text-white/75 tabular-nums">{perspX}°</span>
                  </div>
                  <input
                    type="range"
                    min={-35}
                    max={35}
                    step={1}
                    value={perspX}
                    onChange={(e) => setPerspX(parseInt(e.target.value, 10))}
                    className="w-full accent-[#C4CCD8] cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-[#C4CCD8]">
                    <span>Angle Tilt V</span>
                    <span className="text-white/75 tabular-nums">{perspY}°</span>
                  </div>
                  <input
                    type="range"
                    min={-25}
                    max={25}
                    step={1}
                    value={perspY}
                    onChange={(e) => setPerspY(parseInt(e.target.value, 10))}
                    className="w-full accent-[#C4CCD8] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* 5. Glow & Lighting Effects */}
            <div className="space-y-3 border-t border-[#C4CCD8]/15 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#C4CCD8]">
                  LED Glow Color
                </span>
                <div className="flex items-center gap-1.5">
                  {GLOW_SWATCHES.map((g) => (
                    <button
                      key={g.hex}
                      type="button"
                      title={g.label}
                      onClick={() => setGlowColor(g.hex)}
                      style={{ backgroundColor: g.hex }}
                      className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                        glowColor.toLowerCase() === g.hex.toLowerCase()
                          ? 'border-white scale-115 ring-2 ring-[#4388E8]/70'
                          : 'border-[#C4CCD8]/35 hover:scale-105'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-[#C4CCD8]">
                    <span>Glow Power</span>
                    <span className="text-[#4388E8] tabular-nums">{glowIntensity}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={2}
                    value={glowIntensity}
                    onChange={(e) => setGlowIntensity(parseInt(e.target.value, 10))}
                    className="w-full accent-[#4388E8] cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-[#C4CCD8]">
                    <span>Shadow Depth</span>
                    <span className="text-white/75 tabular-nums">{shadowDepth}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={2}
                    value={shadowDepth}
                    onChange={(e) => setShadowDepth(parseInt(e.target.value, 10))}
                    className="w-full accent-[#C4CCD8] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Quotation Enquiry Modal (includes uploaded photo composite + contact info) */}
      {isQuoteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101D38]/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsQuoteModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#101D38] border border-[#C4CCD8]/25 rounded-3xl p-5 sm:p-7 text-white shadow-[0_30px_80px_rgba(16,29,56,0.85)] space-y-5 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#C4CCD8]/15 pb-4">
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#4388E8]">
                  Free Factory Quotation · Patna
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-white mt-0.5">
                  Send Your Customized Shop Mockup
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsQuoteModalOpen(false)}
                className="p-2 rounded-xl bg-[#152445] hover:bg-[#243C63] text-[#C4CCD8] hover:text-white cursor-pointer"
                aria-label="Close quotation modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Uploaded + Customized Preview Thumbnail Pair */}
            {quoteCompositeUrl && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#152445] border border-[#C4CCD8]/20 rounded-2xl p-3 items-center">
                <img
                  src={quoteCompositeUrl}
                  alt="Customized signage shop preview"
                  className="sm:col-span-2 w-full h-36 object-cover rounded-xl border border-[#C4CCD8]/20 bg-[#0B1426]"
                />
                <div className="space-y-1.5 text-xs">
                  <div className="font-bold text-[#4388E8]">{selectedSignageMeta.label}</div>
                  <div className="text-white font-semibold truncate">{shopName}</div>
                  <div className="text-[11px] text-[#C4CCD8]/80">
                    Photo: {photo?.fileName}
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPreview}
                    className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-[11px] font-semibold text-white cursor-pointer"
                  >
                    <Download className="w-3 h-3 text-[#4388E8]" />
                    <span>Save PNG</span>
                  </button>
                </div>
              </div>
            )}

            {quoteSuccessUrl ? (
              <div className="py-5 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-extrabold text-white">Quotation Summary Prepared!</h4>
                  <p className="text-xs text-[#C4CCD8]">
                    Your shop photo specs and customization details are ready. Download the PNG mockup and drop it right inside WhatsApp!
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={quoteSuccessUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Open WhatsApp Chat</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleDownloadPreview}
                    className="px-4 py-2.5 rounded-xl bg-[#152445] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#4388E8]" />
                    <span>Download Mockup PNG</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitQuickQuote} className="space-y-4">
                {quoteFormError && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{quoteFormError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-mono uppercase text-[#C4CCD8]">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Rajesh Kumar"
                      className="w-full bg-[#152445] border border-[#C4CCD8]/25 focus:border-[#4388E8] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-[#C4CCD8]/45 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-mono uppercase text-[#C4CCD8]">
                      Mobile / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerMobile}
                      onChange={(e) => setCustomerMobile(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full bg-[#152445] border border-[#C4CCD8]/25 focus:border-[#4388E8] rounded-xl px-3.5 py-2.5 text-sm font-mono text-white placeholder:text-[#C4CCD8]/45 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-mono uppercase text-[#C4CCD8]">
                    Approx Fascia Size / Patna Locality (Optional)
                  </label>
                  <input
                    type="text"
                    value={boardDimensionsNote}
                    onChange={(e) => setBoardDimensionsNote(e.target.value)}
                    placeholder="e.g. 12x3 ft at Kankarbagh Main Road"
                    className="w-full bg-[#152445] border border-[#C4CCD8]/25 focus:border-[#4388E8] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-[#C4CCD8]/45 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsQuoteModalOpen(false);
                      document.getElementById('quote-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#152445] hover:bg-[#243C63] border border-[#C4CCD8]/20 text-xs font-semibold text-[#C4CCD8] hover:text-white cursor-pointer"
                  >
                    Open in Full Quote Form
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] hover:brightness-110 text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer shadow-lg"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Quotation on WhatsApp</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
