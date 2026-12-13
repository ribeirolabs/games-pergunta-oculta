import Dexie, { type Table } from 'dexie';
import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { pickLocalQuestion } from '../data/questions';
import type { RegenerateOptions } from '../screens/RegenerateQuestionDialog';
import type { PlayMode, QuestionSource, TimerValue, TurnTime, QuestionOrigin } from '../types';
import { generateCustomQuestion, generateQuestion, generateQuestionsBatch, getAiGenerating, isLlmEnabled } from './ai';
import {
  applyAddPlayer,
  applyApproveAllReviewQuestions,
  applyApproveReviewQuestion,
  applyBackToLobby,
  applyChangePlayMode,
  applyChangeQuestionSource,
  applyChangeReviewTheme,
  applyChangeRounds,
  applyChangeTurnTime,
  applyCycleAnimal,
  applyEndGame,
  applyEnterReview,
  applyMarkCorrect,
  applyMarkReviewGenerating,
  applyMarkWrong,
  applyNextRound,
  applyRemovePlayer,
  applyRenamePlayer,
  applyReplaceReviewQuestion,
  applyResolveReviewQuestions,
  applyRevealAll,
  applyRevealWord,
  applySetNextQuestion,
  applyStartFromReview,
  applyTogglePause,
  applyUnapproveReviewQuestion,
  computeTimerValue,
  createInitialGameState,
  type GamePhase,
  type GameStateRecord,
  type QuestionDraft,
} from './engine';

export type { GamePhase, GameStateRecord, QuestionDraft };

export interface PresenceRecord {
  id: 'tv';
  open: boolean;
  lastSeen: number;
}

class PerguntaOcultaDB extends Dexie {
  gameState!: Table<GameStateRecord, string>;
  presence!: Table<PresenceRecord, string>;

  constructor() {
    super('pergunta-oculta');
    this.version(1).stores({
      gameState: 'id',
      presence: 'id',
    });
  }
}

export const db = new PerguntaOcultaDB();

function pickBankPair(exclude: string[] = []) {
  const q1 = pickLocalQuestion({ exclude });
  const q2 = pickLocalQuestion({ exclude: [...exclude, q1.id, q1.question] });
  return [
    { id: q1.id, question: q1.question, answer: q1.answer, source: 'bank' as const },
    { question: q2.question, answer: q2.answer, source: 'bank' as const },
  ] as const;
}

export async function ensureGameState(): Promise<GameStateRecord> {
  return db.transaction('rw', db.gameState, async () => {
    const existing = await db.gameState.get('current');
    if (existing) return existing;
    const [first, next] = pickBankPair();
    const initial = createInitialGameState(first, next);
    await db.gameState.put(initial);
    return initial;
  });
}

async function updateGameState(
  fn: (state: GameStateRecord) => GameStateRecord,
): Promise<GameStateRecord | undefined> {
  return db.transaction('rw', db.gameState, async () => {
    const cur = await db.gameState.get('current');
    if (!cur) return undefined;
    const next = fn(cur);
    if (next !== cur) {
      await db.gameState.put(next);
    }
    return next;
  });
}

let reviewEpoch = 0;

/** Perguntas vêm da IA só com IA configurada e fonte 'ai' no lobby; senão, do banco local. */
export function usesAiQuestions(state: Pick<GameStateRecord, 'questionSource'>): boolean {
  return isLlmEnabled() && (state.questionSource ?? 'ai') === 'ai';
}

/** Toda partida nova passa pela revisão, venha a pergunta da IA ou do banco local. */
async function enterReview() {
  const epoch = ++reviewEpoch;
  const nextState = await updateGameState(applyEnterReview);
  if (nextState?.phase === 'review') {
    const ids = (nextState.reviewQuestions ?? []).map((q) => q.id);
    void populateGeneratingReviewSlots(ids, epoch);
  }
  return nextState;
}

function pickDistinctBank(count: number, theme: string | undefined, exclude: string[]) {
  const seen = [...exclude];
  return Array.from({ length: count }, () => {
    const q = pickLocalQuestion({ theme, exclude: seen });
    seen.push(q.id, q.question);
    return { question: q.question, answer: q.answer, source: 'bank' as const };
  });
}

