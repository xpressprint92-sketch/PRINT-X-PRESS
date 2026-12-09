import express from 'express';
import http from 'http';
import { GoogleGenAI, Modality, ThinkingLevel, Type, type LiveServerMessage } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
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
const DATA_DIR = path.resolve(__dirname, 'data');
const APPROVALS_FILE = path.resolve(DATA_DIR, 'approvals.json');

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

    const systemInstruction = `You are a powerful, intelligent general-purpose AI assistant combined with expert printing consultancy for "PRINT X PRESS", a premier printing press located Near Shankar Press, Kazipur Naya Tola, Patna, Bihar 800004.
You answer almost anything naturally in the user's language (Hindi, English, or Hinglish), handle typos gracefully, and remember the full conversation context.
When the user asks a general question (coding, writing, math, weather concepts, resumes, business ideas, translations), answer that general question directly and helpfully without forcing the conversation back to printing.
When the question relates to PRINT X PRESS or printing services, prioritize these accurate facts:
- Flex banner printing: Normal Flex (280 GSM) @ ₹12/sq.ft, Heavy Star Flex (340 GSM) @ ₹18/sq.ft.
- 3D Acrylic & LED Glow Sign Boards: @ ₹180/sq.ft with waterproof LED modules.
- Eco-Solvent Vinyl + 3mm/5mm Sunboard: @ ₹35/sq.ft.
- Roll-Up Exhibition Standees: @ ₹850/piece (6x2.5 ft).
- Visiting Cards (350 GSM): ₹250/100 pcs; Pamphlets/Flyers starting ₹0.75/pc; Custom DTF T-Shirts ₹350/pc; Photo Mugs ₹199/pc; Bill Books ₹150/book; Canopy Tents ₹3,200/set.
- Store Address: Near Shankar Press, Kazipur Naya Tola, Patna, Bihar 800004. Open 7 Days (9:00 AM - 9:00 PM). Phone/WhatsApp: +91 7481068602.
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

    const groundedPrompt = `Context: PRINT X PRESS is located Near Shankar Press, Kazipur Naya Tola, Patna, Bihar 800004 (approx. coordinates: 25.6130, 85.1631), near Bhikhana Pahari, Saidpur Road, Ashok Rajpath, Patna University, and Kadamkuan.\nUser question: ${prompt.trim()}`;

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
          contents: `${groundedPrompt}\nProvide accurate, helpful directions and landmarks in Patna (e.g. Ashok Rajpath, Machhua Toli, Kadamkuan, Gandhi Maidan, Patna Junction) to reach Near Shankar Press, Kazipur Naya Tola, Patna 800004.`,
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

// --- Feature 1: Real Structured AI Design Concept Generator ---
function sanitizeInputText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

app.post('/api/generate-design-concept', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server. Please configure GEMINI_API_KEY to use live AI concept generation.',
      });
    }

    const businessName = sanitizeInputText(req.body?.businessName, 80);
    const industry = sanitizeInputText(req.body?.industry, 60);
    const designType = sanitizeInputText(req.body?.designType, 40);
    const preferredColors = sanitizeInputText(req.body?.preferredColors, 80);
    const tagline = sanitizeInputText(req.body?.tagline, 100);
    const lang = req.body?.lang === 'hi' ? 'hi' : 'en';

    if (!businessName || !industry || !designType) {
      return res.status(400).json({
        error: 'Business name, industry, and design type are required.',
      });
    }

    const allowedTypes = ['Banner', 'Visiting Card', 'Poster', 'Signage'];
    const safeDesignType = allowedTypes.includes(designType) ? designType : 'Signage';

    const prompt = `Create a real print & signage design concept blueprint for a business in Patna, India.
Business Name: "${businessName}"
Industry: "${industry}"
Print Format: "${safeDesignType}"
Preferred Colors: "${preferredColors || 'Black, Gold, Electric Orange'}"
Optional Notes/Tagline: "${tagline || 'None'}"
Customer Language Preference: ${lang === 'hi' ? 'Hindi + English bilingual appeal (keep main headline clean and punchy)' : 'English crisp premium positioning'}

