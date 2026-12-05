import express from 'express';
import http from 'http';
import { GoogleGenAI, Modality, ThinkingLevel, type LiveServerMessage } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  SERVICES_DATA,
  PORTFOLIO_DATA,
  MATERIAL_GUIDE_DATA,
  FAQ_DATA,
  KNOWLEDGE_ARTICLES,
} from './src/data/printingData.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(express.json({ limit: '12mb' }));

// Standard Gemini client (v1 default in @google/genai 3.x)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta Live API client (required for BidiGenerateContent / gemini-4-live-translate)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// --- Free-tier Intelligent Model Router for Multi-Turn Chatbot ---
function selectChatModel(messages: Array<{ role: string; content: string }>): {
  model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';
  thinkingLevel?: ThinkingLevel;
} {
  const latest = (messages[messages.length - 1]?.content || '').trim();
  const lower = latest.toLowerCase();

  // Route short, direct lookups / quick calculations / simple greetings to Flash Lite for instant speed
  const isComplex =
    latest.length > 140 ||
    messages.length > 6 ||
    /write|draft|letter|application|email|code|program|script|translate|essay|compare|strategy|idea|explain|kaise banaye|likh do|banao|design/.test(
      lower
    );

  if (!isComplex) {
    return {
      model: 'gemini-3.1-flash-lite',
      thinkingLevel: ThinkingLevel.MINIMAL,
    };
  }

  return {
    model: 'gemini-4-hydrogen',
  };
}

function isQuotaOrRateError(err: any): boolean {
  const status = Number(err?.status || err?.code || 0);
  const msg = String(err?.message || err || '');
  return (
    status === 429 ||
    /429|RESOURCE_EXHAUSTED|quota|rate[- ]limit/i.test(msg)
  );
}

// API endpoint for PRINT X PRESS Multi-Turn AI Chatbot
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Invalid messages format' });
    }

    const contents = messages
      .filter((m: any) => typeof m?.content === 'string' && m.content.trim().length > 0)
      .map((m: any) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

    if (contents.length === 0) {
      return res.status(400).json({ error: 'At least one non-empty message is required.' });
    }

    const systemInstruction = `You are a powerful, intelligent general-purpose AI assistant combined with expert printing consultancy for "PRINT X PRESS", a premier printing press located at Kazipur Gali, Bhikhana Pahari, Patna, Bihar 800016.
You answer almost anything naturally in the user's language (Hindi, English, or Hinglish), handle typos gracefully, and remember the full conversation context.
When the user asks a general question (coding, writing, math, weather concepts, resumes, business ideas, translations), answer that general question directly and helpfully without forcing the conversation back to printing.
When the question relates to PRINT X PRESS or printing services, prioritize these accurate facts:
- Flex banner printing: Normal Flex (280 GSM) @ ₹12/sq.ft, Heavy Star Flex (340 GSM) @ ₹18/sq.ft.
- 3D Acrylic & LED Glow Sign Boards: @ ₹180/sq.ft with waterproof LED modules.
- Eco-Solvent Vinyl + 3mm/5mm Sunboard: @ ₹35/sq.ft.
- Roll-Up Exhibition Standees: @ ₹850/piece (6x2.5 ft).
- Visiting Cards (350 GSM): ₹250/100 pcs; Pamphlets/Flyers starting ₹0.75/pc; Custom DTF T-Shirts ₹350/pc; Photo Mugs ₹199/pc; Bill Books ₹150/book; Canopy Tents ₹3,200/set.
- Store Address: Kazipur Gali, Bhikhana Pahari, Patna, Bihar 800016. Open 7 Days (9:00 AM - 9:00 PM). Phone/WhatsApp: +91 7481068602.
For dangerous, illegal, medical, or financial advice, give safe responsible guidance. Keep responses clear, well-structured, and helpful.`;

    const { model, thinkingLevel } = selectChatModel(messages);
    let activeModel = model;
    let response;

    try {
      response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
        },
      });
    } catch (primaryErr: any) {
      if (model !== 'gemini-3.1-flash-lite' && isQuotaOrRateError(primaryErr)) {
        console.warn('Chat primary model quota reached, falling back to gemini-3.1-flash-lite');
        activeModel = 'gemini-3.1-flash-lite';
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          },
        });
      } else {
        throw primaryErr;
      }
    }

    res.json({
      text: response.text || "I'm ready to help! Please ask your question.",
      model: activeModel,
    });
  } catch (error: any) {
    const isQuota = isQuotaOrRateError(error);
    console.warn('Chat API Error:', error?.message || error);
    const status = isQuota ? 429 : typeof error?.status === 'number' ? error.status : 500;
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: isQuota
        ? 'Gemini API rate limit reached briefly. Please wait a few seconds and click Retry.'
        : error?.message || 'Failed to generate AI response. Please retry.',
    });
  }
});

