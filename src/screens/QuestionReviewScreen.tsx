import type { ReviewQuestion } from '../types';
import { cn } from '../lib/cn';
import { splitWords } from '../lib/game';
import { Button } from '../components/Button';
import { ArrowLeftIcon, CheckAllIcon, CheckIcon, EyeOffIcon, PencilIcon, PlayIcon, RefreshIcon, SparkleIcon } from '../components/icons';

export interface QuestionReviewScreenProps {
  /** Uma pergunta por rodada, na ordem em que serão jogadas. */
  questions: ReviewQuestion[];
  /** Tema opcional enviado à IA ao gerar. */
  theme: string;
  /** False = perguntas do banco local: textos dizem "Sortear" em vez de "Gerar". Padrão: true. */
  aiEnabled?: boolean;
  /** True enquanto qualquer requisição à IA estiver em andamento. */
  aiGenerating?: boolean;
  onChangeTheme: (theme: string) => void;
  onApprove: (id: string) => void;
  onUnapprove: (id: string) => void;
  /** Troca uma pergunta por outra gerada pela IA (o item fica com status 'generating' até chegar). */
  onRegenerate: (id: string) => void;
  /** Gera de novo todas as que não estão aprovadas. */
  onRegeneratePending: () => void;
  onApproveAll: () => void;
  onBack: () => void;
  /** Só fica disponível quando todas estão aprovadas. */
  onStartGame: () => void;
}

/**
 * Perguntas da partida (base 1440×900, 100% fluido) — revisão das perguntas geradas por IA antes de começar.
 * Mostra as respostas: abra só no dispositivo do apresentador, nunca na TV.
 */
