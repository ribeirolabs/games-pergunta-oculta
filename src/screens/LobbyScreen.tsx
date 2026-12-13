import type { ReactNode } from 'react';
import type { Player, PlayMode, QuestionSource, TurnTime } from '../types';
import { cn } from '../lib/cn';
import { Avatar, ANIMAL_LABEL } from '../components/Avatar';
import { Button } from '../components/Button';
import { ArrowRightIcon, BookIcon, CloseIcon, InfinityIcon, PlayIcon, PlusIcon, SparkleIcon } from '../components/icons';

export const ROUND_OPTIONS = [5, 10, 15] as const;
export const TIME_OPTIONS: TurnTime[] = [30, 45, 60, 90, null];

export interface LobbyScreenProps {
  players: Player[];
  maxPlayers?: number;
  minPlayers?: number;
  rounds: number;
  turnTime: TurnTime;
  playMode?: PlayMode;
  onAddPlayer: () => void;
  onRemovePlayer: (id: string) => void;
  onRenamePlayer: (id: string, name: string) => void;
  /** Troca o bichinho (e a cor) do jogador para o próximo livre. */
  onCycleAnimal: (id: string) => void;
  onChangeRounds: (rounds: number) => void;
  onChangeTurnTime: (time: TurnTime) => void;
  onChangePlayMode?: (mode: PlayMode) => void;
  /** Origem das perguntas. Com 'ai', o botão principal vira "Gerar perguntas" e chama onStart para ir à revisão. */
  questionSource: QuestionSource;
  /** false esconde o grupo "Perguntas" (IA desabilitada no projeto) e força o banco local. */
  aiEnabled: boolean;
  onChangeQuestionSource: (source: QuestionSource) => void;
  /** 'local': inicia o jogo. 'ai': abre a tela de revisão (QuestionReviewScreen). */
  onStart: () => void;
}

