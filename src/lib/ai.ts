import type { QuestionOrigin } from '../types';
import type { RegenerateOptions } from '../screens/RegenerateQuestionDialog';
import { isSingleQuestion, MIN_QUESTION_WORDS, splitWords } from './game';
import { pickLocalQuestion } from '../data/questions';

export interface LlmConfig {
  apiUrl: string;
  model: string;
  apiKey?: string;
}

function defaultEnv(): Record<string, string | undefined> {
  return typeof import.meta !== 'undefined' && import.meta.env
    ? (import.meta.env as Record<string, string | undefined>)
    : {};
}

export function getLlmConfig(
  env?: Record<string, string | undefined>,
): LlmConfig | null {
  const e = env ?? defaultEnv();
  const disabled = (e.LLM_DISABLED ?? '').trim().toLowerCase();
  if (disabled === '1' || disabled === 'true') return null;

  const apiUrl = (e.LLM_API_URL ?? '').trim();
  const model = (e.LLM_MODEL ?? e.LLMP_MODEL ?? '').trim();
  if (!apiUrl || !model) return null;

  const apiKey = (e.LLM_API_KEY ?? '').trim() || undefined;
  return apiKey ? { apiUrl, model, apiKey } : { apiUrl, model };
}

export function isLlmEnabled(env?: Record<string, string | undefined>): boolean {
  return getLlmConfig(env) !== null;
}

let activeAiCount = 0;
const aiListeners = new Set<() => void>();

function bumpAiCount(delta: number) {
  activeAiCount = Math.max(0, activeAiCount + delta);
  aiListeners.forEach((fn) => fn());
}

export function subscribeAiGenerating(listener: () => void): () => void {
  aiListeners.add(listener);
  return () => {
    aiListeners.delete(listener);
  };
}

export function getAiGenerating(): boolean {
  return activeAiCount > 0;
}

/** Palavra = trecho entre espaços; a vírgula fica grudada na palavra (igual a splitWords). */
const WORD_RULE = [
  '- A pergunta é UMA frase só, com um único "?" no final. Nunca junte duas perguntas (errado: "Quem venceu em 2024? Quem foi?").',
  '- Vírgulas são permitidas e contam como parte da palavra anterior: em "leite, ovos, farinha e manteiga" são 5 palavras ("leite,", "ovos,", "farinha", "e", "manteiga").',
].join('\n');

const SYSTEM_PROMPT = [
  'Você cria perguntas de trivia divertidas em português do Brasil (pt-BR) para um jogo de sofá onde as palavras da pergunta são reveladas uma por uma.',
  'Regras obrigatórias:',
  `- Crie EXATAMENTE 1 pergunta com ${MIN_QUESTION_WORDS} a 18 palavras, terminando com "?".`,
  '- Cada palavra da pergunta deve ser curta (no máximo 14 caracteres).',
  WORD_RULE,
  '- A resposta deve ser concisa (1 a 3 palavras), clara, sem ambiguidade e NÃO pode aparecer na pergunta.',
  '- Responda SOMENTE com JSON válido no formato: {"question": "...", "answer": "..."}',
].join('\n');

const BATCH_SYSTEM_PROMPT = [
  'Você cria perguntas de trivia divertidas em português do Brasil (pt-BR) para um jogo de sofá onde as palavras da pergunta são reveladas uma por uma.',
  'Regras obrigatórias para CADA pergunta:',
  `- Entre ${MIN_QUESTION_WORDS} e 18 palavras, terminando com "?".`,
  '- Cada palavra deve ser curta (no máximo 14 caracteres).',
  WORD_RULE,
  '- A resposta deve ser concisa (1 a 3 palavras), clara, sem ambiguidade e NÃO pode aparecer na pergunta.',
  '- Todas as perguntas do array devem ser distintas entre si.',
  '- Responda SOMENTE com um array JSON válido no formato: [{"question": "...", "answer": "..."}]',
].join('\n');

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function buildUserPrompt(theme?: string, exclude?: string[]): string {
  const parts: string[] = [];
  if (theme?.trim()) {
    parts.push(`Tema desejado: ${theme.trim()}.`);
  } else {
    parts.push('Escolha um tema variado e popular no Brasil.');
  }
  const recent = (exclude ?? []).slice(-15);
  if (recent.length > 0) {
    parts.push(`Não repita nem copie estas perguntas recentes:\n- ${recent.join('\n- ')}`);
  }
  parts.push('Retorne apenas o JSON.');
  return parts.join('\n\n');
}

function buildBatchUserPrompt(count: number, theme?: string, exclude?: string[]): string {
  const parts: string[] = [
    theme?.trim()
      ? `Crie exatamente ${count} perguntas distintas sobre o tema: ${theme.trim()}.`
      : `Crie exatamente ${count} perguntas distintas com temas variados e populares no Brasil.`,
  ];
  const recent = (exclude ?? []).slice(-20);
  if (recent.length > 0) {
    parts.push(`Não repita nem copie nenhuma destas perguntas:\n- ${recent.join('\n- ')}`);
  }
  parts.push('Retorne apenas o array JSON.');
  return parts.join('\n\n');
}