// --- Multimodal Smart Search Index (gemini-embedding-2) ---
interface CatalogEntry {
  id: string;
  title: string;
  titleHi: string;
  category: 'Service' | 'Knowledge Hub' | 'Material Guide' | 'Portfolio' | 'FAQ';
  snippet: string;
  snippetHi: string;
  targetId: string;
  priceDisplay?: string;
  searchText: string;
}

const CATALOG_ENTRIES: CatalogEntry[] = [
  ...SERVICES_DATA.map((s) => ({
    id: `svc-${s.id}`,
    title: s.title,
    titleHi: s.titleHi,
    category: 'Service' as const,
    snippet: `${s.priceDisplay} · ${s.description}`,
    snippetHi: `${s.priceDisplay} · ${s.descriptionHi}`,
    targetId: 'services',
    priceDisplay: s.priceDisplay,
    searchText: `${s.title} ${s.titleHi} ${s.category} ${s.priceDisplay} ${s.description} ${s.longDescription} ${s.specs.material} ${s.specs.finish}`,
  })),
  ...MATERIAL_GUIDE_DATA.map((m, i) => ({
    id: `mat-${i}`,
    title: `${m.name} (${m.gsm})`,
    titleHi: `${m.nameHi} (${m.gsm})`,
    category: 'Material Guide' as const,
    snippet: `${m.lifespan} · Best for: ${m.bestFor}`,
    snippetHi: `${m.lifespan} · उपयुक्त: ${m.bestForHi}`,
    targetId: 'materials',
    searchText: `${m.name} ${m.nameHi} ${m.gsm} ${m.lifespan} ${m.bestFor} ${m.advantages.join(' ')}`,
  })),
  ...PORTFOLIO_DATA.map((p) => ({
    id: `port-${p.id}`,
    title: p.title,
    titleHi: p.titleHi,
    category: 'Portfolio' as const,
    snippet: `${p.category} · ${p.dimensions || ''} · ${p.description}`,
    snippetHi: `${p.category} · ${p.dimensions || ''} · ${p.description}`,
    targetId: 'portfolio',
    searchText: `${p.title} ${p.titleHi} ${p.category} ${p.dimensions || ''} ${p.location || ''} ${p.description}`,
  })),
  ...KNOWLEDGE_ARTICLES.map((k) => ({
    id: `kh-${k.id}`,
    title: k.title,
    titleHi: k.titleHi,
    category: 'Knowledge Hub' as const,
    snippet: k.summary,
    snippetHi: k.summaryHi,
    targetId: 'knowledge-hub',
    searchText: `${k.title} ${k.titleHi} ${k.category} ${k.summary} ${k.content}`,
  })),
  ...FAQ_DATA.map((f, i) => ({
    id: `faq-${i}`,
    title: f.question,
    titleHi: f.questionHi,
    category: 'FAQ' as const,
    snippet: f.answer,
    snippetHi: f.answerHi,
    targetId: 'faq',
    searchText: `${f.question} ${f.questionHi} ${f.answer} ${f.answerHi}`,
  })),
];

let cachedCatalogEmbeddings: number[][] | null = null;
let catalogEmbeddingPromise: Promise<number[][]> | null = null;

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function getCatalogEmbeddings(): Promise<number[][]> {
  if (cachedCatalogEmbeddings) return cachedCatalogEmbeddings;
  if (catalogEmbeddingPromise) return catalogEmbeddingPromise;

  catalogEmbeddingPromise = (async () => {
    try {
      // Batch catalog items in a single embedContent call to avoid RPM quota exhaustion
      const result = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: CATALOG_ENTRIES.map((entry) => entry.searchText),
      });
      const vectors = (result.embeddings || []).map((emb) => emb.values || []);
      if (vectors.length !== CATALOG_ENTRIES.length || vectors.some((v) => v.length === 0)) {
        throw new Error('Incomplete batch embedding response from gemini-embedding-2');
      }
      cachedCatalogEmbeddings = vectors;
      return vectors;
    } finally {
      catalogEmbeddingPromise = null;
    }
  })();

  return catalogEmbeddingPromise;
}

