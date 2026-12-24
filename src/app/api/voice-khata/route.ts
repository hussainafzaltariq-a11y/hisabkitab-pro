import { NextRequest, NextResponse } from 'next/server';
import type {
  BusinessMode,
  Language,
  PaymentMethod,
  VoiceIntent,
  VoiceKhataApiError,
  VoiceKhataItem,
  VoiceKhataResponse,
  VoiceRateSource,
} from '@/types';

export const runtime = 'nodejs';

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB max

const ALLOWED_AUDIO_MIME_PREFIXES = [
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/aac',
  'audio/m4a',
  'audio/x-m4a',
  'audio/flac',
];

const VALID_INTENTS: VoiceIntent[] = ['create_invoice', 'record_payment', 'unknown'];
const VALID_METHODS: PaymentMethod[] = ['cash', 'jazzcash', 'easypaisa', 'bank'];
const VALID_RATE_SOURCES: VoiceRateSource[] = ['spoken', 'catalog', 'missing'];

interface CatalogContextEntry {
  nameUr?: string;
  nameEn?: string;
  unit?: string;
  cashRate?: number;
  creditRate?: number;
}

interface CustomerContextEntry {
  name?: string;
  phone?: string;
  normalizedPhone?: string;
}

function errorResponse(
  status: number,
  code: string,
  errorEn: string,
  errorUr: string
): NextResponse<VoiceKhataApiError> {
  return NextResponse.json(
    {
      error: errorEn,
      errorEn,
      errorUr,
      code,
    },
    { status }
  );
}

function normalizeAudioMime(rawType: string): string | null {
  const base = String(rawType || '')
    .split(';')[0]
    .trim()
    .toLowerCase();

  if (!base || base === 'application/octet-stream') {
    return 'audio/webm';
  }
  if (base === 'video/webm') {
    return 'audio/webm';
  }
  if (base === 'audio/x-m4a' || base === 'audio/m4a') {
    return 'audio/mp4';
  }

  const matched = ALLOWED_AUDIO_MIME_PREFIXES.find((prefix) => base === prefix);
  return matched || null;
}

function safeJsonArray<T>(raw: FormDataEntryValue | null, maxItems: number): T[] {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed.slice(0, maxItems) as T[]) : [];
  } catch {
    return [];
  }
}

