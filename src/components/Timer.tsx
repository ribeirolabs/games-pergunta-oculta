import type { TimerValue } from '../types';
import { cn } from '../lib/cn';
import { TIMER_STYLE, timerLevel } from '../lib/game';

export interface TimerRingProps {
  timer: TimerValue;
  /** Duração total do turno em segundos (para o anel). null = sem limite. */
  total: number | null;
  size?: number;
}

/** Relógio circular do Palco: cor muda por estado e balança quando crítico/esgotado. */
export function TimerRing({ timer, total, size = 220 }: TimerRingProps) {
  const level = timerLevel(timer);
  const { color, label } = TIMER_STYLE[level];
  const r = 78;
  const C = 2 * Math.PI * r;
  const frac = timer.secondsLeft === null || !total ? 1 : Math.max(0, Math.min(1, timer.secondsLeft / total));

  return (
    <div className="flex flex-col items-center gap-[18px]">
      <div
        className={cn('relative', (level === 'critical' || level === 'expired') && 'animate-wobble')}
        style={{ width: size, height: size }}
        role="timer"
        aria-label={timer.secondsLeft === null ? 'Sem limite de tempo' : `${timer.secondsLeft} segundos`}
      >
        <svg viewBox="0 0 220 220" width={size} height={size} aria-hidden="true">
          <circle cx="110" cy="110" r="102" fill="var(--color-ink)" />
          <circle cx="110" cy="110" r="92" fill="var(--color-well)" />
          <circle cx="110" cy="110" r={r} fill="none" stroke="#2F1768" strokeWidth="20" />
          <circle
            cx="110"
            cy="110"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="20"
            strokeLinecap="round"
            strokeDasharray={`${(frac * C).toFixed(1)} ${C.toFixed(1)}`}
            transform="rotate(-90 110 110)"
            style={{ transition: 'stroke-dasharray 1s linear, stroke 0.3s' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-display leading-none" style={{ color, fontSize: size * 0.42 }}>
          {timer.secondsLeft === null ? '∞' : Math.max(0, timer.secondsLeft)}
        </div>
      </div>
      <div className="text-[32px] font-black" style={{ color }}>
        {label}
      </div>
    </div>
  );
}
