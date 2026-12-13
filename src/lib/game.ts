import type { TimerValue } from '../types';

/** Pontos da rodada = palavras ainda ocultas. Se todas forem reveladas, vale 0. */
export function roundPoints(totalWords: number, revealedCount: number): number {
  return Math.max(0, totalWords - revealedCount);
}

/** Mínimo de palavras de qualquer pergunta (limite rígido). */
export const MIN_QUESTION_WORDS = 10;

/** Uma única pergunta: só um "?" e no final (rejeita "...em 2024? Quem foi?"). */
export function isSingleQuestion(question: string): boolean {
  const q = question.trim();
  return q.endsWith('?') && q.indexOf('?') === q.length - 1;
}

export function splitWords(question: string): string[] {
  return question.trim().split(/\s+/).filter(Boolean);
}

export type TimerLevel = 'normal' | 'warning' | 'critical' | 'expired' | 'infinite' | 'paused';

/** Estado visual do timer: ≤15s atenção, ≤5s crítico, 0 esgotado. */
export function timerLevel(t: TimerValue): TimerLevel {
  if (t.paused) return 'paused';
  if (t.secondsLeft === null) return 'infinite';
  if (t.secondsLeft <= 0) return 'expired';
  if (t.secondsLeft <= 5) return 'critical';
  if (t.secondsLeft <= 15) return 'warning';
  return 'normal';
}

export const TIMER_STYLE: Record<TimerLevel, { color: string; label: string }> = {
  normal: { color: 'var(--color-brand-cyan)', label: 'segundos' },
  warning: { color: 'var(--color-brand-yellow)', label: 'Corre!' },
  critical: { color: 'var(--color-brand-red)', label: 'Último segundo!' },
  expired: { color: 'var(--color-brand-red)', label: 'Tempo esgotado!' },
  infinite: { color: 'var(--color-brand-cyan)', label: 'sem limite' },
  paused: { color: 'var(--color-muted)', label: 'Pausado' },
};

export const STEP_LABEL = {
  choose: 'Escolha uma palavra',
  guess: 'Dê seu palpite!',
} as const;