Return a structured design specification tailored specifically to "${businessName}" in the "${industry}" industry:
- headline: crisp main title (use the exact business name cleanly, optionally styled uppercase)
- subheadline: value proposition or specialization line (5-9 words)
- tagline: short bottom CTA or location/specialty phrase (4-8 words)
- offerBadge: short highlight badge (2-4 words, e.g. "EST. QUALITY CARE" or "GRAND OPENING")
- bgHex: valid 6-digit hex color (e.g. #0B0E17) matching preferred colors & high print contrast
- textHex: valid 6-digit hex color with strong contrast over bgHex
- accentHex: valid 6-digit hex highlight color (e.g. #FF6B00 or #F6C445)
- secondaryHex: valid 6-digit supporting border/glow hex color
- fontStyle: one of "geometric-sans", "editorial-serif", "bold-display"
- layoutStyle: concise composition guide describing hierarchy, spacing, and visual focal zones
- materialRecommendation: exact practical substrate recommendation from PRINT X PRESS options (e.g. "Heavy Star Flex 340 GSM with Metal Eyelets" or "Cast Acrylic 3D LED Letters on Matte Black ACP")
- printDimensions: realistic standard dimensions for ${safeDesignType} (e.g. "10 x 4 ft" for Banner/Signage, "3.5 x 2 inch" for Visiting Card, "18 x 24 inch" for Poster)
- designRationale: 2 concise sentences explaining why this palette and hierarchy convert passing customers.`;

    const conceptSchema = {
      type: Type.OBJECT,
      properties: {
        headline: { type: Type.STRING },
        subheadline: { type: Type.STRING },
        tagline: { type: Type.STRING },
        offerBadge: { type: Type.STRING },
        bgHex: { type: Type.STRING },
        textHex: { type: Type.STRING },
        accentHex: { type: Type.STRING },
        secondaryHex: { type: Type.STRING },
        fontStyle: { type: Type.STRING },
        layoutStyle: { type: Type.STRING },
        materialRecommendation: { type: Type.STRING },
        printDimensions: { type: Type.STRING },
        designRationale: { type: Type.STRING },
      },
      required: [
        'headline',
        'subheadline',
        'tagline',
        'offerBadge',
        'bgHex',
        'textHex',
        'accentHex',
        'secondaryHex',
        'fontStyle',
        'layoutStyle',
        'materialRecommendation',
        'printDimensions',
        'designRationale',
      ],
    };

    let response;
    let activeModel = 'gemini-4-hydrogen';

    try {
      response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: conceptSchema,
        },
      });
    } catch (primaryErr: any) {
      if (isQuotaOrRateError(primaryErr)) {
        activeModel = 'gemini-3.1-flash-lite';
        response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: conceptSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          },
        });
      } else {
        throw primaryErr;
      }
    }

    const rawText = response.text || '';
    const concept = JSON.parse(rawText);

    const safeHex = (val: unknown, fallback: string) =>
      typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim()) ? val.trim() : fallback;

    res.json({
      model: activeModel,
      rasterNote:
        'Structured AI layout concept generated live. Photorealistic raster image generation requires a paid-tier image generation model key; use "Open in Design Editor" below to customize layers and export print-ready PNG.',
      concept: {
        headline: sanitizeInputText(concept.headline, 80) || businessName,
        subheadline: sanitizeInputText(concept.subheadline, 120),
        tagline: sanitizeInputText(concept.tagline, 100),
        offerBadge: sanitizeInputText(concept.offerBadge, 40),
        bgHex: safeHex(concept.bgHex, '#0B0F19'),
        textHex: safeHex(concept.textHex, '#FFFFFF'),
        accentHex: safeHex(concept.accentHex, '#FF6B00'),
        secondaryHex: safeHex(concept.secondaryHex, '#F6C445'),
        fontStyle: ['geometric-sans', 'editorial-serif', 'bold-display'].includes(concept.fontStyle)
          ? concept.fontStyle
          : 'geometric-sans',
        layoutStyle: sanitizeInputText(concept.layoutStyle, 280),
        materialRecommendation: sanitizeInputText(concept.materialRecommendation, 160),
        printDimensions: sanitizeInputText(concept.printDimensions, 60),
        designRationale: sanitizeInputText(concept.designRationale, 400),
      },
    });
  } catch (error: any) {
    const isQuota = isQuotaOrRateError(error);
    console.warn('Design Concept API Error:', error?.message || error);
    const status = isQuota ? 429 : typeof error?.status === 'number' ? error.status : 500;
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: isQuota
        ? 'Gemini API rate limit reached briefly. Please wait a few seconds and retry.'
        : error?.message || 'Unable to generate AI design concept right now.',
    });
  }
});

// --- Feature 7: Persistent Design Approval System ---
interface PersistedApprovalRecord {
  id: string;
  orderId: string;
  productName: string;
  version: number;
  date: string;
  updatedAt: string;
  designerNote: string;
  dimensions?: string;
  material?: string;
  amount?: number;
  customerName?: string;
  previewDataUrl?: string;
  status: 'Pending Review' | 'Approved' | 'Revision Requested';
  changesFeedback?: string;
}

const INITIAL_APPROVALS: PersistedApprovalRecord[] = [
  {
    id: 'prf-8943',
    orderId: 'XP-8943',
    productName: '3D Acrylic Glow Sign Board',
    version: 1,
    date: '2026-10-05',
    updatedAt: '2026-10-05T10:30:00.000Z',
    dimensions: '8 x 3 ft',
    material: 'Cast Acrylic + Waterproof LED Modules',
    amount: 4320,
    customerName: 'Amit Verma',
    designerNote: 'Please verify lettering spelling, gold outline clearance, and night halo glow placement.',
    status: 'Pending Review',
  },
  {
    id: 'prf-8942',
    orderId: 'XP-8942',
    productName: 'Star Flex Banner (340 GSM)',
    version: 2,
    date: '2026-10-04',
    updatedAt: '2026-10-04T15:45:00.000Z',
    dimensions: '10 x 4 ft',
    material: 'Heavy Star Flex 340 GSM + Metal Eyelets',
    amount: 720,
    customerName: 'Rahul Sharma',
    designerNote: 'Adjusted mobile number font height by 18% per V1 customer request.',
    status: 'Approved',
  },
];

let approvalWriteQueue: Promise<void> = Promise.resolve();

async function readApprovalsStore(): Promise<PersistedApprovalRecord[]> {
  if (!APPROVALS_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path configuration');
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(APPROVALS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch (err: any) {
    if (err?.code !== 'ENOENT') {
      console.warn('Approvals read error, resetting store:', err?.message);
    }
  }
  await writeApprovalsStore(INITIAL_APPROVALS);
  return INITIAL_APPROVALS;
}

async function writeApprovalsStore(items: PersistedApprovalRecord[]): Promise<void> {
  if (!APPROVALS_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path configuration');
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = path.resolve(DATA_DIR, `approvals.${crypto.randomBytes(6).toString('hex')}.tmp`);
  await fs.writeFile(tmpFile, JSON.stringify(items, null, 2), 'utf-8');
  await fs.rename(tmpFile, APPROVALS_FILE);
}

app.get('/api/approvals', async (_req, res) => {
  try {
    const items = await readApprovalsStore();
    res.json({ items });
  } catch (error: any) {
    console.error('GET /api/approvals failed:', error?.message || error);
    res.status(500).json({ error: 'Unable to load persisted approval records.' });
  }
});

app.post('/api/approvals', async (req, res) => {
  try {
    const productName = sanitizeInputText(req.body?.productName, 120);
    const orderIdRaw = sanitizeInputText(req.body?.orderId, 40);
    const designerNote = sanitizeInputText(req.body?.designerNote, 500);
    const dimensions = sanitizeInputText(req.body?.dimensions, 60);
    const material = sanitizeInputText(req.body?.material, 120);
    const customerName = sanitizeInputText(req.body?.customerName, 80);
    const amountRaw = Number(req.body?.amount);
    const versionRaw = Number(req.body?.version);
    const previewRaw = typeof req.body?.previewDataUrl === 'string' ? req.body.previewDataUrl.trim() : '';

    if (!productName) {
      return res.status(400).json({ error: 'Product name is required.' });
    }

    // Allow only safe PNG/JPEG/WEBP base64 previews up to ~1.5 MB
    let safePreview: string | undefined;
    if (
      previewRaw &&
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(previewRaw) &&
      previewRaw.length <= 2_000_000
    ) {
      safePreview = previewRaw;
    }

    const nowIso = new Date().toISOString();
    const newRecord: PersistedApprovalRecord = {
      id: `prf-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      orderId:
        orderIdRaw && /^[A-Za-z0-9_-]{3,40}$/.test(orderIdRaw)
          ? orderIdRaw
          : `XP-${Math.floor(1000 + Math.random() * 9000)}`,
      productName,
      version: Number.isFinite(versionRaw) && versionRaw >= 1 && versionRaw <= 99 ? Math.floor(versionRaw) : 1,
      date: nowIso.split('T')[0],
      updatedAt: nowIso,
      designerNote: designerNote || 'Customer proof submitted for prepress review.',
      ...(dimensions ? { dimensions } : {}),
      ...(material ? { material } : {}),
      ...(Number.isFinite(amountRaw) && amountRaw >= 0 && amountRaw <= 10_000_000
        ? { amount: Math.round(amountRaw) }
        : {}),
      ...(customerName ? { customerName } : {}),
      ...(safePreview ? { previewDataUrl: safePreview } : {}),
      status: 'Pending Review',
    };

    await (approvalWriteQueue = approvalWriteQueue.then(async () => {
      const existing = await readApprovalsStore();
      await writeApprovalsStore([newRecord, ...existing].slice(0, 100));
    }));

    res.status(201).json({ item: newRecord });
  } catch (error: any) {
    console.error('POST /api/approvals failed:', error?.message || error);
    res.status(500).json({ error: 'Unable to save design approval record.' });
  }
});

