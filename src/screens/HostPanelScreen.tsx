import { useEffect, useState, type ReactNode } from 'react';
import type { Player, Question, QuestionOrigin, RoundResult, TimerValue, TurnStep } from '../types';
import { cn } from '../lib/cn';
import { isSingleQuestion, MIN_QUESTION_WORDS, roundPoints, splitWords, TIMER_STYLE, timerLevel } from '../lib/game';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { ConfirmEndGameDialog } from '../components/ConfirmEndGameDialog';
import {
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  ExternalIcon,
  EyeIcon,
  EyeOffIcon,
  FlagIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  RefreshIcon,
  SparkleIcon,
} from '../components/icons';
import { PointsLabel } from '../components/stage';

export interface NextQuestionDraft {
  question: string;
  answer: string;
  source: QuestionOrigin;
}

export interface HostPanelScreenProps {
  round: number;
  totalRounds: number;
  players: Player[];
  activePlayerId: string;
  nextPlayerId?: string;
  question: Question;
  revealed: number[];
  latestRevealed?: number | null;
  step: TurnStep;
  timer: TimerValue;
  tvConnected: boolean;
  nextQuestion: NextQuestionDraft;
  /** Quando false, esconde "Gerar com IA" no modal e usa "Banco local" / "Sortear outra". Padrão: true. */
  aiEnabled?: boolean;
  /** True enquanto qualquer requisição de geração por IA estiver em andamento. */
  aiGenerating?: boolean;
  /** Quando preenchido, mostra o resultado da rodada e o botão de avançar no painel do apresentador. */
  roundResult?: RoundResult | null;
  onNextRound?: () => void;

  onRevealWord: (index: number) => void;
  onRevealAll: () => void;
  onEndGame?: () => void;
  onCorrect: () => void;
  onWrong: () => void;
  onTogglePause: () => void;
  onOpenTv: () => void;
  /** Opcional: alterna esta janela para o Palco editável em 1 tela (sem TV externa). */
  onSwitchToSingleScreen?: () => void;
  /** Gera outra próxima pergunta com IA e substitui a atual. */
  onRegenerateNext: () => void | Promise<void>;
  /** Gera um rascunho com IA (tema opcional) para a janela de edição. */
  onGenerateDraft: (theme: string) => Promise<{ question: string; answer: string }>;
  onSaveNext: (next: NextQuestionDraft) => void;
}

/* ---------- Partes ---------- */

function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('rounded-[28px] border-4 border-ink bg-panel shadow-sticker-lg', className)}>{children}</div>;
}

function hostGrid(count: number) {
  if (count <= 10) return { rowH: 84, qSize: 30, word: 22 };
  if (count <= 15) return { rowH: 72, qSize: 30, word: 22 };
  return { rowH: 46, qSize: 26, word: 19 };
}

