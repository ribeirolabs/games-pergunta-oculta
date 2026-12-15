/** Peças do Palco (tela da TV, 1920×1080). */
import type { ReactNode } from 'react';
import type { Player, TimerValue, TurnStep } from '../types';
import { cn } from '../lib/cn';
import { STEP_LABEL } from '../lib/game';
import { Avatar, ANIMAL_COLOR } from './Avatar';
import { TimerRing } from './Timer';

/* ---------- Cabeçalho ---------- */

export function GameLogo({ size = 40 }: { size?: number }) {
  return (
    <div className="font-display leading-none text-white text-outline-4" style={{ fontSize: size }}>
      Pergunta Oculta
    </div>
  );
}

export function RoundPill({ round, totalRounds }: { round: number; totalRounds: number }) {
  return (
    <div className="rounded-full border-[5px] border-ink bg-panel px-[22px] py-3 text-[30px] font-black leading-none shadow-sticker-sm">
      Rodada {round}/{totalRounds}
    </div>
  );
}

export function ScoreChip({ player, active }: { player: Player; active?: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-full border-[5px] border-ink py-1.5 pl-1.5 pr-5',
        active ? 'bg-brand-yellow text-well shadow-sticker-sm' : 'bg-panel text-white',
      )}
    >
      <Avatar animal={player.animal} size={60} ringWidth={3} />
      <span className={cn('text-[26px]', active ? 'font-black' : 'font-extrabold')}>{player.name}</span>
      <span className={cn('font-display text-[32px]', !active && 'text-brand-yellow')}>{player.score}</span>
    </div>
  );
}

export function StageHeader({
  round,
  totalRounds,
  players,
  activePlayerId,
  action,
  trailing,
}: {
  round: number;
  totalRounds: number;
  players: Player[];
  activePlayerId: string;
  action?: ReactNode;
  /** Depois dos placares (ex.: botão de tela cheia na TV). */
  trailing?: ReactNode;
}) {
  return (
    <div className="flex h-[92px] items-center justify-between gap-6">
      <div className="flex items-center gap-6">
        <GameLogo />
        <RoundPill round={round} totalRounds={totalRounds} />
        {action}
      </div>
      <div className="flex items-center gap-3">
        {players.map((p) => (
          <ScoreChip key={p.id} player={p} active={p.id === activePlayerId} />
        ))}
        {trailing && <div className="ml-3">{trailing}</div>}
      </div>
    </div>
  );
}

/* ---------- Painel de quem é a vez ---------- */

export function TurnPanel({ player, step, timer, turnSeconds }: { player: Player; step: TurnStep; timer: TimerValue; turnSeconds: number | null }) {
  return (
    <div className="flex w-[380px] shrink-0 flex-col items-center justify-center gap-[18px] rounded-[40px] border-[6px] border-ink bg-panel px-6 py-7 shadow-sticker-2xl">
      <div className="text-center font-display text-[44px] leading-[1.05] text-brand-cyan" aria-live="polite">
        {STEP_LABEL[step]}
      </div>
      <Avatar animal={player.animal} size={136} ring="color" ringWidth={6} shadow={6} />
      <div className="font-display text-[68px] leading-none">{player.name}</div>
      <TimerRing timer={timer} total={turnSeconds} />
    </div>
  );
}

/* ---------- Tabuleiro ---------- */

function boardLayout(count: number) {
  const cols = count > 20 ? 6 : 5;
  const rows = Math.ceil(count / cols);
  if (count <= 10) return { cols, rows: `repeat(${rows}, 200px)`, word: 52, num: 88 };
  if (count <= 15) return { cols, rows: `repeat(${rows}, minmax(0, 1fr))`, word: 50, num: 80 };
  return { cols, rows: `repeat(${rows}, minmax(0, 1fr))`, word: 42, num: 64 };
}

export interface WordBoardProps {
  words: string[];
  /** Índices (0-based) das palavras reveladas. */
  revealed: number[];
  /** Índice da última palavra revelada (borda + sombra rosa). */
  latest?: number | null;
  /** Se presente, as cartas ocultas viram botões (modo completo). No modo TV, omita. */
  onReveal?: (index: number) => void;
}

export function WordBoard({ words, revealed, latest, onReveal }: WordBoardProps) {
  const layout = boardLayout(words.length);
  const isRevealed = new Set(revealed);
  const boardKey = words.join('\0');
  return (
    <div
      className="grid min-h-0 flex-1 content-center gap-5 rounded-[44px] border-[6px] border-ink bg-panel p-[30px] shadow-sticker-2xl"
      style={{ gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`, gridTemplateRows: layout.rows }}
    >
      {words.map((word, i) => {
        const open = isRevealed.has(i);
        const clickable = !open && Boolean(onReveal);
        return (
          <div key={`${boardKey}-${i}`} className="relative min-h-0" style={{ perspective: '1200px' }}>
            <div
              className="relative h-full w-full"
              style={{
                transformStyle: 'preserve-3d',
                transition: 'transform 400ms cubic-bezier(0.2, 0.8, 0.2, 1)',
                transform: open ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
            >
              <button
                type="button"
                disabled={!clickable}
                tabIndex={clickable ? 0 : -1}
                aria-hidden={open || undefined}
                aria-label={clickable ? `Revelar palavra ${i + 1}` : undefined}
                onClick={clickable ? () => onReveal?.(i) : undefined}
                className={cn(
                  'absolute inset-0 flex items-center justify-center rounded-3xl border-[5px] border-ink bg-brand-yellow font-display leading-none text-word shadow-sticker-md',
                  clickable
                    ? 'cursor-pointer transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-brand-cyan'
                    : 'cursor-default',
                )}
                style={{ fontSize: layout.num, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
              >
                {i + 1}
              </button>
              <div
                aria-hidden={!open || undefined}
                className={cn(
                  'absolute inset-0 flex items-center justify-center rounded-3xl border-[5px] bg-white',
                  i === latest ? 'border-brand-pink shadow-sticker-pink' : 'border-ink shadow-sticker-md',
                )}
                style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
              >
                <span className="absolute left-3 top-2 text-[20px] font-black text-number">{i + 1}</span>
                <span className="whitespace-nowrap font-display text-word" style={{ fontSize: layout.word }}>
                  {open ? word : ''}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Linha de baixo: reveladas + pontos ---------- */

export function PointsLabel({ points, size = 'lg' }: { points: number; size?: 'lg' | 'sm' }) {
  if (size === 'sm') {
    return (
      <div className="flex items-baseline gap-1.5 leading-none text-brand-pink">
        <span className="text-[18px] font-black">Vale</span>
        <span className="font-display text-[40px]">{points}</span>
        <span className="text-[18px] font-black">pts</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3.5 leading-none text-brand-pink text-outline-4">
      <span className="text-[38px] font-black">Vale</span>
      <span className="font-display text-[76px]">{points}</span>
      <span className="text-[38px] font-black">pts</span>
    </div>
  );
}

export function RevealedCount({ revealed, total }: { revealed: number; total: number }) {
  return (
    <div className="text-[38px] font-black leading-none">
      <span className="text-brand-yellow">
        {revealed} de {total}
      </span>{' '}
      palavras reveladas
    </div>
  );
}

export { ANIMAL_COLOR };