function buildVoiceSystemPrompt(params: {
  mode: BusinessMode;
  language: Language;
  catalog: CatalogContextEntry[];
  customers: CustomerContextEntry[];
}): string {
  const { mode, language, catalog, customers } = params;

  const catalogJson = JSON.stringify(catalog);
  const customersJson = JSON.stringify(customers);

  return `You are "Voice Munshi" (وائس منشی), an expert Pakistani bookkeeping and agri-dealer voice assistant for HisabKitab Pro.

Listen carefully to the user's audio. The speaker may use Pakistani Urdu, Punjabi, Roman Urdu, English, or natural code-switching (e.g., "حاجی اکرم کا کھاتہ، 5 بوری ڈی اے پی اور 2 کلو چینی ادھار، 5000 نقد دیے", "Haji Akram nay 10 hazar wasooli di hai", "Bilal nu 3 pack oil te 2 kilo cheeni de do").

ACTIVE BUSINESS MODE: "${mode}"
PREFERRED UI LANGUAGE: "${language}"
SAVED ITEM CATALOG (JSON): ${catalogJson}
KNOWN CUSTOMERS (JSON): ${customersJson}

STRICT EXTRACTION RULES:
1. Determine "intent":
   - "create_invoice": Speaker is recording a sale, bill, khata entry, or supplying items/services (even if partially or fully paid).
   - "record_payment": Speaker is ONLY recording a payment / recovery ("wasooli", "وصولی", "پیسے دیے", "جمع کروائے", "ادائیگی کی", "bhej diye") against an existing account without selling new items.
   - "unknown": Audio is silent, unintelligible, or unrelated to billing/khata.
2. Transcribe accurately in "transcript", and write concise 1-sentence human summaries in BOTH "summaryUrdu" (natural Urdu script) and "summaryEnglish".
3. Customer matching:
   - Fuzzy-match the spoken customer name against KNOWN CUSTOMERS (handling Urdu script & Roman/Punjabi spelling variations like حاجی اکرم / Haji Akram / Akram).
   - If matched, set "customerName" to the known customer's name (or clean spoken name) and "matchedCustomerPhone" to their phone (normalized digits preferred). If not matched, set "matchedCustomerPhone" to null.
4. Item matching & dual-rate logic (for "create_invoice"):
   - Match each spoken item against SAVED ITEM CATALOG using fuzzy Urdu/English/Punjabi matching (e.g., "ڈی اے پی" -> DAP Fertilizer, "یوریا" -> Urea, "چینی" -> Sugar, "آٹا" -> Wheat Flour).
   - Use the catalog's unit if none was spoken (allowed units: shop=kg,pcs,box,pack; agri=bori,liter,bottle,acre; freelancer=hrs,project,milestone,pcs).
   - Rate selection:
     * If the speaker explicitly stated a unit rate/price, set "rate" to that number and "rateSource" to "spoken".
     * Otherwise, if matched in SAVED ITEM CATALOG:
       - When mode is "agri" AND "isCredit" is true (udhaar / harvest credit / فصل ادھار / کھاتہ), use catalog "creditRate" (fallback to "cashRate") and set "rateSource" to "catalog".
       - Otherwise use catalog "cashRate" and set "rateSource" to "catalog".
     * If neither spoken nor found in catalog, set "rate" to null and "rateSource" to "missing".
   - If speaker mentions a total price for a quantity (e.g. "2 bori DAP 25000 ki"), compute unit rate (12500) and set "rateSource" to "spoken".
5. Credit, Crop Season, Payments:
   - Set "isCredit" to true if the speaker mentions udhaar/ادھار/کھاتہ/فصل پر/credit, OR if items are supplied without full cash payment.
   - If mode is "agri", detect crop season if mentioned and map to one of: "wheat_rabi_2026", "cotton_kharif_2026", "rice_kharif_2026", "sugarcane_2026", "maize_2026", "other"; otherwise null.
   - Extract "paidAmount" (number, 0 if none spoken — convert Urdu/Punjabi number words like "paanch hazar" -> 5000, "das hazar" -> 10000, "dedh lakh" -> 150000).
   - Extract "paymentMethod": "jazzcash", "easypaisa", "bank", or default "cash".
   - Populate "missingFields" with any missing critical details (e.g., "customerName", "items", "itemRate:<itemName>", "paidAmount").

Return ONLY a valid JSON object matching the exact schema.`;
}