app.patch('/api/approvals/:id', async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!/^[a-zA-Z0-9_-]{3,48}$/.test(id)) {
      return res.status(400).json({ error: 'Invalid approval record ID.' });
    }

    const rawStatus = req.body?.status;
    const allowedStatuses = ['Pending Review', 'Approved', 'Revision Requested'] as const;
    if (!allowedStatuses.includes(rawStatus)) {
      return res.status(400).json({ error: 'Invalid approval status value.' });
    }

    const revisionNote = sanitizeInputText(req.body?.revisionNote, 600);
    if (rawStatus === 'Revision Requested' && !revisionNote) {
      return res.status(400).json({
        error: 'Please enter specific revision instructions before requesting changes.',
      });
    }

    let updatedItem: PersistedApprovalRecord | null = null;
    await (approvalWriteQueue = approvalWriteQueue.then(async () => {
      const existing = await readApprovalsStore();
      const idx = existing.findIndex((p) => p.id === id);
      if (idx === -1) return;

      const current = existing[idx];
      updatedItem = {
        ...current,
        status: rawStatus,
        updatedAt: new Date().toISOString(),
        version: rawStatus === 'Revision Requested' ? current.version + 1 : current.version,
        ...(revisionNote ? { changesFeedback: revisionNote } : {}),
      };
      const next = [...existing];
      next[idx] = updatedItem;
      await writeApprovalsStore(next);
    }));

    if (!updatedItem) {
      return res.status(404).json({ error: 'Approval record not found.' });
    }

    res.json({ item: updatedItem });
  } catch (error: any) {
    console.error('PATCH /api/approvals/:id failed:', error?.message || error);
    res.status(500).json({ error: 'Unable to update design approval record.' });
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