async function populateGeneratingReviewSlots(ids: string[], epoch: number): Promise<void> {
  const CHUNK = 5;
  for (let offset = 0; offset < ids.length; offset += CHUNK) {
    if (epoch !== reviewEpoch) return;
    const cur = await db.gameState.get('current');
    if (!cur || cur.phase !== 'review') return;

    const chunkIds = ids.slice(offset, offset + CHUNK);
    const exclude = [
      ...cur.usedQuestions,
      ...(cur.reviewQuestions ?? []).map((q) => q.question).filter(Boolean),
    ];

    const batch = usesAiQuestions(cur)
      ? await generateQuestionsBatch(chunkIds.length, { theme: cur.reviewTheme, exclude })
      : pickDistinctBank(chunkIds.length, cur.reviewTheme, exclude);

    if (epoch !== reviewEpoch) return;
    await updateGameState((state) => {
      if (state.phase !== 'review') return state;
      return applyResolveReviewQuestions(
        state,
        chunkIds.map((id, i) => ({
          id,
          question: batch[i].question,
          answer: batch[i].answer,
          source: batch[i].source,
        })),
      );
    });
  }
}

async function refreshNextWithAiIfNeeded(expectedRound: number): Promise<void> {
  if (!isLlmEnabled()) return;
  const cur = await db.gameState.get('current');
  if (
    !cur ||
    cur.phase !== 'playing' ||
    cur.round !== expectedRound ||
    cur.round >= cur.rounds ||
    (cur.questionSource ?? 'ai') !== 'ai' ||
    (cur.questionQueue ?? []).length > 0 ||
    cur.nextQuestion.source !== 'bank'
  ) {
    return;
  }

  const generated = await generateQuestion({
    theme: cur.reviewTheme,
    exclude: [...cur.usedQuestions, cur.question.question, cur.nextQuestion.question],
  });
  if (generated.source !== 'ai') return;
  await updateGameState((state) => {
    if (state.round !== expectedRound || state.nextQuestion.source !== 'bank') return state;
    return applySetNextQuestion(state, {
      question: generated.question,
      answer: generated.answer,
      source: 'ai',
    });
  });
}