// Multimodal Semantic Search endpoint (Text + Uploaded Image via gemini-embedding-2)
app.post('/api/smart-search', async (req, res) => {
  try {
    const { query, imageBase64, imageMimeType } = req.body as {
      query?: string;
      imageBase64?: string;
      imageMimeType?: string;
    };

    const trimmedQuery = (query || '').trim();
    const hasImage = Boolean(imageBase64 && imageMimeType);

    if (!trimmedQuery && !hasImage) {
      return res.status(400).json({ error: 'Provide a search query or an image to match.' });
    }

    const embedContents: Array<string | { inlineData: { data: string; mimeType: string } }> = [];
    if (trimmedQuery) {
      embedContents.push(trimmedQuery);
    }
    if (hasImage && imageBase64 && imageMimeType) {
      embedContents.push({
        inlineData: {
          data: imageBase64,
          mimeType: imageMimeType,
        },
      });
    }

    const [queryResult, catalogVectors] = await Promise.all([
      ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: embedContents,
      }),
      getCatalogEmbeddings(),
    ]);

    const queryVector = queryResult.embeddings?.[0]?.values;
    if (!queryVector || queryVector.length === 0) {
      return res.status(502).json({ error: 'Unable to compute embedding vector for search input.' });
    }

    const lowerQuery = trimmedQuery.toLowerCase();
    const tokens = lowerQuery.split(/\s+/).filter((t) => t.length >= 2);

    const scored = CATALOG_ENTRIES.map((entry, idx) => {
      const semantic = cosineSimilarity(queryVector, catalogVectors[idx]);
      let lexicalBoost = 0;
      if (tokens.length > 0) {
        const hay = entry.searchText.toLowerCase();
        const hits = tokens.filter((tok) => hay.includes(tok)).length;
        lexicalBoost = (hits / tokens.length) * 0.12;
      }
      const score = Math.min(0.99, Math.max(0, semantic + lexicalBoost));
      return {
        id: entry.id,
        title: entry.title,
        titleHi: entry.titleHi,
        category: entry.category,
        snippet: entry.snippet,
        snippetHi: entry.snippetHi,
        targetId: entry.targetId,
        priceDisplay: entry.priceDisplay,
        score: Number(score.toFixed(4)),
      };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    res.json({
      results: scored,
      model: 'gemini-embedding-2',
      multimodal: hasImage,
    });
  } catch (error: any) {
    const isQuota = isQuotaOrRateError(error);
    console.warn('Smart Search API Error:', error?.message || error);
    const status = isQuota ? 429 : typeof error?.status === 'number' ? error.status : 500;
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: isQuota
        ? 'Semantic search rate limit reached briefly. Please wait a moment and click Retry.'
        : error?.message || 'Semantic search failed. Please retry.',
    });
  }
});