function EditQuestionDialog({
  initial,
  aiEnabled,
  aiGenerating,
  onClose,
  onSave,
  onGenerate,
}: {
  initial: NextQuestionDraft;
  aiEnabled: boolean;
  aiGenerating: boolean;
  onClose: () => void;
  onSave: (d: NextQuestionDraft) => void;
  onGenerate: (theme: string) => Promise<{ question: string; answer: string }>;
}) {
  const [theme, setTheme] = useState('');
  const [question, setQuestion] = useState(initial.question);
  const [answer, setAnswer] = useState(initial.answer);
  const [source, setSource] = useState<QuestionOrigin>(initial.source);
  const [loading, setLoading] = useState(false);
  const busy = loading || aiGenerating;
  const words = splitWords(question).length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function generate() {
    if (busy) return;
    setLoading(true);
    try {
      const g = await onGenerate(theme.trim());
      setQuestion(g.question);
      setAnswer(g.answer);
      setSource('ai');
    } finally {
      setLoading(false);
    }
  }

  const field = 'rounded-2xl border-4 border-ink bg-well px-[18px] font-body font-black text-white outline-none focus:border-brand-cyan';

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-ink/70">
      <div role="dialog" aria-modal="true" aria-labelledby="edit-next-title" className="flex w-[780px] flex-col gap-[18px] rounded-[32px] border-[5px] border-ink bg-panel px-[34px] py-[30px] shadow-sticker-2xl">
        <div className="flex items-center justify-between">
          <h2 id="edit-next-title" className="m-0 font-display text-[34px] font-normal leading-none">
            Próxima pergunta
          </h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[14px] border-4 border-ink bg-well text-white">
            <CloseIcon size={22} strokeWidth={3} />
          </button>
        </div>

        {aiEnabled && (
          <>
            <div className="flex flex-col gap-2 rounded-[20px] border-[3px] border-ink bg-panel-deep p-4">
              <label htmlFor="next-theme" className="text-[17px] font-black text-muted">
                Gerar com IA
              </label>
              <div className="flex gap-3">
                <input
                  id="next-theme"
                  value={theme}
                  disabled={busy}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="Tema (opcional): futebol, anos 90, ciência…"
                  className={cn(field, 'h-14 min-w-0 flex-1 text-[20px] font-extrabold placeholder:text-muted/70 disabled:opacity-50')}
                />
                <Button variant="hot" size="md" className="text-[24px]" onClick={generate} disabled={busy}>
                  <SparkleIcon size={22} />
                  {busy ? 'Gerando…' : source === 'ai' ? 'Gerar outra' : 'Gerar'}
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[16px] font-black text-muted">
              <span className="h-[3px] flex-1 bg-panel-deep" />
              ou escreva você mesmo
              <span className="h-[3px] flex-1 bg-panel-deep" />
            </div>
          </>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor="next-question" className="text-[17px] font-black text-muted">
            Pergunta
          </label>
          <textarea
            id="next-question"
            rows={2}
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              setSource('manual');
            }}
            className={cn(field, 'resize-none py-3.5 text-[22px] leading-[1.3]')}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="next-answer" className="text-[17px] font-black text-muted">
            Resposta
          </label>
          <input
            id="next-answer"
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              setSource('manual');
            }}
            className={cn(field, 'h-14 text-[22px] text-brand-yellow')}
          />
        </div>

        <div className="mt-1 flex items-center justify-between gap-4">
          <span className="text-[18px] font-black text-muted">
            {words < MIN_QUESTION_WORDS ? (
              <span className="text-brand-red">
                {words} palavras · mínimo {MIN_QUESTION_WORDS}
              </span>
            ) : !isSingleQuestion(question) ? (
              <span className="text-brand-red">Uma pergunta só, com um &quot;?&quot; no final</span>
            ) : (
              <>
                {words} palavras · vale até {words} pts
              </>
            )}
          </span>
          <div className="flex gap-3">
            <Button variant="well" size="md" shadow={false} onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="success"
              size="md"
              className="text-[24px]"
              disabled={words < MIN_QUESTION_WORDS || !isSingleQuestion(question) || !answer.trim()}
              onClick={() => onSave({ question: question.trim(), answer: answer.trim(), source })}
            >
              Salvar como próxima
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tela ---------- */