function sanitizeResponse(raw: unknown): VoiceKhataResponse {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  const rawIntent = String(obj.intent || 'unknown') as VoiceIntent;
  const intent: VoiceIntent = VALID_INTENTS.includes(rawIntent) ? rawIntent : 'unknown';

  const rawMethod = String(obj.paymentMethod || 'cash').toLowerCase() as PaymentMethod;
  const paymentMethod: PaymentMethod = VALID_METHODS.includes(rawMethod) ? rawMethod : 'cash';

  const rawItems = Array.isArray(obj.items) ? obj.items : [];
  const items: VoiceKhataItem[] = rawItems
    .map((entry): VoiceKhataItem | null => {
      if (!entry || typeof entry !== 'object') return null;
      const itemObj = entry as Record<string, unknown>;
      const name = String(itemObj.name || '').trim();
      if (!name) return null;

      const qtyNum = Number(itemObj.qty);
      const qty = Number.isFinite(qtyNum) && qtyNum > 0 ? qtyNum : 1;
      const unit = String(itemObj.unit || 'pcs').trim() || 'pcs';

      const rawRate = itemObj.rate;
      const rateNum = rawRate === null || rawRate === undefined || rawRate === '' ? null : Number(rawRate);
      const rate = rateNum !== null && Number.isFinite(rateNum) && rateNum >= 0 ? rateNum : null;

      const rawSource = String(itemObj.rateSource || '') as VoiceRateSource;
      let rateSource: VoiceRateSource = VALID_RATE_SOURCES.includes(rawSource)
        ? rawSource
        : rate === null || rate === 0
          ? 'missing'
          : 'catalog';
      if (rate === null || rate === 0) {
        rateSource = 'missing';
      }

      return { name, qty, unit, rate, rateSource };
    })
    .filter((i): i is VoiceKhataItem => i !== null);

  const paidRaw = Number(obj.paidAmount);
  const paidAmount = Number.isFinite(paidRaw) && paidRaw > 0 ? paidRaw : 0;

  const missingFields = Array.isArray(obj.missingFields)
    ? obj.missingFields.map((f) => String(f)).filter(Boolean)
    : [];

  return {
    intent,
    transcript: String(obj.transcript || '').trim(),
    summaryUrdu: String(obj.summaryUrdu || '').trim(),
    summaryEnglish: String(obj.summaryEnglish || '').trim(),
    customerName: String(obj.customerName || '').trim(),
    matchedCustomerPhone:
      typeof obj.matchedCustomerPhone === 'string' && obj.matchedCustomerPhone.trim()
        ? obj.matchedCustomerPhone.trim()
        : null,
    isCredit: Boolean(obj.isCredit),
    cropSeason:
      typeof obj.cropSeason === 'string' && obj.cropSeason.trim() ? obj.cropSeason.trim() : null,
    items,
    paidAmount,
    paymentMethod,
    notes: typeof obj.notes === 'string' && obj.notes.trim() ? obj.notes.trim() : null,
    missingFields,
  };
}