export function QuestionReviewScreen(props: QuestionReviewScreenProps) {
  const { questions } = props;
  const approved = questions.filter((q) => q.status === 'approved').length;
  const remaining = questions.length - approved;
  const pendingCount = questions.filter((q) => q.status === 'pending').length;
  const busyGenerating = Boolean(props.aiGenerating) || questions.some((q) => q.status === 'generating');
  const ready = questions.length > 0 && remaining === 0;
  const ai = props.aiEnabled ?? true;

  return (
    <div className="relative box-border flex h-full w-full flex-col gap-[22px] overflow-hidden bg-dots-sm p-8 font-body text-white">
      {/* Topo */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-5">
        <div className="flex items-center gap-[18px]">
          <div className="font-display text-[32px] leading-none text-outline-3">Pergunta Oculta</div>
          <div className="rounded-full bg-ink px-4 py-2 text-[18px] font-black tracking-[1px] text-brand-yellow">PERGUNTAS DA PARTIDA</div>
          <span className="flex items-center gap-2 text-[17px] font-extrabold text-muted">
            <EyeOffIcon size={18} />
            Só aparece aqui, não na TV
          </span>
        </div>
        <Button variant="secondary" size="md" className="text-[20px]" onClick={props.onBack}>
          <ArrowLeftIcon size={22} />
          Voltar ao lobby
        </Button>
      </header>

      {/* Resumo + tema */}
      <div className="flex shrink-0 items-center gap-[18px] rounded-[28px] border-4 border-ink bg-panel px-[22px] py-[18px] shadow-sticker-lg">
        <div className="flex shrink-0 flex-col gap-1">
          <div className="font-display text-[30px] leading-none">{questions.length} perguntas {ai ? 'geradas' : 'sorteadas'}</div>
          <div className="text-[18px] font-black">
            <span className="text-brand-green">{approved} aprovadas</span>
            <span className="text-muted"> · {remaining} para revisar</span>
          </div>
        </div>
        <label className="flex min-w-0 flex-1">
          <span className="sr-only">Tema das perguntas</span>
          <input
            value={props.theme}
            disabled={busyGenerating}
            onChange={(e) => props.onChangeTheme(e.target.value)}
            placeholder="Tema (opcional): futebol, anos 90, ciência…"
            className="h-14 min-w-0 flex-1 rounded-2xl border-4 border-ink bg-well px-[18px] font-body text-[20px] font-extrabold text-white outline-none placeholder:text-muted/70 focus:border-brand-cyan disabled:opacity-50"
          />
        </label>
        <Button
          variant="hot"
          size="md"
          className="shrink-0 text-[22px]"
          disabled={pendingCount === 0 || busyGenerating}
          onClick={props.onRegeneratePending}
        >
          <SparkleIcon size={22} />
          {busyGenerating ? 'Gerando perguntas…' : ai ? 'Gerar de novo as não aprovadas' : 'Sortear de novo as não aprovadas'}
        </Button>
      </div>

      {/* Lista */}
      <div className="flex min-h-0 flex-1 flex-col rounded-[28px] border-4 border-ink bg-panel p-4 shadow-sticker-lg">
        <ol className="m-0 flex min-h-0 flex-1 list-none flex-col gap-2.5 overflow-y-auto p-0 pb-2 pl-0.5 pr-2 pt-0.5">
          {questions.map((q, i) => {
            const isApproved = q.status === 'approved';
            const isGenerating = q.status === 'generating';
            return (
              <li
                key={q.id}
                className={cn('flex min-h-20 shrink-0 items-center gap-4 rounded-[20px] border-4 border-ink py-3 pl-3 pr-3.5', isApproved ? 'bg-panel-deep' : 'bg-well')}
              >
                <div
                  className={cn(
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[3px] border-ink font-display text-[24px]',
                    isApproved ? 'bg-brand-green text-brand-green-ink' : 'bg-panel text-white',
                  )}
                  aria-label={`Rodada ${i + 1}`}
                >
                  {i + 1}
                </div>

                {isGenerating ? (
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 text-[20px] font-black text-brand-pink" aria-live="polite">
                    <SparkleIcon size={22} className="animate-pulse" />
                    Gerando outra pergunta…
                  </div>
                ) : (
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className={cn('text-[21px] font-black leading-[1.3]', isApproved ? 'text-[#D9CCF7]' : 'text-white')}>{q.question}</div>
                    <div className="flex items-center gap-2 text-[17px] font-black">
                      <span className="text-muted">Resposta</span>
                      <span className="text-brand-yellow">{q.answer}</span>
                      <span className="text-muted">· {splitWords(q.question).length} palavras</span>
                    </div>
                  </div>
                )}

                <div className="flex shrink-0 items-center gap-2.5">
                  {isApproved && (
                    <>
                      <span className="flex items-center gap-1.5 rounded-full bg-brand-green-ink px-3.5 py-2 text-[17px] font-black text-brand-green">
                        <CheckIcon size={18} />
                        Aprovada
                      </span>
                      <button
                        type="button"
                        onClick={() => props.onUnapprove(q.id)}
                        className="h-11 cursor-pointer rounded-[14px] border-4 border-ink bg-transparent px-3.5 font-body text-[16px] font-black text-muted"
                      >
                        Desfazer
                      </button>
                    </>
                  )}
                  {q.status === 'pending' && (
                    <>
                      <Button variant="well" size="sm" className="h-12" disabled={busyGenerating} onClick={() => props.onRegenerate(q.id)}>
                        {ai ? <RefreshIcon size={18} className="text-brand-pink" /> : <PencilIcon size={18} className="text-brand-yellow" />}
                        {ai ? 'Gerar outra' : 'Editar'}
                      </Button>
                      <Button variant="success" size="sm" className="h-12 px-[18px] text-[20px] shadow-sticker-xs" onClick={() => props.onApprove(q.id)}>
                        <CheckIcon size={20} />
                        Aprovar
                      </Button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Rodapé */}
      <footer className="flex h-[84px] shrink-0 items-center justify-between gap-5">
        <div className="flex items-center gap-[18px]">
          <Button variant="secondary" size="md" className="h-[60px] text-[20px]" disabled={pendingCount === 0} onClick={props.onApproveAll}>
            <CheckAllIcon size={22} className="text-brand-green" />
            Aprovar todas
          </Button>
          <span className="text-[18px] font-extrabold text-muted">Uma pergunta por rodada, na ordem da lista.</span>
        </div>
        {ready ? (
          <Button variant="success" size="lg" className="h-[76px] px-9 text-[34px]" style={{ boxShadow: '6px 6px 0 var(--color-ink)' }} onClick={props.onStartGame}>
            <PlayIcon size={32} />
            Começar partida
          </Button>
        ) : (
          <div className="flex h-[76px] items-center rounded-3xl border-[5px] border-dashed border-dash bg-panel-deep px-8 font-display text-[28px] text-muted">
            Aprove todas para começar · faltam {remaining}
          </div>
        )}
      </footer>
    </div>
  );
}