function Segment({
  selected,
  onClick,
  children,
  label,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={onClick}
      className={cn(
        'flex h-20 cursor-pointer items-center justify-center rounded-[22px] border-[5px] border-ink font-display',
        selected ? 'bg-brand-yellow text-well shadow-sticker-sm' : 'bg-well text-white',
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Lobby / configuração da partida (base 1920×1080, 100% fluido). */
export function LobbyScreen(props: LobbyScreenProps) {
  const { players, maxPlayers = 8, minPlayers = 2 } = props;
  const canAdd = players.length < maxPlayers;
  const canStart = players.length >= minPlayers && players.every((p) => p.name.trim());
  const source: QuestionSource = props.aiEnabled ? props.questionSource : 'local';
  const compact = Boolean(props.onChangePlayMode);
  const segH = compact ? 'h-[72px]' : 'h-20';
  const labelCls = compact ? 'text-[26px] font-black text-muted' : 'text-[30px] font-black text-muted';
  const groupGap = compact ? 'gap-2.5' : 'gap-3.5';

  return (
    <div className="box-border flex h-full w-full flex-col gap-10 overflow-hidden bg-dots p-14 font-body text-white">
      <div className="flex flex-col items-center gap-3">
        <h1 className="m-0 font-display text-[104px] font-normal leading-none text-outline-7">Pergunta Oculta</h1>
        <p className="m-0 text-[32px] font-extrabold text-muted">Revele as palavras e adivinhe a resposta antes de todo mundo</p>
      </div>

      <div className="flex min-h-0 flex-1 gap-10">
        {/* Jogadores */}
        <section className="flex w-[55%] shrink-0 flex-col gap-5 rounded-[40px] border-[6px] border-ink bg-panel px-9 py-8 shadow-sticker-2xl">
          <div className="flex items-baseline justify-between">
            <h2 className="m-0 font-display text-[48px] font-normal leading-none">Jogadores</h2>
            <span className="text-[30px] font-black text-muted">
              <span className="text-brand-yellow">{players.length}</span> de {maxPlayers}
            </span>
          </div>

          <ul className="m-0 flex list-none flex-col gap-4 overflow-y-auto p-0">
            {players.map((p, i) => (
              <li key={p.id} className="flex h-24 items-center gap-5">
                <button
                  type="button"
                  onClick={() => props.onCycleAnimal(p.id)}
                  aria-label={`Trocar bichinho de ${p.name || `jogador ${i + 1}`} (atual: ${ANIMAL_LABEL[p.animal]})`}
                  className="cursor-pointer rounded-full border-0 bg-transparent p-0"
                >
                  <Avatar animal={p.animal} size={100} ring="color" ringWidth={6} shadow={5} />
                </button>
                <label className="flex min-w-0 flex-1">
                  <span className="sr-only">Nome do jogador {i + 1}</span>
                  <input
                    value={p.name}
                    maxLength={12}
                    onChange={(e) => props.onRenamePlayer(p.id, e.target.value)}
                    className="h-20 min-w-0 flex-1 rounded-[22px] border-[5px] border-ink bg-well px-6 font-body text-[36px] font-black text-white outline-none focus:border-brand-cyan"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => props.onRemovePlayer(p.id)}
                  disabled={players.length <= minPlayers}
                  aria-label={`Remover ${p.name || `jogador ${i + 1}`}`}
                  className="flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center rounded-[22px] border-[5px] border-ink bg-well text-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CloseIcon size={32} />
                </button>
              </li>
            ))}
          </ul>

          {canAdd && (
            <button
              type="button"
              onClick={props.onAddPlayer}
              className="flex h-24 shrink-0 cursor-pointer items-center justify-center gap-3.5 rounded-[26px] border-[5px] border-dashed border-dash bg-transparent font-display text-[40px] text-white"
            >
              <PlusIcon size={38} className="text-brand-yellow" />
              Adicionar jogador
            </button>
          )}
        </section>

        {/* Partida */}
        <section
          className={cn(
            'flex min-w-0 flex-1 flex-col rounded-[40px] border-[6px] border-ink bg-panel px-9 shadow-sticker-2xl',
            compact ? 'gap-4 py-7' : 'gap-6 py-8',
          )}
        >
          <h2 className="m-0 font-display text-[48px] font-normal leading-none">Partida</h2>

          <div className={cn('flex flex-col', groupGap)} role="group" aria-labelledby="rounds-label">
            <div id="rounds-label" className={labelCls}>
              Rodadas
            </div>
            <div className="grid grid-cols-3 gap-3.5">
              {ROUND_OPTIONS.map((r) => (
                <Segment key={r} className={segH} selected={props.rounds === r} onClick={() => props.onChangeRounds(r)}>
                  <span className="text-[48px]">{r}</span>
                </Segment>
              ))}
            </div>
          </div>

          <div className={cn('flex flex-col', groupGap)} role="group" aria-labelledby="time-label">
            <div id="time-label" className={labelCls}>
              Tempo por turno
            </div>
            <div className="grid grid-cols-5 gap-3">
              {TIME_OPTIONS.map((t) => (
                <Segment
                  key={String(t)}
                  className={segH}
                  selected={props.turnTime === t}
                  onClick={() => props.onChangeTurnTime(t)}
                  label={t === null ? 'Sem limite' : undefined}
                >
                  {t === null ? <InfinityIcon size={60} /> : <span className="text-[40px]">{t}s</span>}
                </Segment>
              ))}
            </div>
          </div>

          {props.aiEnabled && (
            <div className={cn('flex flex-col', groupGap)} role="group" aria-labelledby="source-label">
              <div id="source-label" className={labelCls}>
                Perguntas
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <Segment
                  selected={source === 'local'}
                  onClick={() => props.onChangeQuestionSource('local')}
                  className={cn(segH, 'gap-3 text-[34px]')}
                >
                  <BookIcon size={32} />
                  Banco local
                </Segment>
                <Segment
                  selected={source === 'ai'}
                  onClick={() => props.onChangeQuestionSource('ai')}
                  className={cn(segH, 'gap-3 text-[34px]')}
                >
                  <SparkleIcon size={32} />
                  Gerar com IA
                </Segment>
              </div>
            </div>
          )}

          {props.onChangePlayMode && (
            <div className={cn('flex flex-col', groupGap)} role="group" aria-labelledby="mode-label">
              <div id="mode-label" className={labelCls}>
                Modo de tela
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <Segment
                  className={cn(segH, 'px-4')}
                  selected={(props.playMode ?? 'dual') === 'dual'}
                  onClick={() => props.onChangePlayMode?.('dual')}
                >
                  <span className="text-[32px]">Apresentador + TV</span>
                </Segment>
                <Segment
                  className={cn(segH, 'px-4')}
                  selected={props.playMode === 'single'}
                  onClick={() => props.onChangePlayMode?.('single')}
                >
                  <span className="text-[32px]">Tela única (sem TV)</span>
                </Segment>
              </div>
            </div>
          )}

          <div className="flex-1" />

          {source === 'ai' ? (
            <Button
              variant="success"
              size="hero"
              className={compact ? 'h-28 text-[52px]' : 'text-[56px]'}
              disabled={!canStart}
              onClick={props.onStart}
            >
              <SparkleIcon size={48} />
              Gerar perguntas
              <ArrowRightIcon size={48} strokeWidth={3.5} />
            </Button>
          ) : (
            <Button
              variant="success"
              size="hero"
              className={compact ? 'h-28' : undefined}
              disabled={!canStart}
              onClick={props.onStart}
            >
              <PlayIcon size={52} />
              Iniciar jogo
            </Button>
          )}
        </section>
      </div>
    </div>
  );
}