// API endpoint for Google Maps Grounding & Local Patna Guidance
app.post('/api/maps-grounding', async (req, res) => {
  try {
    const { prompt, latLng } = req.body as {
      prompt?: string;
      latLng?: { latitude: number; longitude: number };
    };
    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const hasValidCoords =
      latLng &&
      typeof latLng.latitude === 'number' &&
      typeof latLng.longitude === 'number';

    const groundedPrompt = `Context: PRINT X PRESS is located at Kazipur Gali, Bhikhana Pahari, Patna, Bihar (approx. coordinates: 25.6130, 85.1631), near Naya Tola, Saidpur Road, Ashok Rajpath, Patna University, and Kadamkuan.\nUser question: ${prompt.trim()}`;

    const retrievalToolConfig = hasValidCoords
      ? {
          retrievalConfig: {
            latLng: {
              latitude: latLng!.latitude,
              longitude: latLng!.longitude,
            },
          },
        }
      : undefined;

    let response;
    let activeModel = 'gemini-4-hydrogen';
    let fallbackNotice: string | undefined;

    try {
      response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: groundedPrompt,
        config: {
          tools: [{ googleMaps: {} }],
          ...(retrievalToolConfig ? { toolConfig: retrievalToolConfig } : {}),
        },
      });
    } catch (primaryErr: any) {
      if (!isQuotaOrRateError(primaryErr)) {
        throw primaryErr;
      }

      console.warn('Maps Grounding primary model quota reached, trying gemini-3.1-flash-lite with Maps');
      try {
        activeModel = 'gemini-3.1-flash-lite';
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: groundedPrompt,
          config: {
            tools: [{ googleMaps: {} }],
            ...(retrievalToolConfig ? { toolConfig: retrievalToolConfig } : {}),
          },
        });
      } catch (secondaryErr: any) {
        if (!isQuotaOrRateError(secondaryErr)) {
          throw secondaryErr;
        }

        console.warn('Maps Grounding tool quota reached, falling back to gemini-3.1-flash-lite local guide');
        activeModel = 'gemini-3.1-flash-lite';
        fallbackNotice =
          'Google Maps Grounding quota limit reached on this API key; showing Patna navigation guidance (use the Interactive Map for exact live driving routes).';
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: `${groundedPrompt}\nProvide accurate, helpful directions and landmarks in Patna (e.g. Ashok Rajpath, Machhua Toli, Kadamkuan, Gandhi Maidan, Patna Junction) to reach Kazipur Gali, Bhikhana Pahari.`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          },
        });
      }
    }

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata || null;
    const groundingChunks = groundingMetadata?.groundingChunks || [];

    res.json({
      text: response.text || 'Location information retrieved successfully.',
      groundingChunks,
      groundingMetadata,
      model: activeModel,
      ...(fallbackNotice ? { fallbackNotice } : {}),
    });
  } catch (error: any) {
    const isQuota = isQuotaOrRateError(error);
    console.warn('Maps Grounding API Error:', error?.message || error);
    const status = isQuota ? 429 : typeof error?.status === 'number' ? error.status : 500;
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: isQuota
        ? 'Gemini API rate limit reached on this key. Please wait a moment and retry, or use the Interactive Google Map on the left for live routes.'
        : error?.message || 'Maps Grounding request failed. Please retry.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = process.env.PORT || 3000;

  const httpServer = http.createServer(app);

  // WebSocket bridge for Gemini Live Speech-to-Speech Translation (gemini-4-live-translate)
  const wss = new WebSocketServer({ server: httpServer, path: '/api/live-translate' });

  wss.on('connection', async (clientWs: WebSocket, req) => {
    let session: any = null;
    let isClosed = false;

    try {
      const reqUrl = new URL(req.url || '/api/live-translate', `http://${req.headers.host || 'localhost'}`);
      const targetLanguageCode = reqUrl.searchParams.get('targetLang') || 'en';
      const voiceName = reqUrl.searchParams.get('voice') || '';

      session = await liveAi.live.connect({
        model: 'gemini-4-live-translate',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          translationConfig: {
            targetLanguageCode,
            echoTargetLanguage: false,
          },
          ...(voiceName && voiceName !== 'mirror'
            ? {
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName },
                  },
                },
              }
            : {}),
        },
        callbacks: {
          onopen: () => {
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ ready: true, targetLanguageCode }));
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (isClosed || clientWs.readyState !== WebSocket.OPEN) return;
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              clientWs.send(JSON.stringify({ inputTranscript: content.inputTranscription.text }));
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(JSON.stringify({ outputTranscript: content.outputTranscription.text }));
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
          },
          onerror: (err: any) => {
            console.error('Gemini Live Translate Error:', err);
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ error: err?.message || 'Live translation stream error' }));
            }
          },
          onclose: () => {
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });
    } catch (err: any) {
      console.error('Failed to connect gemini-4-live-translate:', err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: err?.message || 'Unable to start Live Translation session.' }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      try {
        const parsed = JSON.parse(raw.toString());
        if (parsed.audio && session) {
          session.sendRealtimeInput({
            audio: {
              data: parsed.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        }
      } catch (e) {
        console.error('Invalid WS payload from client:', e);
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      try {
        session?.close?.();
      } catch {
        // ignore close errors
      }
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(Number(port), '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
  });
}

startServer();
