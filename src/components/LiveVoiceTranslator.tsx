import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Trash2,
  Minimize2,
  Languages,
  Volume2,
  Loader2,
  Square,
  AlertCircle,
} from 'lucide-react';

interface TranscriptEntry {
  id: number;
  kind: 'input' | 'output';
  text: string;
}

interface LiveVoiceTranslatorProps {
  lang: 'en' | 'hi';
}

const TARGET_LANGUAGES = [
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'en', label: 'English' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'mr', label: 'Marathi (मराठी)' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'ar', label: 'Arabic (العربية)' },
];

const VOICE_OPTIONS = [
  { id: 'mirror', label: 'Mirror Speaker Voice' },
  { id: 'Kore', label: 'Kore (Clear)' },
  { id: 'Zephyr', label: 'Zephyr (Warm)' },
  { id: 'Puck', label: 'Puck (Crisp)' },
];

function int16ToBase64(int16: Int16Array): string {
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const float32 = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

export const LiveVoiceTranslator: React.FC<LiveVoiceTranslatorProps> = ({ lang }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [targetLang, setTargetLang] = useState<string>(lang === 'hi' ? 'en' : 'hi');
  const [voicePref, setVoicePref] = useState<string>('mirror');
  const [liveStatus, setLiveStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [liveError, setLiveError] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const isLiveRef = useRef<boolean>(false);
  const transcriptIdRef = useRef<number>(1);
  const translateEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      translateEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, transcripts]);

  const stopLiveSession = () => {
    isLiveRef.current = false;
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    });
    activeSourcesRef.current = [];
    nextStartTimeRef.current = 0;

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }
    setLiveStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
  };

  useEffect(() => {
    return () => {
      stopLiveSession();
    };
  }, []);

  const appendTranscript = (kind: 'input' | 'output', chunk: string) => {
    if (!chunk) return;
    setTranscripts((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.kind === kind) {
        return [...prev.slice(0, -1), { ...last, text: `${last.text}${chunk}` }];
      }
      return [...prev, { id: transcriptIdRef.current++, kind, text: chunk }];
    });
  };

  const playPcm24Chunk = (base64Audio: string) => {
    const outCtx = outputCtxRef.current;
    if (!outCtx) return;
    if (outCtx.state === 'suspended') {
      outCtx.resume().catch(() => {});
    }

    const float32 = base64ToFloat32(base64Audio);
    if (float32.length === 0) return;

    const buffer = outCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = outCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outCtx.destination);

    const startAt = Math.max(outCtx.currentTime + 0.02, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.push(source);
    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
    };
  };

  const startLiveTranslation = async () => {
    stopLiveSession();
    setLiveError(null);
    setLiveStatus('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      micStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const inCtx = new AudioCtx({ sampleRate: 16000 });
      const outCtx = new AudioCtx({ sampleRate: 24000 });
      await inCtx.resume();
      await outCtx.resume();
      inputCtxRef.current = inCtx;
      outputCtxRef.current = outCtx;

      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${proto}//${window.location.host}/api/live-translate?targetLang=${encodeURIComponent(
        targetLang
      )}&voice=${encodeURIComponent(voicePref)}`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.ready) {
            isLiveRef.current = true;
            setLiveStatus('live');

            const sourceNode = inCtx.createMediaStreamSource(stream);
            const processor = inCtx.createScriptProcessor(2048, 1, 1);
            const muteGain = inCtx.createGain();
            muteGain.gain.value = 0;

            processor.onaudioprocess = (ev) => {
              if (!isLiveRef.current || wsRef.current?.readyState !== WebSocket.OPEN) return;
              const inputData = ev.inputBuffer.getChannelData(0);
              const pcm16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                const s = Math.max(-1, Math.min(1, inputData[i]));
                pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
              }
              wsRef.current.send(JSON.stringify({ audio: int16ToBase64(pcm16) }));
            };

            sourceNode.connect(processor);
            processor.connect(muteGain);
            muteGain.connect(inCtx.destination);
            processorRef.current = processor;
          } else if (msg.inputTranscript) {
            appendTranscript('input', msg.inputTranscript);
          } else if (msg.outputTranscript) {
            appendTranscript('output', msg.outputTranscript);
          } else if (msg.audio) {
            playPcm24Chunk(msg.audio);
          } else if (msg.interrupted) {
            activeSourcesRef.current.forEach((s) => {
              try {
                s.stop();
              } catch {
                // ignore
              }
            });
            activeSourcesRef.current = [];
            nextStartTimeRef.current = 0;
          } else if (msg.error) {
            setLiveError(msg.error);
            setLiveStatus('error');
            stopLiveSession();
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        setLiveError('WebSocket connection error during Live Translation.');
        setLiveStatus('error');
        stopLiveSession();
      };

      ws.onclose = () => {
        if (isLiveRef.current) {
          stopLiveSession();
        }
      };
    } catch (err: unknown) {
      setLiveError(
        (err as { message?: string })?.message ||
          'Microphone access denied or unavailable. Please allow microphone permission.'
      );
      setLiveStatus('error');
      stopLiveSession();
    }
  };

  return (
    <>
      {/* Standalone Live Voice Translator Trigger */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-[4.5rem] md:bottom-6 left-3 md:left-6 z-40 flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-white hover:bg-[#F3F4FA] text-[#0B0F19] border border-[#0B0F19]/10 shadow-[0_8px_24px_rgba(11,15,25,0.08)] font-semibold text-xs transition-all hover:-translate-y-0.5 cursor-pointer"
          aria-label="Open Live Voice Translator"
        >
          <Languages className="w-4 h-4 text-[#7C3AED]" />
          <span>{lang === 'en' ? 'Live Voice Translator' : 'लाइव वॉयस ट्रांसलेटर'}</span>
        </button>
      )}

      {/* Light Porcelain Studio Live Voice Translator Drawer */}
      {isOpen && (
        <div className="fixed bottom-[4.5rem] md:bottom-6 left-3 right-3 sm:left-4 sm:right-auto md:left-6 z-50 sm:w-[calc(100vw-2rem)] sm:max-w-sm bg-white border border-[#0B0F19]/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#0B0F19]">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#F3F4FA] border-b border-[#0B0F19]/8">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0B0F19] flex items-center justify-center text-white">
                <Languages className="w-4 h-4 text-[#C084FC]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#0B0F19] flex items-center gap-2">
                  <span>{lang === 'en' ? 'Live Voice Translator' : 'लाइव वॉयस ट्रांसलेटर'}</span>
                  {liveStatus === 'live' && (
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700">
                      LIVE
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-neutral-500">
                  Real-time Hindi / English speech translation
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setTranscripts([])}
                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200/60 transition-colors cursor-pointer"
                title="Clear Transcripts"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  stopLiveSession();
                  setIsOpen(false);
                }}
                className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200/60 transition-colors cursor-pointer"
                title="Minimize"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3 text-xs bg-white">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
                  Translate Into
                </label>
                <select
                  value={targetLang}
                  disabled={liveStatus === 'live' || liveStatus === 'connecting'}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="w-full bg-[#FAFAF9] border border-neutral-200 rounded-lg px-2.5 py-2 text-xs text-neutral-900 focus:outline-none focus:border-rose-600"
                >
                  {TARGET_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
                  Voice Style
                </label>
                <select
                  value={voicePref}
                  disabled={liveStatus === 'live' || liveStatus === 'connecting'}
                  onChange={(e) => setVoicePref(e.target.value)}
                  className="w-full bg-[#FAFAF9] border border-neutral-200 rounded-lg px-2.5 py-2 text-xs text-neutral-900 focus:outline-none focus:border-rose-600"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Transcript Feed */}
            <div className="h-52 overflow-y-auto rounded-xl bg-[#FAFAF9] border border-neutral-200 p-3 space-y-2.5">
              {transcripts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-neutral-500 px-4 space-y-1.5">
                  <Volume2 className="w-6 h-6 text-emerald-600" />
                  <p className="font-semibold text-neutral-800">
                    Real-Time Bilingual Speech Translator
                  </p>
                  <p className="text-[11px] text-neutral-500 leading-relaxed">
                    Tap Start Microphone and speak naturally. Your speech is translated and spoken aloud in real time.
                  </p>
                </div>
              ) : (
                transcripts.map((t) => (
                  <div
                    key={t.id}
                    className={`p-2.5 rounded-xl border ${
                      t.kind === 'input'
                        ? 'bg-white border-neutral-200 text-neutral-800'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    }`}
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">
                      {t.kind === 'input' ? 'You Spoke' : 'Live Translation'}
                    </span>
                    <p className="leading-relaxed">{t.text}</p>
                  </div>
                ))
              )}
              <div ref={translateEndRef} />
            </div>

            {liveError && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{liveError}</span>
                </span>
                <button
                  type="button"
                  onClick={startLiveTranslation}
                  className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold shrink-0 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center gap-2">
              {liveStatus === 'live' || liveStatus === 'connecting' ? (
                <button
                  type="button"
                  onClick={stopLiveSession}
                  className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  {liveStatus === 'connecting' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Square className="w-3.5 h-3.5 fill-white" />
                  )}
                  <span>
                    {liveStatus === 'connecting'
                      ? 'Connecting Audio Stream...'
                      : 'Stop Live Translator'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startLiveTranslation}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>Start Live Speech Translation</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
