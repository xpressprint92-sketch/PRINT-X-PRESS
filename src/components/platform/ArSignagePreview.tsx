import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Box,
  Download,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  Move,
  Moon,
  Sun,
  XCircle,
} from 'lucide-react';
import { BUSINESS_INFO } from '../../data/printingData';

export const ArSignagePreview: React.FC<{ lang: 'en' | 'hi' }> = ({ lang }) => {
  const [webXrSupported, setWebXrSupported] = useState<boolean | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [mode, setMode] = useState<'idle' | 'camera-ar' | '3d-fallback'>('3d-fallback');

  const [signText, setSignText] = useState('PATNA SUPER MART');
  const [signSubtitle, setSignSubtitle] = useState('GROCERY · ELECTRONICS · EST. 2018');
  const [accentHex, setAccentHex] = useState('#4388E8');
  const [nightGlow, setNightGlow] = useState(true);

  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(34);
  const [scalePct, setScalePct] = useState(64);
  const [yawDeg, setYawDeg] = useState(-8);
  const [pitchDeg, setPitchDeg] = useState(4);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null);

  // Real capability detection for WebXR + MediaDevices
  useEffect(() => {
    let active = true;
    const probeCapabilities = async () => {
      try {
        const navXr = (navigator as any).xr;
        if (navXr && typeof navXr.isSessionSupported === 'function') {
          const supported = await navXr.isSessionSupported('immersive-ar');
          if (active) setWebXrSupported(Boolean(supported));
        } else if (active) {
          setWebXrSupported(false);
        }
      } catch {
        if (active) setWebXrSupported(false);
      }
    };
    probeCapabilities();
    return () => {
      active = false;
    };
  }, []);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const handleStartCameraAr = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        lang === 'en'
          ? 'Camera AR API is unsupported in this browser environment. Using clearly labelled 3D Preview Fallback.'
          : 'इस ब्राउज़र में कैमरा AR उपलब्ध नहीं है। 3D प्रिव्यू फ़ॉलबैक सक्रिय है।'
      );
      setMode('3d-fallback');
      return;
    }

    try {
      stopCameraStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setMode('camera-ar');
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
      }, 60);
    } catch (err: any) {
      const msg =
        err?.name === 'NotAllowedError'
          ? lang === 'en'
            ? 'Camera permission was denied. Showing interactive 3D Preview Fallback instead.'
            : 'कैमरा अनुमति अस्वीकार की गई। वैकल्पिक 3D प्रिव्यू दिखाया जा रहा है।'
          : lang === 'en'
          ? 'No rear camera detected on this device. Showing clearly labelled 3D Preview Fallback.'
          : 'इस डिवाइस पर कैमरा उपलब्ध नहीं है। वैकल्पिक 3D प्रिव्यू सक्रिय है।';
      setCameraError(msg);
      setMode('3d-fallback');
      setCameraActive(false);
    }
  };

  const handleCaptureSnapshot = () => {
    const outCanvas = document.createElement('canvas');
    outCanvas.width = 1280;
    outCanvas.height = 720;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    if (mode === 'camera-ar' && videoRef.current && videoRef.current.readyState >= 2) {
      ctx.drawImage(videoRef.current, 0, 0, outCanvas.width, outCanvas.height);
    } else {
      // Render fallback storefront architectural scene
      const grad = ctx.createLinearGradient(0, 0, 0, 720);
      grad.addColorStop(0, '#101D38');
      grad.addColorStop(0.65, '#243C63');
      grad.addColorStop(1, '#0D1830');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1280, 720);
    }

    // Draw positioned virtual signage onto snapshot
    const boardW = (scalePct / 100) * outCanvas.width;
    const boardH = Math.max(110, boardW * 0.25);
    const cx = (posX / 100) * outCanvas.width;
    const cy = (posY / 100) * outCanvas.height;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#101D38';
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 5;
    ctx.fillRect(-boardW / 2, -boardH / 2, boardW, boardH);
    ctx.strokeRect(-boardW / 2, -boardH / 2, boardW, boardH);

    ctx.fillStyle = nightGlow ? accentHex : '#FFFFFF';
    ctx.font = `900 ${Math.round(boardH * 0.34)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(signText || 'YOUR SHOP', 0, -boardH * 0.08, boardW - 36);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = `700 ${Math.round(boardH * 0.14)}px Inter, sans-serif`;
    ctx.fillText(signSubtitle || '', 0, boardH * 0.25, boardW - 36);
    ctx.restore();

    const link = document.createElement('a');
    link.href = outCanvas.toDataURL('image/png');
    link.download = 'printxpress-ar-signage-preview.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onPointerDownBoard = (e: React.PointerEvent) => {
    dragRef.current = { startX: e.clientX, startY: e.clientY, ox: posX, oy: posY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMoveBoard = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const stage = stageRef.current;
    if (!drag || !stage) return;
    const rect = stage.getBoundingClientRect();
    const dx = ((e.clientX - drag.startX) / rect.width) * 100;
    const dy = ((e.clientY - drag.startY) / rect.height) * 100;
    setPosX(Math.max(15, Math.min(85, drag.ox + dx)));
    setPosY(Math.max(15, Math.min(82, drag.oy + dy)));
  };

  const onPointerUpBoard = () => {
    dragRef.current = null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Controls & Capability Readout */}
      <div className="lg:col-span-4 bg-[#1C3057] border border-[#C4CCD8]/25 rounded-2xl p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C4CCD8] flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-[#4388E8]" />
              <span>{lang === 'en' ? 'Camera AR & 3D Fallback' : 'कैमरा AR एवं 3D प्रिव्यू'}</span>
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#101D38] border border-[#C4CCD8]/25 text-[#C4CCD8]">
              WebXR: {webXrSupported ? 'Ready' : 'Fallback'}
            </span>
          </div>
          <p className="text-xs text-[#C4CCD8]/85 leading-relaxed">
            {lang === 'en'
              ? 'Point your mobile rear camera at your shop entrance to position virtual LED signage, or rotate interactively in 3D Fallback mode.'
              : 'अपनी दुकान के बाहर मोबाइल कैमरा चलाकर लाइव साइन बोर्ड देखें, या 3D प्रिव्यू मोड में एंगल बदलकर जांचें।'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleStartCameraAr}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'camera-ar' && cameraActive
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : 'bg-[#4388E8] border-[#4388E8] text-white hover:bg-[#3472C9]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>
              {cameraActive
                ? lang === 'en'
                  ? 'Camera Live'
                  : 'कैमरा चालू'
                : lang === 'en'
                ? 'Launch Camera AR'
                : 'कैमरा AR खोलें'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              setMode('3d-fallback');
            }}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors whitespace-nowrap ${
              mode === '3d-fallback'
                ? 'bg-[#FFFFFF] text-[#101D38] border-[#C4CCD8]'
                : 'bg-[#101D38] text-[#C4CCD8] border-[#C4CCD8]/25'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? '3D Fallback' : '3D फ़ॉलबैक'}</span>
          </button>
        </div>

        {cameraActive && (
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              setMode('3d-fallback');
            }}
            className="w-full py-2 px-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Stop Camera Feed' : 'कैमरा बंद करें'}</span>
          </button>
        )}

        {cameraError && (
          <div className="p-3 rounded-xl bg-[#4388E8]/15 border border-[#4388E8]/35 text-[#C4CCD8] text-[11px] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[#4388E8] shrink-0 mt-0.5" />
            <span>{cameraError}</span>
          </div>
        )}

        <div className="space-y-3 pt-1 border-t border-[#C4CCD8]/20">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#C4CCD8]">
              {lang === 'en' ? 'Storefront Signage Title' : 'साइन बोर्ड का नाम'}
            </label>
            <input
              type="text"
              value={signText}
              onChange={(e) => setSignText(e.target.value)}
              maxLength={36}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-[#C4CCD8]">
              {lang === 'en' ? 'Subtitle / Category' : 'उपकथन'}
            </label>
            <input
              type="text"
              value={signSubtitle}
              onChange={(e) => setSignSubtitle(e.target.value)}
              maxLength={50}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-[11px] text-[#C4CCD8]">
              <span>{lang === 'en' ? `Size (${scalePct}%)` : `आकार (${scalePct}%)`}</span>
              <input
                type="range"
                min={32}
                max={92}
                value={scalePct}
                onChange={(e) => setScalePct(Number(e.target.value))}
                className="w-full accent-[#4388E8]"
              />
            </label>
            <label className="space-y-1 text-[11px] text-[#C4CCD8]">
              <span>{lang === 'en' ? `3D Tilt (${yawDeg}°)` : `3D कोण (${yawDeg}°)`}</span>
              <input
                type="range"
                min={-35}
                max={35}
                value={yawDeg}
                onChange={(e) => setYawDeg(Number(e.target.value))}
                className="w-full accent-[#C4CCD8]"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex gap-1.5">
              {['#4388E8', '#C4CCD8', '#FFFFFF', '#38BDF8'].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setAccentHex(hex)}
                  aria-label={`Select LED glow color ${hex}`}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                    accentHex === hex ? 'border-white scale-110' : 'border-[#C4CCD8]/35'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setNightGlow(!nightGlow)}
              className="px-3 py-1.5 rounded-lg bg-[#101D38] border border-[#C4CCD8]/25 text-[11px] font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            >
              {nightGlow ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#4388E8]" />
                  <span>LED ON</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#C4CCD8]" />
                  <span>Daylight</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Live AR / 3D Viewport */}
      <div className="lg:col-span-8 bg-[#1C3057] border border-[#C4CCD8]/25 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold">
            {mode === 'camera-ar' && cameraActive ? (
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {lang === 'en' ? 'LIVE CAMERA AR OVERLAY' : 'लाइव कैमरा AR मोड'}
                </span>
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-md bg-[#4388E8]/20 border border-[#C4CCD8]/35 text-white flex items-center gap-1.5">
                <Box className="w-3.5 h-3.5 text-[#4388E8]" />
                <span>
                  {lang === 'en'
                    ? '3D PREVIEW FALLBACK (Camera / WebXR Inactive)'
                    : '3D प्रिव्यू फ़ॉलबैक (कैमरा / WebXR बंद)'}
                </span>
              </span>
            )}
          </div>

          <span className="text-[11px] text-[#C4CCD8] flex items-center gap-1">
            <Move className="w-3.5 h-3.5 text-[#4388E8]" />
            <span>{lang === 'en' ? 'Drag board to position' : 'बोर्ड को ड्रैग करके सेट करें'}</span>
          </span>
        </div>

        <div
          ref={stageRef}
          className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#C4CCD8]/25 bg-[#0D1830] select-none touch-none"
          style={{ perspective: '1000px' }}
        >
          {mode === 'camera-ar' && cameraActive ? (
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="w-full h-full object-cover"
            />
          ) : (
            /* Architectural 3D Storefront Backdrop for Fallback Mode */
            <div className="absolute inset-0 bg-gradient-to-b from-[#101D38] via-[#1C3057] to-[#0D1830] flex flex-col justify-between p-6">
              <div
                className="mx-auto w-[84%] h-[74%] rounded-t-2xl border border-[#C4CCD8]/20 bg-[#101D38] shadow-inner relative overflow-hidden"
                style={{
                  transform: `rotateY(${yawDeg * 0.35}deg) rotateX(${pitchDeg * 0.35}deg)`,
                }}
              >
                {/* Concrete Fascia Header Zone */}
                <div className="h-[44%] bg-gradient-to-b from-[#243C63] to-[#152445] border-b border-[#C4CCD8]/20" />
                {/* Storefront Glass & Door Silhouette */}
                <div className="h-[56%] grid grid-cols-3 gap-2 p-3 opacity-55">
                  <div className="bg-[#4388E8]/15 border border-[#C4CCD8]/15 rounded" />
                  <div className="bg-[#C4CCD8]/10 border border-[#C4CCD8]/20 rounded" />
                  <div className="bg-[#4388E8]/15 border border-[#C4CCD8]/15 rounded" />
                </div>
              </div>
              <div className="text-center text-[10px] font-mono text-[#C4CCD8]/60 uppercase tracking-widest">
                Illustrative 3D Perspective Mockup · {BUSINESS_INFO.name}
              </div>
            </div>
          )}

          {/* Positioned Interactive 3D Signage Plane */}
          <div
            onPointerDown={onPointerDownBoard}
            onPointerMove={onPointerMoveBoard}
            onPointerUp={onPointerUpBoard}
            style={{
              left: `${posX}%`,
              top: `${posY}%`,
              width: `${scalePct}%`,
              transform: `translate(-50%, -50%) perspective(900px) rotateY(${yawDeg}deg) rotateX(${pitchDeg}deg)`,
              borderColor: accentHex,
              boxShadow: nightGlow
                ? `0 0 28px ${accentHex}66, 0 18px 36px rgba(10,18,36,0.75)`
                : '0 14px 28px rgba(10,18,36,0.65)',
            }}
            className="absolute bg-[#101D38]/95 border-2 rounded-xl px-4 py-3 sm:py-5 text-center cursor-grab active:cursor-grabbing z-10 backdrop-blur-sm"
          >
            <div
              style={{
                color: nightGlow ? accentHex : '#FFFFFF',
                textShadow: nightGlow ? `0 0 16px ${accentHex}` : 'none',
              }}
              className="text-base sm:text-2xl font-black tracking-wide uppercase truncate"
            >
              {signText || 'YOUR SHOP'}
            </div>
            <div className="text-[10px] sm:text-xs font-bold text-[#F3F6FA] tracking-[0.16em] uppercase mt-1 truncate">
              {signSubtitle}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPosX(50);
                setPosY(34);
                setScalePct(64);
                setYawDeg(-8);
                setPitchDeg(4);
              }}
              className="px-3 py-2 rounded-xl bg-[#101D38] hover:bg-[#243C63] border border-[#C4CCD8]/25 text-xs text-[#C4CCD8] hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Center Position' : 'रीसेट करें'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCaptureSnapshot}
            className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#4388E8] to-[#243C63] border border-[#C4CCD8]/35 text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'en' ? 'Save Preview Snapshot' : 'प्रिव्यू फोटो सेव करें'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
