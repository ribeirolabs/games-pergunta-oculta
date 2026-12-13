import { useEffect, useState, type ReactNode, type SVGProps } from 'react';
import { cn } from '../lib/cn';
import { isSingleQuestion, MIN_QUESTION_WORDS, splitWords } from '../lib/game';
import { Button } from '../components/Button';
import { CheckIcon, CloseIcon, PencilIcon, RefreshIcon, SparkleIcon } from '../components/icons';

/* ---------- Tipos ---------- */

export type RegenerateMode = 'tweak' | 'new';
export type Difficulty = 'easier' | 'same' | 'harder';

/** O que a UI manda para a IA. */
export type RegenerateOptions =
  | {
      mode: 'tweak';
      /** Quantidade de palavras desejada (aproximada). */
      targetWords: number;
      difficulty: Difficulty;
      /** Manter a mesma resposta da pergunta atual. */
      keepAnswer: boolean;
      instructions: string;
    }
  | {
      mode: 'new';
      /** Texto livre; vazio = qualquer tema. */
      theme: string;
      targetWords: number;
      difficulty: Difficulty;
      instructions: string;
    };

export interface QuestionDraft {
  question: string;
  answer: string;
}

export interface RegenerateQuestionDialogProps {
  /** Rodada da pergunta que está sendo trocada (só para o rótulo). */
  round: number;
  current: QuestionDraft;
  /** 'idle' = escolhendo opções; 'generating' = esperando a IA; 'suggestion' = sugestão pronta. */
  status: 'idle' | 'generating' | 'suggestion';
  suggestion?: QuestionDraft | null;
  /** Erro da IA, mostrado na área da sugestão. */
  error?: string | null;
  initialMode?: RegenerateMode;
  /** `current` é a pergunta atual, já com as edições manuais do apresentador. */
  onGenerate: (options: RegenerateOptions, current: QuestionDraft) => void;
  /** De onde veio a sugestão mostrada: muda o rótulo e o botão de "de novo". Padrão: 'ai'. */
  suggestionSource?: 'ai' | 'bank';
  /** False = esconde as abas e opções de IA; o modal fica só com edição manual e sorteio do banco. Padrão: true. */
  aiEnabled?: boolean;
  /** Sorteia uma pergunta do banco local como sugestão. Sem ele, o botão "Sortear" não aparece. */
  onDraw?: () => void;
  /** Substitui a pergunta e fecha. `source`: 'manual' se o apresentador editou o texto. */
  onAccept: (next: QuestionDraft, source: 'ai' | 'bank' | 'manual') => void;
  onClose: () => void;
  /** Chamado ao trocar de aba: descarte a sugestão anterior (volte status para 'idle'). */
  onDiscardSuggestion?: () => void;
}

/* ---------- Ícones locais ---------- */

const SlidersIcon = ({ size = 26, ...rest }: { size?: number } & SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" aria-hidden="true" {...rest}>
    <path d="M4 7 H14 M18 7 H20 M4 17 H6 M10 17 H20" />
    <circle cx="16" cy="7" r="2.5" />
    <circle cx="8" cy="17" r="2.5" />
  </svg>
);

