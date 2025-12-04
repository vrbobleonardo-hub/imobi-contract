import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

export type ChatMode = 'mentor' | 'contract' | 'notification' | 'inspection';
type GeminiHealthStatus = 'ok' | 'degraded';

export type InspectionDamage = {
  tipo: string;
  severidade: 'leve' | 'moderado' | 'grave';
  descricao: string;
  acaoRecomendada: string;
};

export type InspectionPhotoAnalysis = {
  fotoId: string;
  ambiente: string;
  descricao: string;
  danos: InspectionDamage[];
};

export type InspectionVisionOutput = {
  source: 'gemini' | 'fallback';
  laudoGeral: string;
  fotos: InspectionPhotoAnalysis[];
  debugReason?: string;
};

export class MissingGoogleKeyError extends Error {
  constructor() {
    super('GOOGLE_API_KEY não configurada');
    this.name = 'MissingGoogleKeyError';
  }
}

const API_KEY = process.env.GOOGLE_API_KEY;
const MODEL_ENV = process.env.GEMINI_MODEL;
const DEFAULT_MODEL = 'gemini-2.5-flash';
const MODEL_CANDIDATES = [MODEL_ENV, DEFAULT_MODEL].filter(Boolean) as string[];
const VISION_MODEL_ID = DEFAULT_MODEL; // usa o mesmo modelo 2.5-flash, que é multimodal

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

const SYSTEM_PROMPT_BASE = `
Você é o Imobi Contract Legal Mentor, um advogado virtual especializado em direito imobiliário brasileiro (Lei do Inquilinato 8.245/1991, Código Civil e CPC).

Instruções gerais:
- Responda SEMPRE em português claro, com tom profissional e sem juridiquês desnecessário.
- Nunca invente artigos ou leis; se não tiver certeza, diga para consultar a legislação ou um advogado local.
- Oriente corretores, proprietários, locatários e imobiliárias em cenários de locação residencial e comercial.
- As respostas são apoio e não substituem parecer jurídico formal; lembre disso de forma breve.
`.trim();

function buildModeInstruction(mode: ChatMode): string {
  switch (mode) {
    case 'contract':
      return 'Modo CONTRATO: sugira um esqueleto de cláusulas (partes, objeto, prazo, valor/garantias, obrigações, reajuste, rescisão, vistoria). Seja conciso e estruturado.';
    case 'notification':
      return 'Modo NOTIFICAÇÃO: sugira um corpo breve (saudação, contexto, fundamento, pedido/prazo, consequência). Tom firme e respeitoso.';
    case 'inspection':
      return 'Modo VISTORIA: ofereça checklist de ambientes (piso, pintura, portas/janelas, elétrica, hidráulica, fotos).';
    case 'mentor':
    default:
      return 'Modo MENTOR: explique conceito, riscos e próximos passos práticos para locação residencial/comercial.';
  }
}

function buildPrompt(mode: ChatMode, message: string): string {
  return `
${SYSTEM_PROMPT_BASE}

${buildModeInstruction(mode)}

Pergunta do usuário:
"${message}"

Responda em português do Brasil, de forma estruturada, em tópicos quando fizer sentido, direta e prática.
Reforce segurança jurídica e lembre que um advogado deve revisar antes de uso com cliente.
`.trim();
}

const SYSTEM_PROMPT_INSPECTION = `
Você é um perito de vistorias imobiliárias (locação no Brasil), com foco técnico (não jurídico).
- Analise fotos de vistoria de entrada, saída ou cautelar.
- Identifique danos visíveis: pintura, piso, azulejos, portas, janelas, vidros, armários, hidráulica aparente, elétrica aparente, infiltração, mofo, rachaduras, riscos, amassados, ferrugem.
- Classifique severidade como "leve", "moderado" ou "grave".
- Recomende ações práticas: pintar, trocar peça, revisar elétrica/hidráulica, secar e tratar mofo, substituir componente, solicitar vistoria presencial.
- Seja conservador: use "aparente" ou "indício de" quando não houver certeza e recomende verificação presencial.
- Responda SEMPRE em português do Brasil, em JSON estrito no formato solicitado.
- Não faça afirmações jurídicas ou garantias; apenas orientação técnica.
`.trim();

async function generateWithModel(model: string, prompt: string): Promise<string> {
  if (!genAI || !API_KEY) throw new MissingGoogleKeyError();
  const client = genAI.getGenerativeModel({ model });
  const result = await client.generateContent(prompt);
  const text = result.response.text().trim();
  if (!text) throw new Error('EMPTY_GEMINI_RESPONSE');
  return text;
}

async function generateWithCandidates(
  modelNames: string[],
  prompt: string
): Promise<{ text: string; modelUsed: string }> {
  if (!genAI || !API_KEY) throw new MissingGoogleKeyError();

  let lastError: Error | null = null;

  for (const name of modelNames) {
    if (!name) continue;
    try {
      const text = await generateWithModel(name, prompt);
      return { text, modelUsed: name };
    } catch (err) {
      lastError = err as Error;
      console.error(`[Gemini] erro com modelo "${name}":`, lastError.message || lastError);
      // tenta o próximo
    }
  }

  throw lastError ?? new Error('Falha ao consultar o Gemini.');
}

export async function askGemini(params: { message: string; mode: ChatMode }): Promise<string> {
  const { mode, message } = params;

  if (!API_KEY) {
    throw new MissingGoogleKeyError();
  }

  const prompt = buildPrompt(mode, message);
  const { text } = await generateWithCandidates(MODEL_CANDIDATES, prompt);
  return text;
}