function stripThinkingAndFences(content: string): string {
  return content
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function parseJsonObject(content: string): { question?: unknown; answer?: unknown } | null {
  const cleaned = stripThinkingAndFences(content);
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as {
      question?: unknown;
      answer?: unknown;
    };
  } catch {
    return null;
  }
}

function parseJsonArray(content: string): Array<{ question?: unknown; answer?: unknown }> {
  const cleaned = stripThinkingAndFences(content);
  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start === -1 || end <= start) return [];
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as unknown;
    return Array.isArray(parsed)
      ? (parsed as Array<{ question?: unknown; answer?: unknown }>)
      : [];
  } catch {
    return [];
  }
}

function validatePair(raw: { question?: unknown; answer?: unknown } | null): { question: string; answer: string } | null {
  if (
    !raw ||
    typeof raw.question !== 'string' ||
    splitWords(raw.question).length < MIN_QUESTION_WORDS ||
    !isSingleQuestion(raw.question) ||
    typeof raw.answer !== 'string' ||
    raw.answer.trim().length === 0
  ) {
    return null;
  }
  const question = raw.question.trim();
  const answer = raw.answer.trim();
  const normQ = normalize(question);
  const normA = normalize(answer);
  if (normA.length >= 3 && normQ.includes(normA)) {
    return null;
  }
  return { question, answer };
}

function endpointFor(cfg: LlmConfig): string {
  return /\/chat\/completions\/?$/i.test(cfg.apiUrl)
    ? cfg.apiUrl
    : `${cfg.apiUrl.replace(/\/+$/, '')}/chat/completions`;
}

function headersFor(cfg: LlmConfig): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}),
  };
}

async function fetchSingleAiQuestion(
  cfg: LlmConfig,
  opts?: { theme?: string; exclude?: string[] },
): Promise<{ question: string; answer: string; source: 'ai' } | null> {
  const endpoint = endpointFor(cfg);
  const headers = headersFor(cfg);

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.9,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: buildUserPrompt(opts?.theme, opts?.exclude) },
          ],
        }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) return null;

      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: unknown } }>;
      };
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== 'string') continue;

      const valid = validatePair(parseJsonObject(content));
      if (valid) return { ...valid, source: 'ai' };
    } catch {
      return null;
    }
  }
  return null;
}

export async function generateQuestion(opts?: {
  theme?: string;
  exclude?: string[];
}): Promise<{ id?: string; question: string; answer: string; source: QuestionOrigin }> {
  const fallback = () => {
    const q = pickLocalQuestion(opts);
    return {
      id: q.id,
      question: q.question,
      answer: q.answer,
      source: 'bank' as const,
    };
  };

  const cfg = getLlmConfig();
  if (!cfg) return fallback();

  bumpAiCount(1);
  try {
    const ai = await fetchSingleAiQuestion(cfg, opts);
    return ai ?? fallback();
  } finally {
    bumpAiCount(-1);
  }
}

export async function generateQuestionsBatch(
  count: number,
  opts?: { theme?: string; exclude?: string[] },
): Promise<Array<{ question: string; answer: string; source: QuestionOrigin }>> {
  if (count <= 0) return [];
  if (count === 1) {
    const single = await generateQuestion(opts);
    return [{ question: single.question, answer: single.answer, source: single.source }];
  }

  const pickDistinctLocal = (needed: number, excludeList: string[]) => {
    const out: Array<{ question: string; answer: string; source: QuestionOrigin }> = [];
    const seen = [...excludeList];
    for (let i = 0; i < needed; i++) {
      const q = pickLocalQuestion({ theme: opts?.theme, exclude: seen });
      seen.push(q.id, q.question);
      out.push({ question: q.question, answer: q.answer, source: 'bank' });
    }
    return out;
  };

  const cfg = getLlmConfig();
  if (!cfg) {
    return pickDistinctLocal(count, opts?.exclude ?? []);
  }

  bumpAiCount(1);
  try {
    const results: Array<{ question: string; answer: string; source: QuestionOrigin }> = [];
    const seenNorm = new Set((opts?.exclude ?? []).map(normalize));
    const excludeSoFar = [...(opts?.exclude ?? [])];

    try {
      const res = await fetch(endpointFor(cfg), {
        method: 'POST',
        headers: headersFor(cfg),
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.9,
          messages: [
            { role: 'system', content: BATCH_SYSTEM_PROMPT },
            { role: 'user', content: buildBatchUserPrompt(count, opts?.theme, excludeSoFar) },
          ],
        }),
        signal: AbortSignal.timeout(45_000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: unknown } }>;
        };
        const content = data?.choices?.[0]?.message?.content;
        if (typeof content === 'string') {
          for (const raw of parseJsonArray(content)) {
            if (results.length >= count) break;
            const valid = validatePair(raw);
            if (!valid) continue;
            const key = normalize(valid.question);
            if (seenNorm.has(key)) continue;
            seenNorm.add(key);
            excludeSoFar.push(valid.question);
            results.push({ ...valid, source: 'ai' });
          }
        }
      }
    } catch {
      // Fall through to single-item top-up / local fallback.
    }

    while (results.length < count) {
      const extra = await fetchSingleAiQuestion(cfg, { theme: opts?.theme, exclude: excludeSoFar });
      if (extra && !seenNorm.has(normalize(extra.question))) {
        seenNorm.add(normalize(extra.question));
        excludeSoFar.push(extra.question);
        results.push(extra);
      } else {
        const [local] = pickDistinctLocal(1, excludeSoFar);
        seenNorm.add(normalize(local.question));
        excludeSoFar.push(local.question);
        results.push(local);
      }
    }

    return results;
  } finally {
    bumpAiCount(-1);
  }
}