const SpinnerIcon = ({ size = 26 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden="true" className="animate-spin">
    <path d="M12 3 A9 9 0 1 1 3 12" />
  </svg>
);

/* ---------- Peças ---------- */

const MIN_WORDS = MIN_QUESTION_WORDS;
const MAX_WORDS = 25;

const DIFFICULTIES: Array<{ value: Difficulty; label: string }> = [
  { value: 'easier', label: 'Mais fácil' },
  { value: 'same', label: 'Igual' },
  { value: 'harder', label: 'Mais difícil' },
];

const fieldClass =
  'h-[52px] rounded-2xl border-4 border-ink bg-well px-4 font-body font-black text-white outline-none placeholder:font-extrabold placeholder:text-muted/70 focus:border-brand-cyan';

function Label({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="text-[17px] font-black text-muted">
      {children}
    </label>
  );
}

function selectedStyle(selected: boolean) {
  return selected ? 'bg-brand-yellow text-well shadow-sticker-xs' : 'bg-well text-white';
}

function isComplete(d: QuestionDraft) {
  return splitWords(d.question).length >= MIN_QUESTION_WORDS && isSingleQuestion(d.question) && d.answer.trim() !== '';
}

/** Campos de edição manual (pergunta + resposta). */
function DraftFields({ id, value, onChange }: { id: string; value: QuestionDraft; onChange: (d: QuestionDraft) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <textarea
        id={`${id}-q`}
        aria-label="Pergunta"
        rows={2}
        autoFocus
        value={value.question}
        onChange={(e) => onChange({ ...value, question: e.target.value })}
        className={cn(fieldClass, 'h-auto resize-none py-2 text-[19px] leading-[1.3]')}
      />
      <div className="flex items-center gap-3">
        <label htmlFor={`${id}-a`} className="text-[17px] font-black text-muted">
          Resposta
        </label>
        <input
          id={`${id}-a`}
          value={value.answer}
          onChange={(e) => onChange({ ...value, answer: e.target.value })}
          className={cn(fieldClass, 'h-11 flex-1 text-[17px] text-brand-yellow')}
        />
        <span className={cn('text-[17px] font-black', splitWords(value.question).length < MIN_QUESTION_WORDS ? 'text-brand-red' : 'text-muted')}>
          {splitWords(value.question).length} palavras{splitWords(value.question).length < MIN_QUESTION_WORDS && ` (mín. ${MIN_QUESTION_WORDS})`}
        </span>
        {!isSingleQuestion(value.question) && <span className="text-[17px] font-black text-brand-red">· um só &quot;?&quot;, no final</span>}
      </div>
    </div>
  );
}

function EditToggle({ editing, onClick }: { editing: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={editing}
      className="flex cursor-pointer items-center gap-1.5 rounded-xl border-[3px] border-ink bg-well px-3 py-1 font-body text-[15px] font-black text-brand-yellow"
    >
      <PencilIcon size={14} />
      {editing ? 'Pronto' : 'Editar'}
    </button>
  );
}

/* ---------- Componente ---------- */

/**
 * Modal "Gerar outra pergunta" (880 px de largura, sticker style).
 * Usado na tela de revisão (QuestionReviewScreen → "Gerar outra") e no Painel do apresentador
 * (próxima pergunta → "Gerar outra"). Renderize dentro de RegenerateQuestionOverlay para ter o fundo escurecido.
 */
export function RegenerateQuestionDialog(props: RegenerateQuestionDialogProps) {
  const { status } = props;
  const aiEnabled = props.aiEnabled ?? true;
  const suggestionSource = props.suggestionSource ?? 'ai';
  const [current, setCurrent] = useState<QuestionDraft>(props.current);
  const [editingCurrent, setEditingCurrent] = useState(false);
  const currentEdited = current.question !== props.current.question || current.answer !== props.current.answer;
  const currentWords = splitWords(current.question).length;

  // Cópia editável da sugestão: reinicia sempre que a IA manda uma nova.
  const [suggestion, setSuggestion] = useState<QuestionDraft | null>(props.suggestion ?? null);
  const [editingSuggestion, setEditingSuggestion] = useState(false);
  useEffect(() => {
    setSuggestion(props.suggestion ?? null);
    setEditingSuggestion(false);
  }, [props.suggestion]);

  const [mode, setMode] = useState<RegenerateMode>(props.initialMode ?? 'tweak');
  const [tweakWords, setTweakWords] = useState(() => Math.max(MIN_WORDS, Math.min(MAX_WORDS, currentWords + 5)));
  const [newWords, setNewWords] = useState(10);
  const [difficulty, setDifficulty] = useState<Difficulty>('same');
  const [keepAnswer, setKeepAnswer] = useState(true);
  const [theme, setTheme] = useState('');
  const [instructions, setInstructions] = useState('');

  const words = mode === 'tweak' ? tweakWords : newWords;
  const setWords = mode === 'tweak' ? setTweakWords : setNewWords;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.key === 'Escape' && tag !== 'INPUT' && tag !== 'TEXTAREA') props.onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [props.onClose]);

  function switchMode(m: RegenerateMode) {
    if (m === mode) return;
    setMode(m);
    props.onDiscardSuggestion?.();
  }

  function generate() {
    setEditingCurrent(false);
    props.onGenerate(
      mode === 'tweak'
        ? { mode, targetWords: words, difficulty, keepAnswer, instructions: instructions.trim() }
        : { mode, theme: theme.trim(), targetWords: words, difficulty, instructions: instructions.trim() },
      { question: current.question.trim(), answer: current.answer.trim() },
    );
  }

  const suggestionWords = suggestion ? splitWords(suggestion.question).length : 0;
  const meta =
    mode === 'tweak'
      ? `${currentWords} → ${suggestionWords} palavras${keepAnswer ? ' · mesma resposta' : ''}`
      : `${suggestionWords} palavras · tema: ${theme.trim() || 'qualquer'}`;

  const instructionsField = (
    <div className="flex flex-col gap-2">
      <Label htmlFor="regen-extra">
        Instrução extra <span className="font-extrabold">(opcional)</span>
      </Label>
      <input
        id="regen-extra"
        value={instructions}
        onChange={(e) => setInstructions(e.target.value)}
        placeholder={mode === 'tweak' ? 'ex.: não citar o nome Thor' : 'ex.: algo que crianças saibam'}
        className={cn(fieldClass, 'text-[18px] font-extrabold')}
      />
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="regen-title"
      className="box-border flex max-h-[880px] w-[960px] flex-col gap-3 overflow-y-auto rounded-[32px] border-[5px] border-ink bg-panel px-[34px] py-7 font-body text-white shadow-sticker-2xl"
    >
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <h2 id="regen-title" className="m-0 font-display text-[36px] font-normal leading-none">
            {aiEnabled ? 'Gerar outra pergunta' : 'Trocar pergunta'}
          </h2>
          <span className="rounded-full bg-well px-3.5 py-1.5 text-[17px] font-black text-muted">Rodada {props.round}</span>
        </div>
        <button
          type="button"
          onClick={props.onClose}
          aria-label="Fechar"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[14px] border-4 border-ink bg-well text-white"
        >
          <CloseIcon size={22} strokeWidth={3} />
        </button>
      </div>

      {/* Pergunta atual */}
      <div className="flex flex-col gap-1 rounded-[20px] border-[3px] border-ink bg-panel-deep px-5 py-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-black tracking-[2px] text-muted">
            PERGUNTA ATUAL{currentEdited && <span className="text-brand-cyan"> · EDITADA</span>}
          </span>
          <EditToggle editing={editingCurrent} onClick={() => setEditingCurrent(!editingCurrent)} />
        </div>
        {editingCurrent ? (
          <DraftFields id="regen-current" value={current} onChange={setCurrent} />
        ) : (
          <>
            <div className="text-[20px] font-black leading-[1.3]">{current.question}</div>
            <div className="flex items-center gap-2 text-[17px] font-black">
              <span className="text-muted">Resposta</span>
              <span className="text-brand-yellow">{current.answer}</span>
              <span className="text-muted">· {currentWords} palavras</span>
            </div>
          </>
        )}
      </div>

      {aiEnabled && (
        <>
          {/* Abas */}
          <div role="tablist" aria-label="Tipo de geração" className="grid grid-cols-2 gap-3.5">
            {(
              [
                ['tweak', 'Ajustar esta pergunta', <SlidersIcon key="i" />],
                ['new', 'Pergunta nova', <SparkleIcon key="i" size={26} />],
              ] as const
            ).map(([value, label, icon]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                onClick={() => switchMode(value)}
                className={cn(
                  'flex h-16 cursor-pointer items-center justify-center gap-3 rounded-[20px] border-[5px] border-ink font-display text-[26px]',
                  selectedStyle(mode === value),
                )}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>

          {/* Opções */}
          <div className="flex flex-col gap-3">
            {mode === 'new' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="regen-theme">Tema</Label>
                  <input
                    id="regen-theme"
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    placeholder="ex.: cinema dos anos 90"
                    className={cn(fieldClass, 'text-[19px]')}
                  />
                </div>
                {instructionsField}
              </div>
            )}

            <div className="grid grid-cols-[300px_1fr] gap-4">
              <div className="flex flex-col gap-2">
                <div className="text-[17px] font-black text-muted">
                  Tamanho <span className="font-extrabold">· atual: {currentWords}</span>
                </div>
                <div className="flex h-14 items-center gap-2">
                  <button
                    type="button"
                    aria-label="Menos palavras"
                    disabled={words <= MIN_WORDS}
                    onClick={() => setWords(Math.max(MIN_WORDS, words - 1))}
                    className="h-14 w-14 cursor-pointer rounded-2xl border-4 border-ink bg-well font-display text-[30px] leading-none text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    −
                  </button>
                  <div className="flex h-14 flex-1 items-center justify-center gap-1.5 rounded-2xl border-4 border-ink bg-well" aria-live="polite">
                    <span className="font-display text-[28px] leading-none text-brand-yellow">{words}</span>
                    <span className="text-[17px] font-black">palavras</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Mais palavras"
                    disabled={words >= MAX_WORDS}
                    onClick={() => setWords(Math.min(MAX_WORDS, words + 1))}
                    className="h-14 w-14 cursor-pointer rounded-2xl border-4 border-ink bg-well font-display text-[30px] leading-none text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2" role="group" aria-labelledby="regen-diff">
                <div id="regen-diff" className="text-[17px] font-black text-muted">
                  Dificuldade
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      aria-pressed={difficulty === d.value}
                      onClick={() => setDifficulty(d.value)}
                      className={cn('h-14 cursor-pointer rounded-2xl border-4 border-ink font-body text-[18px] font-black', selectedStyle(difficulty === d.value))}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {mode === 'tweak' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <div className="text-[17px] font-black text-muted">Resposta</div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={keepAnswer}
                    onClick={() => setKeepAnswer(!keepAnswer)}
                    className="flex h-[52px] cursor-pointer items-center gap-3 rounded-2xl border-4 border-ink bg-well pl-2.5 pr-4 text-left font-body text-[18px] font-black text-white"
                  >
                    <span
                      className={cn(
                        'box-border flex h-[30px] w-[52px] shrink-0 items-center rounded-full border-[3px] border-ink px-0.5',
                        keepAnswer ? 'justify-end bg-brand-green' : 'justify-start bg-panel',
                      )}
                    >
                      <span className="h-5 w-5 rounded-full bg-white" />
                    </span>
                    <span className="truncate">
                      Manter a mesma <span className="text-brand-yellow">({current.answer})</span>
                    </span>
                  </button>
                </div>
                {instructionsField}
              </div>
            )}
          </div>

        </>
      )}

      {/* Área da sugestão */}
      {props.error ? (
        <div className="flex h-24 items-center justify-center rounded-[20px] border-4 border-ink bg-well px-10 text-center text-[18px] font-black text-brand-red" role="alert">
          {props.error}
        </div>
      ) : status === 'generating' ? (
        <div className="flex h-24 items-center justify-center gap-3 rounded-[20px] border-4 border-ink bg-well text-[20px] font-black text-brand-pink" aria-live="polite">
          <SpinnerIcon />
          {aiEnabled ? 'Gerando sugestão…' : 'Sorteando…'}
        </div>
      ) : status === 'suggestion' && suggestion ? (
        <div className="flex min-h-24 flex-col gap-1.5 rounded-[20px] border-4 border-brand-pink bg-well px-5 py-4 shadow-sticker-pink" aria-live="polite">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[15px] font-black tracking-[2px] text-brand-pink">
              {suggestionSource === 'bank' ? <RefreshIcon size={16} /> : <SparkleIcon size={16} />}
              {suggestionSource === 'bank' ? 'DO BANCO LOCAL' : 'SUGESTÃO DA IA'}
            </span>
            <span className="flex items-center gap-3 text-[15px] font-black text-muted">
              {suggestionSource === 'bank' ? `${suggestionWords} palavras` : meta}
              <EditToggle editing={editingSuggestion} onClick={() => setEditingSuggestion(!editingSuggestion)} />
            </span>
          </div>
          {editingSuggestion ? (
            <DraftFields id="regen-suggestion" value={suggestion} onChange={setSuggestion} />
          ) : (
            <>
              <div className="text-[20px] font-black leading-[1.3]">{suggestion.question}</div>
              <div className="flex items-center gap-2 text-[17px] font-black">
                <span className="text-muted">Resposta</span>
                <span className="text-brand-yellow">{suggestion.answer}</span>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="flex h-24 items-center justify-center rounded-[20px] border-4 border-dashed border-dash px-10 text-center text-[18px] font-extrabold text-muted">
          {aiEnabled
            ? 'Escolha as opções e clique em Gerar, ou sorteie do banco. A sugestão aparece aqui antes de substituir a pergunta.'
            : 'Edite a pergunta atual ou sorteie outra do banco. A sugestão aparece aqui antes de substituir a pergunta.'}
        </div>
      )}

      {/* Rodapé */}
      <div className="flex items-center justify-between gap-3">
        <Button variant="well" size="md" shadow={false} onClick={props.onClose}>
          Cancelar
        </Button>
        <div className="flex gap-3">
          {props.onDraw && (
            <Button variant="well" size="md" shadow={false} disabled={status === 'generating'} onClick={props.onDraw}>
              <RefreshIcon size={20} className="text-brand-yellow" />
              {status === 'suggestion' && suggestionSource === 'bank' ? 'Sortear outra' : 'Sortear do banco'}
            </Button>
          )}
          {status === 'suggestion' && suggestion ? (
            <>
              {aiEnabled && suggestionSource === 'ai' && (
                <Button variant="well" size="md" shadow={false} onClick={generate}>
                  <RefreshIcon size={20} className="text-brand-pink" />
                  Gerar de novo
                </Button>
              )}
              <Button
                variant="success"
                size="md"
                className="text-[24px]"
                disabled={!isComplete(suggestion)}
                onClick={() =>
                  props.onAccept(
                    { question: suggestion.question.trim(), answer: suggestion.answer.trim() },
                    suggestion.question !== props.suggestion?.question || suggestion.answer !== props.suggestion?.answer
                      ? 'manual'
                      : suggestionSource,
                  )
                }
              >
                <CheckIcon size={22} />
                Usar esta pergunta
              </Button>
            </>
          ) : (
            <>
              {currentEdited && (
                <Button
                  variant="success"
                  size="md"
                  className="text-[24px]"
                  disabled={!isComplete(current) || status === 'generating'}
                  onClick={() => props.onAccept({ question: current.question.trim(), answer: current.answer.trim() }, 'manual')}
                >
                  <CheckIcon size={22} />
                  Salvar edição
                </Button>
              )}
              {aiEnabled && (
                <Button
                  variant="hot"
                  size="md"
                  className="px-[26px] text-[24px]"
                  disabled={status === 'generating' || !current.question.trim() || !current.answer.trim()}
                  onClick={generate}
                >
                  <SparkleIcon size={22} />
                  Gerar
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Fundo escurecido + modal centralizado. Coloque dentro do container `relative` da tela (1440×900). */
export function RegenerateQuestionOverlay(props: RegenerateQuestionDialogProps) {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-ink/70">
      <RegenerateQuestionDialog {...props} />
    </div>
  );
}