export const gameActions = {
  addPlayer: () => updateGameState(applyAddPlayer),
  removePlayer: (id: string) => updateGameState((s) => applyRemovePlayer(s, id)),
  renamePlayer: (id: string, name: string) => updateGameState((s) => applyRenamePlayer(s, id, name)),
  cycleAnimal: (id: string) => updateGameState((s) => applyCycleAnimal(s, id)),
  changeRounds: (rounds: number) => updateGameState((s) => applyChangeRounds(s, rounds)),
  changeTurnTime: (turnTime: TurnTime) => updateGameState((s) => applyChangeTurnTime(s, turnTime)),
  changePlayMode: (mode: PlayMode) => updateGameState((s) => applyChangePlayMode(s, mode)),
  changeQuestionSource: (source: QuestionSource) =>
    updateGameState((s) => applyChangeQuestionSource(s, source)),

  startFromLobby: () => enterReview(),

  changeReviewTheme: (theme: string) => updateGameState((s) => applyChangeReviewTheme(s, theme)),
  approveReviewQuestion: (id: string) => updateGameState((s) => applyApproveReviewQuestion(s, id)),
  unapproveReviewQuestion: (id: string) =>
    updateGameState((s) => applyUnapproveReviewQuestion(s, id)),
  approveAllReviewQuestions: () => updateGameState(applyApproveAllReviewQuestions),

  replaceReviewQuestion: (id: string, next: { question: string; answer: string }, source: QuestionOrigin) =>
    updateGameState((s) => applyReplaceReviewQuestion(s, id, next, source)),

  /** Sorteia do banco local uma pergunta que não está em uso (lista, rodada atual, já jogadas, `extraExclude`). */
  drawBankQuestion: async (extraExclude: string[]) => {
    const cur = await db.gameState.get('current');
    const q = pickLocalQuestion({
      theme: cur?.reviewTheme,
      exclude: [
        ...(cur?.usedQuestions ?? []),
        ...(cur ? [cur.question.question, cur.nextQuestion.question] : []),
        ...(cur?.reviewQuestions ?? []).map((r) => r.question).filter(Boolean),
        ...extraExclude,
      ],
    });
    return { question: q.question, answer: q.answer };
  },

  suggestQuestion: async (current: { question: string; answer: string }, options: RegenerateOptions) => {
    const cur = await db.gameState.get('current');
    const exclude = cur
      ? [
          ...cur.usedQuestions,
          cur.question.question,
          cur.nextQuestion.question,
          ...(cur.reviewQuestions ?? []).map((q) => q.question).filter(Boolean),
        ]
      : [];
    return generateCustomQuestion({ current, options, exclude });
  },

  regeneratePendingReviewQuestions: async () => {
    if (getAiGenerating()) return;
    const cur = await db.gameState.get('current');
    const pendingIds = (cur?.reviewQuestions ?? [])
      .filter((q) => q.status === 'pending')
      .map((q) => q.id);
    if (pendingIds.length === 0) return;

    const epoch = ++reviewEpoch;
    await updateGameState((s) => applyMarkReviewGenerating(s, pendingIds));
    await populateGeneratingReviewSlots(pendingIds, epoch);
  },

  startApprovedMatch: () => updateGameState((s) => applyStartFromReview(s)),

  revealWord: (index: number) => updateGameState((s) => applyRevealWord(s, index)),
  revealAll: () => updateGameState((s) => applyRevealAll(s)),
  endGame: () => {
    reviewEpoch += 1;
    return updateGameState((s) => {
      const [first, next] = pickBankPair();
      return applyEndGame(s, first, next);
    });
  },
  markCorrect: () => updateGameState((s) => applyMarkCorrect(s)),
  markWrong: () => updateGameState((s) => applyMarkWrong(s)),
  togglePause: () => updateGameState((s) => applyTogglePause(s)),

  nextRound: async () => {
    const nextState = await updateGameState((s) => {
      const q = pickLocalQuestion({
        exclude: [...s.usedQuestions, s.question.question, s.nextQuestion.question],
      });
      return applyNextRound(s, { question: q.question, answer: q.answer, source: 'bank' });
    });
    if (nextState?.phase === 'playing') {
      void refreshNextWithAiIfNeeded(nextState.round);
    }
    return nextState;
  },

  playAgain: () => enterReview(),

  backToLobby: () => {
    reviewEpoch += 1;
    return updateGameState(applyBackToLobby);
  },

  regenerateNext: async () => {
    if (getAiGenerating()) return;
    const cur = await db.gameState.get('current');
    if (!cur) return;
    const generated = await generateQuestion({
      theme: cur.reviewTheme,
      exclude: [...cur.usedQuestions, cur.question.question, cur.nextQuestion.question],
    });
    await updateGameState((s) =>
      applySetNextQuestion(s, {
        question: generated.question,
        answer: generated.answer,
        source: generated.source,
      }),
    );
  },

  generateDraft: async (theme: string): Promise<{ question: string; answer: string }> => {
    const cur = await db.gameState.get('current');
    const generated = await generateQuestion({
      theme,
      exclude: cur ? [...cur.usedQuestions, cur.question.question] : [],
    });
    return { question: generated.question, answer: generated.answer };
  },

  saveNext: (draft: QuestionDraft) => updateGameState((s) => applySetNextQuestion(s, draft)),
};

export function useGameState(): GameStateRecord | undefined {
  useEffect(() => {
    void ensureGameState();
  }, []);
  return useLiveQuery(() => db.gameState.get('current'));
}

export function useLiveTimer(state: GameStateRecord | undefined): TimerValue {
  const [now, setNow] = useState(() => Date.now());
  const running = Boolean(
    state && state.phase === 'playing' && state.turnTime !== null && !state.timerPaused,
  );

  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [running, state?.timerEndsAt]);

  return state ? computeTimerValue(state, now) : { secondsLeft: null, paused: false };
}

export function useRegisterTvPresence(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;

    const beat = () => {
      void db.presence.put({ id: 'tv', open: true, lastSeen: Date.now() });
    };
    const close = () => {
      void db.presence.put({ id: 'tv', open: false, lastSeen: Date.now() });
    };

    beat();
    const id = window.setInterval(beat, 4_000);
    window.addEventListener('pagehide', close);
    window.addEventListener('beforeunload', close);

    return () => {
      window.clearInterval(id);
      window.removeEventListener('pagehide', close);
      window.removeEventListener('beforeunload', close);
      close();
    };
  }, [enabled]);
}

export function useTvConnected(): boolean {
  const rec = useLiveQuery(() => db.presence.get('tv'));
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 3_000);
    return () => window.clearInterval(id);
  }, []);

  return Boolean(rec?.open && now - rec.lastSeen < 10_000);
}