const CUSTOM_SYSTEM_PROMPT = [
  'Você cria perguntas de trivia divertidas em português do Brasil (pt-BR) para um jogo de sofá onde as palavras da pergunta são reveladas uma por uma.',
  'Regras obrigatórias:',
  '- Crie EXATAMENTE 1 pergunta terminando com "?", com o número de palavras pedido.',
  '- Cada palavra da pergunta deve ser curta (no máximo 14 caracteres).',
  WORD_RULE,
  '- A resposta deve ser concisa (1 a 3 palavras), clara, sem ambiguidade e NÃO pode aparecer na pergunta.',
  '- Responda SOMENTE com JSON válido no formato: {"question": "...", "answer": "..."}',
].join('\n');

const DIFFICULTY_TEXT: Record<RegenerateOptions['difficulty'], string> = {
  easier: 'Deixe a pergunta MAIS FÁCIL.',
  same: 'Mantenha a mesma dificuldade.',
  harder: 'Deixe a pergunta MAIS DIFÍCIL.',
};

function buildCustomUserPrompt(current: { question: string; answer: string }, o: RegenerateOptions, exclude: string[]): string {
  const parts: string[] = [];
  if (o.mode === 'tweak') {
    parts.push(`Reescreva esta pergunta mantendo a mesma ideia:\nPergunta: ${current.question}\nResposta: ${current.answer}`);
    parts.push(o.keepAnswer ? `A resposta deve continuar sendo exatamente: ${current.answer}.` : 'A resposta pode mudar.');
  } else {
    parts.push(o.theme.trim() ? `Crie uma pergunta nova sobre o tema: ${o.theme.trim()}.` : 'Crie uma pergunta nova com tema variado e popular no Brasil.');
    parts.push(`Não repita nem copie estas perguntas:\n- ${[current.question, ...exclude.slice(-15)].join('\n- ')}`);
  }
  parts.push(
    `A pergunta DEVE ter EXATAMENTE ${o.targetWords} palavras (conte cada palavra separada por espaço).` +
      (o.mode === 'tweak'
        ? ` A atual tem ${splitWords(current.question).length}: acrescente ou remova detalhes para chegar a ${o.targetWords}.`
        : ''),
  );
  parts.push(DIFFICULTY_TEXT[o.difficulty]);
  if (o.instructions.trim()) parts.push(`Instrução extra: ${o.instructions.trim()}`);
  parts.push('Retorne apenas o JSON.');
  return parts.join('\n\n');
}

/** Gera uma sugestão a partir das opções do modal. Lança erro se a IA falhar. */
export async function generateCustomQuestion(input: {
  current: { question: string; answer: string };
  options: RegenerateOptions;
  exclude?: string[];
}): Promise<{ question: string; answer: string }> {
  const cfg = getLlmConfig();
  if (!cfg) throw new Error('IA desativada');
  const { current, options } = input;

  // ponytail: tolerância de ±1 palavra; LLMs contam mal, então reenviamos com a contagem real.
  const messages: Array<{ role: string; content: string }> = [
    { role: 'system', content: CUSTOM_SYSTEM_PROMPT },
    { role: 'user', content: buildCustomUserPrompt(current, options, input.exclude ?? []) },
  ];
  let best: { question: string; answer: string; diff: number } | null = null;

  bumpAiCount(1);
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(endpointFor(cfg), {
        method: 'POST',
        headers: headersFor(cfg),
        body: JSON.stringify({ model: cfg.model, temperature: 0.9, messages }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { choices?: Array<{ message?: { content?: unknown } }> };
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== 'string') continue;
      const valid = validatePair(parseJsonObject(content));
      if (!valid) continue;
      if (options.mode === 'tweak' && options.keepAnswer) valid.answer = current.answer;

      const count = splitWords(valid.question).length;
      const diff = Math.abs(count - options.targetWords);
      if (diff <= 1) return valid;
      if (!best || diff < best.diff) best = { ...valid, diff };
      messages.push(
        { role: 'assistant', content },
        {
          role: 'user',
          content: `Essa pergunta tem ${count} palavras, mas precisa ter EXATAMENTE ${options.targetWords}. Reescreva ${count < options.targetWords ? 'com mais detalhes' : 'mais curta'}. Retorne apenas o JSON.`,
        },
      );
    }
    if (best) return { question: best.question, answer: best.answer };
    throw new Error('Resposta inválida da IA');
  } finally {
    bumpAiCount(-1);
  }
}