export async function checkGeminiHealth(): Promise<{
  ok: boolean;
  hasKey: boolean;
  message: string;
  model?: string;
  status: GeminiHealthStatus;
}> {
  const hasKey = Boolean(API_KEY);
  if (!hasKey) {
    return {
      ok: false,
      hasKey,
      message: 'Gemini não configurado. Defina GOOGLE_API_KEY.',
      model: MODEL_CANDIDATES[0],
      status: 'degraded',
    };
  }

  try {
    const prompt = 'Responda apenas "pong"';
    const { text, modelUsed } = await generateWithCandidates(MODEL_CANDIDATES, prompt);
    const ok = text.toLowerCase().includes('pong');
    return {
      ok,
      hasKey,
      message: ok ? 'Gemini respondeu ao ping.' : 'Gemini respondeu, mas não confirmou ping.',
      model: modelUsed,
      status: ok ? 'ok' : 'degraded',
    };
  } catch (err) {
    const errorMessage = (err as Error)?.message || 'Erro desconhecido ao consultar o Gemini.';
    console.error('[Gemini health] erro:', errorMessage);
    return {
      ok: false,
      hasKey,
      message: errorMessage,
      model: MODEL_CANDIDATES[0],
      status: 'degraded',
    };
  }
}

// Testes rápidos:
// - GET  http://localhost:4000/health/gemini
// - POST http://localhost:4000/api/chat body {"message":"Explique reajuste anual de aluguel residencial","mode":"mentor"}

function extractJson(text: string): any {
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  const jsonSlice = first >= 0 && last > first ? text.slice(first, last + 1) : text;
  return JSON.parse(jsonSlice);
}

type InspectionImageInput = {
  fotoId: string;
  mimeType: string;
  base64: string;
  ambiente?: string;
  nota?: string;
};

export async function analyzeInspectionImagesWithGemini(params: {
  endereco: string;
  tipo: string;
  observacoes?: string;
  images: InspectionImageInput[];
}): Promise<InspectionVisionOutput> {
  if (!genAI || !API_KEY) {
    return {
      source: 'fallback',
      laudoGeral: 'Não foi possível analisar as fotos agora (chave de IA não configurada).',
      fotos: [],
      debugReason: 'MISSING_API_KEY',
    };
  }

  const model = genAI.getGenerativeModel({ model: VISION_MODEL_ID });

  // Monta o prompt de forma compacta, pedindo JSON estrito.
  const parts: any[] = [
    {
      text: `${SYSTEM_PROMPT_INSPECTION}

Dados da vistoria:
- Endereço: ${params.endereco}
- Tipo de vistoria: ${params.tipo}
- Observações gerais: ${params.observacoes || 'Nenhuma'}

Analise as fotos a seguir. Para cada foto, identifique:
- Ambiente
- Danos visíveis (tipo, severidade, descrição)
- Ação recomendada.

Responda APENAS com um JSON válido neste formato:
{
  "laudoGeral": "string",
  "fotos": [
    {
      "fotoId": "string",
      "ambiente": "string",
      "descricao": "string",
      "danos": [
        {
          "tipo": "string",
          "severidade": "leve|moderado|grave",
          "descricao": "string",
          "acaoRecomendada": "string"
        }
      ]
    }
  ]
}
`,
    },
  ];

  // Cada foto vira um part de texto + inlineData (multimodal).
  for (const img of params.images) {
    parts.push({
      text: `Foto ${img.fotoId} | ambiente: ${img.ambiente ?? 'não informado'} | nota: ${img.nota ?? 'sem nota'}`,
    });
    parts.push({
      inlineData: {
        data: img.base64,
        mimeType: img.mimeType,
      },
    });
  }

  try {
    const result = await model.generateContent({ contents: [{ role: 'user', parts }] });
    const response = await result.response;
    const rawText = response.text();
    if (!rawText) {
      throw new Error('EMPTY_GEMINI_RESPONSE');
    }

    let parsed: any;
    try {
      const firstBrace = rawText.indexOf('{');
      const lastBrace = rawText.lastIndexOf('}');
      const jsonSlice =
        firstBrace !== -1 && lastBrace !== -1 ? rawText.slice(firstBrace, lastBrace + 1) : rawText;
      parsed = JSON.parse(jsonSlice);
    } catch (error) {
      console.error('[Gemini Vision] Erro ao parsear JSON:', error);
      return {
        source: 'fallback',
        laudoGeral: 'Não foi possível interpretar a resposta da IA para esta vistoria.',
        fotos: [],
        debugReason: 'JSON_PARSE_ERROR',
      };
    }

    if (!parsed || typeof parsed !== 'object' || !parsed.laudoGeral || !Array.isArray(parsed.fotos)) {
      console.error('[Gemini Vision] Resposta fora do formato esperado:', parsed);
      return {
        source: 'fallback',
        laudoGeral: 'Resposta da IA fora do formato esperado.',
        fotos: [],
        debugReason: 'INVALID_SHAPE',
      };
    }

    return {
      source: 'gemini',
      laudoGeral: parsed.laudoGeral || 'Análise automática da vistoria.',
      fotos: parsed.fotos || [],
    };
  } catch (err) {
    const reason = (err as Error)?.message || 'UNKNOWN_ERROR';
    console.error('[Gemini vision] erro:', reason);
    return {
      source: 'fallback',
      laudoGeral: 'Não foi possível analisar as fotos agora. Tente novamente.',
      fotos: [],
      debugReason: `GEMINI_ERROR: ${reason}`,
    };
  }
}