const GEMINI_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    intent: { type: 'STRING', enum: ['create_invoice', 'record_payment', 'unknown'] },
    transcript: { type: 'STRING' },
    summaryUrdu: { type: 'STRING' },
    summaryEnglish: { type: 'STRING' },
    customerName: { type: 'STRING' },
    matchedCustomerPhone: { type: 'STRING', nullable: true },
    isCredit: { type: 'BOOLEAN' },
    cropSeason: { type: 'STRING', nullable: true },
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          qty: { type: 'NUMBER' },
          unit: { type: 'STRING' },
          rate: { type: 'NUMBER', nullable: true },
          rateSource: { type: 'STRING', enum: ['spoken', 'catalog', 'missing'] },
        },
        required: ['name', 'qty', 'unit', 'rateSource'],
      },
    },
    paidAmount: { type: 'NUMBER' },
    paymentMethod: { type: 'STRING', enum: ['cash', 'jazzcash', 'easypaisa', 'bank'] },
    notes: { type: 'STRING', nullable: true },
    missingFields: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
  },
  required: [
    'intent',
    'transcript',
    'summaryUrdu',
    'summaryEnglish',
    'customerName',
    'isCredit',
    'items',
    'paidAmount',
    'paymentMethod',
    'missingFields',
  ],
};

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return errorResponse(
      503,
      'MISSING_API_KEY',
      'Voice Agent is not configured yet (missing GEMINI_API_KEY on server). Manual billing continues to work offline.',
      'وائس ایجنٹ ابھی سیٹ اپ نہیں ہے (سرور پر GEMINI_API_KEY موجود نہیں)۔ آپ مینول بلنگ آف لائن جاری رکھ سکتے ہیں۔'
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse(
      400,
      'INVALID_FORM_DATA',
      'Invalid request format. Expected multipart/form-data.',
      'غلط ریکویسٹ فارمیٹ۔ براہ کرم دوبارہ آواز ریکارڈ کریں۔'
    );
  }

  const audioEntry = formData.get('audio');
  if (!audioEntry || !(audioEntry instanceof Blob)) {
    return errorResponse(
      400,
      'MISSING_AUDIO',
      'No audio recording was provided.',
      'کوئی آڈیو ریکارڈنگ موصول نہیں ہوئی۔'
    );
  }

  if (audioEntry.size === 0) {
    return errorResponse(
      400,
      'EMPTY_AUDIO',
      'Audio recording is empty. Please speak clearly and try again.',
      'آڈیو خالی ہے۔ براہ کرم واضح آواز میں دوبارہ بولیں۔'
    );
  }

  if (audioEntry.size > MAX_AUDIO_BYTES) {
    return errorResponse(
      400,
      'AUDIO_TOO_LARGE',
      'Audio recording exceeds the 4 MB limit. Please keep recordings under 30 seconds.',
      'آڈیو فائل 4MB کی حد سے بڑی ہے۔ براہ کرم 30 سیکنڈ کے اندر بولیں۔'
    );
  }

  const mimeType = normalizeAudioMime(audioEntry.type);
  if (!mimeType) {
    return errorResponse(
      400,
      'UNSUPPORTED_AUDIO',
      `Unsupported audio format (${audioEntry.type || 'unknown'}).`,
      'یہ آڈیو فارمیٹ سپورٹ نہیں ہے۔ براہ کرم دوبارہ کوشش کریں۔'
    );
  }

  const rawMode = String(formData.get('mode') || 'shop');
  const mode: BusinessMode =
    rawMode === 'agri' || rawMode === 'freelancer' ? rawMode : 'shop';
  const rawLang = String(formData.get('language') || 'ur');
  const language: Language = rawLang === 'en' ? 'en' : 'ur';

  const catalog = safeJsonArray<CatalogContextEntry>(formData.get('catalog'), 80);
  const customers = safeJsonArray<CustomerContextEntry>(formData.get('customers'), 150);

  const arrayBuffer = await audioEntry.arrayBuffer();
  const base64Audio = Buffer.from(arrayBuffer).toString('base64');

  const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const fallbackModels = ['gemini-3.5-flash-lite', 'gemini-flash-latest'];
  const candidateModels = [
    primaryModel,
    ...fallbackModels.filter((m) => m !== primaryModel),
  ];

  const promptText = buildVoiceSystemPrompt({ mode, language, catalog, customers });
  const requestBody = JSON.stringify({
    contents: [
      {
        role: 'user',
        parts: [
          { text: promptText },
          {
            inlineData: {
              mimeType,
              data: base64Audio,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: GEMINI_RESPONSE_SCHEMA,
    },
  });

  try {
    let geminiRes: Response | null = null;
    for (const model of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent`;

      geminiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: requestBody,
      });

      // If this model is deprecated/unavailable for new keys (404), try the next fallback model
      if (geminiRes.status === 404) {
        console.warn(`Gemini model "${model}" returned 404; trying fallback model...`);
        continue;
      }
      break;
    }

    if (!geminiRes || !geminiRes.ok) {
      const errBody = geminiRes ? await geminiRes.text().catch(() => '') : '';
      console.error('Gemini API error:', geminiRes?.status, errBody.slice(0, 400));
      return errorResponse(
        502,
        'GEMINI_UPSTREAM_ERROR',
        'Voice service temporarily unavailable. Please try again or enter manually.',
        'وائس سروس اس وقت دستیاب نہیں ہے۔ براہ کرم دوبارہ کوشش کریں یا مینول درج کریں۔'
      );
    }

    const geminiJson = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const rawText = geminiJson.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return errorResponse(
        502,
        'GEMINI_EMPTY_RESPONSE',
        'Could not understand the audio recording. Please speak clearly and try again.',
        'آواز سمجھ نہیں آ سکی۔ براہ کرم واضح آواز میں دوبارہ بولیں۔'
      );
    }

    let parsedPayload: unknown;
    try {
      parsedPayload = JSON.parse(rawText);
    } catch {
      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      parsedPayload = JSON.parse(cleaned);
    }

    const normalized = sanitizeResponse(parsedPayload);
    return NextResponse.json(normalized, { status: 200 });
  } catch (err) {
    console.error('Voice Khata route error:', err);
    return errorResponse(
      500,
      'VOICE_PARSE_FAILED',
      'Unexpected error while processing audio. Please try again or continue manually.',
      'آڈیو پروسیس کرتے وقت خرابی پیش آئی۔ براہ کرم دوبارہ کوشش کریں یا مینول بل بنائیں۔'
    );
  }
}