/** Painel do apresentador — aberto no notebook enquanto a TV mostra o Palco em modo 'tv' (1440×900). */
export function HostPanelScreen(props: HostPanelScreenProps) {
  const { question, revealed, players } = props;
  const [editing, setEditing] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  const aiEnabled = props.aiEnabled ?? true;
  const isGeneratingAi = regenerating || Boolean(props.aiGenerating);

  async function handleRegenerate() {
    if (isGeneratingAi) return;
    setRegenerating(true);
    try {
      await props.onRegenerateNext();
    } finally {
      setRegenerating(false);
    }
  }
  const isRoundEnd = Boolean(props.roundResult);
  const active = players.find((p) => p.id === props.activePlayerId) ?? players[0];
  const grid = hostGrid(question.words.length);
  const isRevealed = new Set(revealed);
  const level = timerLevel(props.timer);
  const timerColor = TIMER_STYLE[level].color;
  const nextCount = splitWords(props.nextQuestion.question).length;
  const canReveal = !isRoundEnd && props.step === 'choose';
  const hiddenLeft = question.words.length - revealed.length;
  const wordsSubtitle = isRoundEnd
    ? 'Rodada encerrada — avance para continuar'
    : canReveal && hiddenLeft === 1
      ? 'Última palavra! Palpite agora vale 1 pt — revelar encerra a rodada'
      : canReveal
        ? 'Clique numa palavra amarela para revelar na TV'
        : 'Aguardando o palpite do jogador';
  const nextBadge =
    props.nextQuestion.source === 'manual'
      ? { color: 'text-brand-cyan', icon: <PencilIcon size={14} />, label: 'Escrita por você' }
      : aiEnabled && props.nextQuestion.source === 'ai'
        ? { color: 'text-brand-pink', icon: <SparkleIcon size={14} />, label: 'Gerada por IA' }
        : { color: 'text-brand-yellow', icon: null, label: 'Banco local' };

  return (
    <div className="relative box-border flex h-full w-full flex-col gap-6 overflow-hidden bg-dots-sm p-8 font-body text-white">
      {/* Topo */}
      <header className="flex h-16 items-center justify-between gap-5">
        <div className="flex items-center gap-[18px]">
          <div className="font-display text-[32px] leading-none text-outline-3">Pergunta Oculta</div>
          <div className="rounded-full bg-ink px-4 py-2 text-[18px] font-black tracking-[1px] text-brand-yellow">ADMINISTRADOR</div>
          <div className="rounded-full border-4 border-ink bg-panel px-[18px] py-2 text-[22px] font-black">
            Rodada {props.round}/{props.totalRounds}
          </div>
        </div>
        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-2.5 rounded-full border-4 border-ink bg-well px-[18px] py-2 text-[20px] font-black">
            <span className={cn('h-3.5 w-3.5 rounded-full', props.tvConnected ? 'bg-brand-green' : 'bg-brand-red')} />
            {props.tvConnected ? 'TV conectada' : 'TV desconectada'}
          </div>
          {props.onSwitchToSingleScreen && (
            <Button variant="well" size="md" className="text-[20px]" onClick={props.onSwitchToSingleScreen}>
              Jogar em 1 tela
            </Button>
          )}
          <Button variant="secondary" size="md" className="text-[20px]" onClick={props.onOpenTv}>
            <ExternalIcon size={22} />
            Abrir tela da TV
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 gap-6">
        {/* Esquerda */}
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <Card className="flex flex-col gap-3.5 px-[26px] py-[22px]">
            <div className="flex items-center justify-between">
              <span className="text-[16px] font-black tracking-[2px] text-muted">PERGUNTA COMPLETA</span>
              <span className="flex items-center gap-2 text-[16px] font-extrabold text-muted">
                <EyeOffIcon size={18} />
                Só aparece aqui, não na TV
              </span>
            </div>
            <div className="font-display leading-[1.2]" style={{ fontSize: grid.qSize }}>
              {question.question}
            </div>
            <div className="flex items-center gap-3.5">
              <span className="text-[18px] font-black text-muted">Resposta</span>
              <span className="rounded-2xl border-4 border-ink bg-brand-yellow px-5 py-2 font-display text-[30px] leading-none text-well shadow-sticker-xs">{question.answer}</span>
            </div>
          </Card>

          <Card className="flex min-h-0 flex-1 flex-col gap-4 px-[26px] py-[18px]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <div className="font-display text-[28px] leading-none">Palavras</div>
                <div className="text-[17px] font-extrabold text-muted">{wordsSubtitle}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[20px] font-black">
                  <span className="text-brand-yellow">
                    {revealed.length} de {question.words.length}
                  </span>{' '}
                  reveladas
                </span>
                <Button variant="well" size="sm" disabled={isRoundEnd} onClick={props.onRevealAll}>
                  <EyeIcon size={20} />
                  Revelar tudo
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-3" style={{ gridAutoRows: grid.rowH }}>
              {question.words.map((w, i) =>
                isRevealed.has(i) ? (
                  <div
                    key={i}
                    className={cn(
                      'relative flex min-w-0 items-center justify-center whitespace-nowrap rounded-2xl border-4 bg-white px-5 font-black text-word',
                      i === props.latestRevealed ? 'border-brand-pink shadow-[4px_4px_0_var(--color-brand-pink)]' : 'border-ink shadow-sticker-xs',
                    )}
                  >
                    <span className="absolute left-[9px] top-1 text-[14px] text-number">{i + 1}</span>
                    <CheckIcon size={16} className="absolute right-2 top-1.5 text-check" />
                    <span style={{ fontSize: grid.word }}>{w}</span>
                  </div>
                ) : (
                  <button
                    key={i}
                    type="button"
                    disabled={!canReveal}
                    onClick={() => props.onRevealWord(i)}
                    aria-label={`Revelar palavra ${i + 1}: ${w}`}
                    className="relative min-w-0 cursor-pointer whitespace-nowrap rounded-2xl border-4 border-ink bg-brand-yellow px-5 font-body font-black text-brand-yellow-ink shadow-sticker-xs disabled:cursor-default"
                  >
                    <span className="absolute left-[9px] top-1 text-[14px] text-word">{i + 1}</span>
                    <span style={{ fontSize: grid.word }}>{w}</span>
                  </button>
                ),
              )}
            </div>
          </Card>

          <Card className="flex shrink-0 flex-col gap-2.5 px-[22px] py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-[16px] font-black tracking-[2px] text-muted">PRÓXIMA PERGUNTA</span>
                <span className={cn('flex items-center gap-1.5 rounded-full bg-well px-3 py-1 text-[15px] font-black', nextBadge.color)}>
                  {nextBadge.icon}
                  {nextBadge.label}
                </span>
              </div>
              <div className="flex gap-2.5">
                <Button
                  variant="well"
                  size="sm"
                  disabled={aiEnabled ? isGeneratingAi : regenerating}
                  onClick={() => void handleRegenerate()}
                >
                  {aiEnabled && props.nextQuestion.source !== 'ai' ? (
                    <SparkleIcon size={18} className="text-brand-pink" />
                  ) : (
                    <RefreshIcon size={18} className="text-brand-pink" />
                  )}
                  {!aiEnabled
                    ? 'Sortear outra'
                    : isGeneratingAi
                      ? 'Gerando com IA…'
                      : props.nextQuestion.source === 'ai'
                        ? 'Gerar outra (IA)'
                        : 'Gerar com IA'}
                </Button>
                <Button variant="well" size="sm" onClick={() => setEditing(true)}>
                  <PencilIcon size={18} className="text-brand-yellow" />
                  Editar
                </Button>
              </div>
            </div>
            <div className="truncate font-display text-[22px] leading-[1.25]">{props.nextQuestion.question}</div>
            <div className="flex items-center gap-2.5 text-[18px] font-black">
              <span className="text-muted">Resposta</span>
              <span className="text-brand-yellow">{props.nextQuestion.answer}</span>
              <span className="text-muted">· {nextCount} palavras</span>
            </div>
          </Card>
        </div>

        {/* Direita */}
        <div className="flex w-[400px] shrink-0 flex-col gap-[18px]">
          {props.roundResult ? (
            <>
              <Card className="flex flex-col gap-4 px-[22px] py-5">
                {props.roundResult.type === 'winner' ? (
                  <div className="flex items-center gap-4">
                    <Avatar animal={props.roundResult.player.animal} size={72} ring="color" ringWidth={4} />
                    <div className="flex flex-col gap-1">
                      <div className="font-display text-[34px] leading-none">{props.roundResult.player.name} acertou!</div>
                      <div className="font-display text-[32px] leading-none text-brand-pink">+{props.roundResult.points} pts</div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <div className="font-display text-[36px] leading-none">Ninguém acertou</div>
                    <div className="text-[18px] font-black text-muted">Todas as palavras reveladas · 0 pts</div>
                  </div>
                )}
              </Card>

              <Button
                variant="success"
                size="lg"
                className="h-20 text-[34px]"
                style={{ boxShadow: '6px 6px 0 var(--color-ink)' }}
                onClick={props.onNextRound}
              >
                {props.round >= props.totalRounds ? 'Ver pódio' : 'Próxima rodada'}
                <ArrowRightIcon size={32} strokeWidth={3.5} />
              </Button>
            </>
          ) : (
            <>
              <Card className="flex flex-col gap-4 px-[22px] py-5">
                <div className="flex items-center gap-4">
                  <Avatar animal={active.animal} size={72} ring="color" ringWidth={4} />
                  <div className="flex flex-col gap-1">
                    <div className="font-display text-[36px] leading-none">Vez de {active.name}</div>
                    <div className="text-[20px] font-black text-brand-cyan">{props.step === 'choose' ? 'Escolhendo uma palavra' : 'Esperando o palpite'}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-[20px] border-4 border-ink bg-well py-3 pl-[18px] pr-3">
                  <div className="flex items-baseline gap-1.5 leading-none" style={{ color: timerColor }}>
                    <span className="font-display text-[52px]">{props.timer.secondsLeft ?? '∞'}</span>
                    <span className="text-[20px] font-black">seg</span>
                  </div>
                  <PointsLabel size="sm" points={roundPoints(question.words.length, revealed.length)} />
                  <button
                    type="button"
                    onClick={props.onTogglePause}
                    aria-label={props.timer.paused ? 'Retomar timer' : 'Pausar timer'}
                    className="flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-2xl border-4 border-ink bg-panel text-white"
                  >
                    {props.timer.paused ? <PlayIcon size={22} /> : <PauseIcon size={24} />}
                  </button>
                </div>
              </Card>

              <div className="flex flex-col gap-3">
                <Button variant="success" size="lg" className="h-20 text-[36px]" style={{ boxShadow: '6px 6px 0 var(--color-ink)' }} onClick={props.onCorrect}>
                  <CheckIcon size={34} />
                  Acertou!
                </Button>
                <Button variant="danger" size="lg" className="h-[68px] text-[28px]" style={{ boxShadow: '6px 6px 0 var(--color-ink)' }} onClick={props.onWrong}>
                  <CloseIcon size={28} />
                  Errou / Passar vez
                </Button>
                <button
                  type="button"
                  onClick={() => setConfirmingEnd(true)}
                  className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-4 border-ink bg-well px-4 font-body text-[18px] font-black leading-none text-white transition-transform enabled:active:translate-x-1 enabled:active:translate-y-1 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-brand-cyan"
                >
                  <FlagIcon size={20} className="text-brand-red" />
                  <span>Encerrar partida</span>
                </button>
              </div>
            </>
          )}

          <Card className="flex min-h-0 flex-1 flex-col gap-2.5 px-5 py-[18px]">
            <div className="mb-1 shrink-0 font-display text-[24px] leading-none">Placar</div>
            <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto">
              {players.map((p) => {
                const isActive = !isRoundEnd && p.id === props.activePlayerId;
                const isNext = !isRoundEnd && p.id === props.nextPlayerId;
                return (
                  <div key={p.id} className={cn('flex h-[46px] shrink-0 items-center gap-3 rounded-full border-[3px] bg-well pl-1.5 pr-3.5', isActive ? 'border-brand-yellow' : 'border-ink')}>
                    <Avatar animal={p.animal} size={34} ringWidth={0} className="bg-transparent" />
                    <span className="flex-1 text-[20px] font-black">{p.name}</span>
                    {isActive && <span className="text-[14px] font-black tracking-[1px] text-brand-yellow">JOGANDO</span>}
                    {isNext && <span className="text-[14px] font-black tracking-[1px] text-muted">PRÓXIMO</span>}
                    <span className="w-10 text-right font-display text-[24px]">{p.score}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {editing && (
        <EditQuestionDialog
          initial={props.nextQuestion}
          aiEnabled={aiEnabled}
          aiGenerating={isGeneratingAi}
          onClose={() => setEditing(false)}
          onGenerate={props.onGenerateDraft}
          onSave={(d) => {
            props.onSaveNext(d);
            setEditing(false);
          }}
        />
      )}
      {confirmingEnd && props.onEndGame && (
        <ConfirmEndGameDialog
          onClose={() => setConfirmingEnd(false)}
          onConfirm={() => {
            setConfirmingEnd(false);
            props.onEndGame?.();
          }}
        />
      )}
    </div>
  );
}
