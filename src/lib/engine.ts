import {
  ANIMALS,
  type Player,
  type PlayMode,
  type Question,
  type QuestionOrigin,
  type QuestionSource,
  type ReviewQuestion,
  type RoundResult,
  type TimerValue,
  type TurnStep,
  type TurnTime,
} from '../types';
import { roundPoints, splitWords } from './game';

export type GamePhase = 'lobby' | 'review' | 'playing' | 'round-end' | 'podium';

export interface QuestionDraft {
  question: string;
  answer: string;
  source: QuestionOrigin;
}

export interface GameStateRecord {
  id: 'current';
  phase: GamePhase;
  playMode?: PlayMode;
  questionSource?: QuestionSource;
  reviewTheme?: string;
  reviewQuestions?: ReviewQuestion[];
  questionQueue?: QuestionDraft[];
  players: Player[];
  rounds: number;
  turnTime: TurnTime;
  round: number;
  activePlayerId: string;
  question: Question;
  nextQuestion: QuestionDraft;
  usedQuestions: string[];
  revealed: number[];
  latestRevealed: number | null;
  step: TurnStep;
  timerEndsAt: number | null;
  timerRemainingMs: number | null;
  timerPaused: boolean;
  roundResult: RoundResult | null;
}

const DEFAULT_PLAYERS: readonly Player[] = [
  { id: 'p1', name: 'Bia', animal: 'fox', score: 0 },
  { id: 'p2', name: 'Leo', animal: 'bear', score: 0 },
  { id: 'p3', name: 'Nina', animal: 'cat', score: 0 },
  { id: 'p4', name: 'Davi', animal: 'frog', score: 0 },
];

export function toQuestion(draft: QuestionDraft, id?: string): Question {
  const question = draft.question.trim();
  return {
    id:
      id ??
      (typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `q-${Date.now()}`),
    question,
    words: splitWords(question),
    answer: draft.answer.trim(),
    source: draft.source,
  };
}

export function createInitialGameState(
  first: QuestionDraft & { id?: string },
  next: QuestionDraft,
): GameStateRecord {
  return {
    id: 'current',
    phase: 'lobby',
    playMode: 'dual',
    questionSource: 'ai',
    reviewTheme: '',
    reviewQuestions: [],
    questionQueue: [],
    players: DEFAULT_PLAYERS.map((p) => ({ ...p })),
    rounds: 10,
    turnTime: 60,
    round: 1,
    activePlayerId: 'p1',
    question: toQuestion(first, first.id),
    nextQuestion: next,
    usedQuestions: [],
    revealed: [],
    latestRevealed: null,
    step: 'choose',
    timerEndsAt: null,
    timerRemainingMs: null,
    timerPaused: false,
    roundResult: null,
  };
}

export function computeTimerValue(state: GameStateRecord, now = Date.now()): TimerValue {
  if (state.turnTime === null) {
    return { secondsLeft: null, paused: false };
  }
  if (state.phase !== 'playing') {
    return {
      secondsLeft: Math.max(0, Math.ceil((state.timerRemainingMs ?? 0) / 1000)),
      paused: true,
    };
  }
  if (state.timerPaused) {
    return {
      secondsLeft: Math.max(0, Math.ceil((state.timerRemainingMs ?? state.turnTime * 1000) / 1000)),
      paused: true,
    };
  }
  const ms = Math.max(0, (state.timerEndsAt ?? now) - now);
  return { secondsLeft: Math.ceil(ms / 1000), paused: false };
}

export function getNextPlayerId(players: Player[], activePlayerId: string): string | undefined {
  if (players.length === 0) return undefined;
  const idx = players.findIndex((p) => p.id === activePlayerId);
  if (idx === -1) return players[0].id;
  return players[(idx + 1) % players.length].id;
}

/** `paused`: começa parado com o tempo cheio (1ª rodada de uma partida nova). */
function startTurnTimer(turnTime: TurnTime, now: number, paused = false) {
  if (turnTime === null) {
    return { timerEndsAt: null, timerRemainingMs: null, timerPaused: false };
  }
  const ms = turnTime * 1000;
  if (paused) return { timerEndsAt: null, timerRemainingMs: ms, timerPaused: true };
  return { timerEndsAt: now + ms, timerRemainingMs: ms, timerPaused: false };
}

function freezeTimer(state: GameStateRecord, now: number) {
  if (state.turnTime === null) {
    return { timerEndsAt: null, timerRemainingMs: null, timerPaused: false };
  }
  const remaining = state.timerPaused
    ? (state.timerRemainingMs ?? state.turnTime * 1000)
    : Math.max(0, (state.timerEndsAt ?? now) - now);
  return { timerEndsAt: null, timerRemainingMs: remaining, timerPaused: true };
}

function appendUsed(used: string[], entries: (string | undefined)[]): string[] {
  const set = new Set(used);
  for (const entry of entries) {
    if (entry) set.add(entry);
  }
  return [...set];
}

export function applyAddPlayer(state: GameStateRecord): GameStateRecord {
  if (state.players.length >= 8) return state;
  const usedAnimals = new Set(state.players.map((p) => p.animal));
  const animal = ANIMALS.find((a) => !usedAnimals.has(a)) ?? ANIMALS[0];
  const usedIds = new Set(state.players.map((p) => p.id));
  let n = state.players.length + 1;
  while (usedIds.has(`p${n}`)) n++;
  const player: Player = {
    id: `p${n}`,
    name: `Jogador ${state.players.length + 1}`,
    animal,
    score: 0,
  };
  return { ...state, players: [...state.players, player] };
}

export function applyRemovePlayer(state: GameStateRecord, id: string): GameStateRecord {
  if (state.players.length <= 2) return state;
  const players = state.players.filter((p) => p.id !== id);
  if (players.length === state.players.length) return state;
  return {
    ...state,
    players,
    activePlayerId: state.activePlayerId === id ? players[0].id : state.activePlayerId,
  };
}

export function applyRenamePlayer(
  state: GameStateRecord,
  id: string,
  name: string,
): GameStateRecord {
  if (!state.players.some((p) => p.id === id)) return state;
  return {
    ...state,
    players: state.players.map((p) => (p.id === id ? { ...p, name } : p)),
  };
}

export function applyCycleAnimal(state: GameStateRecord, id: string): GameStateRecord {
  const player = state.players.find((p) => p.id === id);
  if (!player) return state;
  const taken = new Set(state.players.filter((p) => p.id !== id).map((p) => p.animal));
  const startIdx = ANIMALS.indexOf(player.animal);
  let nextAnimal = player.animal;
  for (let offset = 1; offset <= ANIMALS.length; offset++) {
    const candidate = ANIMALS[(startIdx + offset) % ANIMALS.length];
    if (!taken.has(candidate)) {
      nextAnimal = candidate;
      break;
    }
  }
  if (nextAnimal === player.animal) return state;
  return {
    ...state,
    players: state.players.map((p) => (p.id === id ? { ...p, animal: nextAnimal } : p)),
  };
}

export function applyChangeRounds(state: GameStateRecord, rounds: number): GameStateRecord {
  if (!Number.isFinite(rounds) || rounds < 1 || rounds === state.rounds) return state;
  return { ...state, rounds };
}

export function applyChangeTurnTime(state: GameStateRecord, turnTime: TurnTime): GameStateRecord {
  if (turnTime === state.turnTime) return state;
  return { ...state, turnTime };
}

export function applyChangePlayMode(state: GameStateRecord, playMode: PlayMode): GameStateRecord {
  if ((state.playMode ?? 'dual') === playMode) return state;
  return { ...state, playMode };
}

export function applyChangeQuestionSource(
  state: GameStateRecord,
  questionSource: QuestionSource,
): GameStateRecord {
  if ((state.questionSource ?? 'ai') === questionSource) return state;
  return { ...state, questionSource };
}

export function applyChangeReviewTheme(
  state: GameStateRecord,
  reviewTheme: string,
): GameStateRecord {
  if ((state.reviewTheme ?? '') === reviewTheme) return state;
  return { ...state, reviewTheme };
}

export function applyEnterReview(state: GameStateRecord): GameStateRecord {
  if (state.players.length < 2 || !state.players.every((p) => p.name.trim())) return state;
  const players = state.players.map((p) => ({ ...p, name: p.name.trim(), score: 0 }));
  const reviewQuestions: ReviewQuestion[] = Array.from({ length: state.rounds }, (_, i) => ({
    id: `r-${i + 1}`,
    question: '',
    answer: '',
    status: 'generating',
  }));
  return {
    ...state,
    phase: 'review',
    players,
    reviewQuestions,
    questionQueue: [],
    revealed: [],
    latestRevealed: null,
    roundResult: null,
  };
}

export function applyApproveReviewQuestion(
  state: GameStateRecord,
  id: string,
): GameStateRecord {
  const list = state.reviewQuestions ?? [];
  if (!list.some((q) => q.id === id && q.status === 'pending')) return state;
  return {
    ...state,
    reviewQuestions: list.map((q) =>
      q.id === id && q.status === 'pending' ? { ...q, status: 'approved' } : q,
    ),
  };
}

export function applyUnapproveReviewQuestion(
  state: GameStateRecord,
  id: string,
): GameStateRecord {
  const list = state.reviewQuestions ?? [];
  if (!list.some((q) => q.id === id && q.status === 'approved')) return state;
  return {
    ...state,
    reviewQuestions: list.map((q) =>
      q.id === id && q.status === 'approved' ? { ...q, status: 'pending' } : q,
    ),
  };
}

export function applyApproveAllReviewQuestions(state: GameStateRecord): GameStateRecord {
  const list = state.reviewQuestions ?? [];
  if (!list.some((q) => q.status === 'pending')) return state;
  return {
    ...state,
    reviewQuestions: list.map((q) => (q.status === 'pending' ? { ...q, status: 'approved' } : q)),
  };
}

export function applyMarkReviewGenerating(
  state: GameStateRecord,
  ids: string[],
): GameStateRecord {
  if (ids.length === 0) return state;
  const idSet = new Set(ids);
  const list = state.reviewQuestions ?? [];
  return {
    ...state,
    reviewQuestions: list.map((q) => (idSet.has(q.id) ? { ...q, status: 'generating' } : q)),
  };
}

export function applyResolveReviewQuestions(
  state: GameStateRecord,
  items: Array<{ id: string; question: string; answer: string; source?: QuestionOrigin }>,
): GameStateRecord {
  if (items.length === 0) return state;
  const byId = new Map(items.map((item) => [item.id, item]));
  const list = state.reviewQuestions ?? [];
  let changed = false;
  const next = list.map((q) => {
    const update = byId.get(q.id);
    if (!update || q.status !== 'generating') return q;
    changed = true;
    return {
      ...q,
      question: update.question.trim(),
      answer: update.answer.trim(),
      source: update.source,
      status: 'pending' as const,
    };
  });
  return changed ? { ...state, reviewQuestions: next } : state;
}

export function applyStartFromReview(
  state: GameStateRecord,
  now = Date.now(),
): GameStateRecord {
  if (state.phase !== 'review') return state;
  const list = state.reviewQuestions ?? [];
  if (list.length === 0 || !list.every((q) => q.status === 'approved')) return state;
  const players = state.players.map((p) => ({ ...p, name: p.name.trim(), score: 0 }));
  const drafts: QuestionDraft[] = list.map((q) => ({
    question: q.question.trim(),
    answer: q.answer.trim(),
    source: q.source ?? 'ai',
  }));
  const [first, second, ...rest] = drafts;
  const question = toQuestion(first);
  return {
    ...state,
    phase: 'playing',
    players,
    rounds: drafts.length,
    round: 1,
    activePlayerId: players[0].id,
    question,
    nextQuestion: second ?? first,
    questionQueue: rest,
    reviewQuestions: [],
    usedQuestions: appendUsed(
      state.usedQuestions,
      drafts.map((d) => d.question),
    ),
    revealed: [],
    latestRevealed: null,
    step: 'choose',
    roundResult: null,
    ...startTurnTimer(state.turnTime, now, true),
  };
}

export function applyStartGame(
  state: GameStateRecord,
  first: QuestionDraft & { id?: string },
  next: QuestionDraft,
  now = Date.now(),
): GameStateRecord {
  if (state.players.length < 2 || !state.players.every((p) => p.name.trim())) return state;
  const players = state.players.map((p) => ({ ...p, name: p.name.trim(), score: 0 }));
  const question = toQuestion(first, first.id);
  return {
    ...state,
    phase: 'playing',
    players,
    round: 1,
    activePlayerId: players[0].id,
    question,
    nextQuestion: next,
    questionQueue: [],
    reviewQuestions: [],
    usedQuestions: appendUsed(state.usedQuestions, [first.id, first.question, question.question]),
    revealed: [],
    latestRevealed: null,
    step: 'choose',
    roundResult: null,
    ...startTurnTimer(state.turnTime, now, true),
  };
}

export function applyRevealWord(
  state: GameStateRecord,
  index: number,
  now = Date.now(),
): GameStateRecord {
  if (state.phase !== 'playing' || state.step !== 'choose') return state;
  if (index < 0 || index >= state.question.words.length || state.revealed.includes(index)) {
    return state;
  }
  const revealed = [...state.revealed, index];
  if (revealed.length >= state.question.words.length) {
    return {
      ...state,
      phase: 'round-end',
      revealed,
      latestRevealed: index,
      roundResult: { type: 'none' },
      ...freezeTimer(state, now),
    };
  }
  return {
    ...state,
    revealed,
    latestRevealed: index,
    step: 'guess',
  };
}

export function applyRevealAll(state: GameStateRecord, now = Date.now()): GameStateRecord {
  if (state.phase !== 'playing') return state;
  return {
    ...state,
    phase: 'round-end',
    revealed: state.question.words.map((_, i) => i),
    latestRevealed: null,
    roundResult: { type: 'none' },
    ...freezeTimer(state, now),
  };
}

export function applyEndGame(
  state: GameStateRecord,
  first: QuestionDraft & { id?: string },
  next: QuestionDraft,
): GameStateRecord {
  const players = state.players.map((p) => ({ ...p, score: 0 }));
  return {
    id: 'current',
    phase: 'lobby',
    playMode: state.playMode ?? 'dual',
    questionSource: 'ai',
    reviewTheme: '',
    reviewQuestions: [],
    questionQueue: [],
    players,
    rounds: 10,
    turnTime: 60,
    round: 1,
    activePlayerId: players[0]?.id ?? 'p1',
    question: toQuestion(first, first.id),
    nextQuestion: next,
    usedQuestions: [],
    revealed: [],
    latestRevealed: null,
    step: 'choose',
    timerEndsAt: null,
    timerRemainingMs: null,
    timerPaused: false,
    roundResult: null,
  };
}

export function applyMarkCorrect(state: GameStateRecord, now = Date.now()): GameStateRecord {
  if (state.phase !== 'playing') return state;
  const active = state.players.find((p) => p.id === state.activePlayerId);
  if (!active) return state;
  const points = roundPoints(state.question.words.length, state.revealed.length);
  const updatedWinner: Player = { ...active, score: active.score + points };
  return {
    ...state,
    phase: 'round-end',
    players: state.players.map((p) => (p.id === updatedWinner.id ? updatedWinner : p)),
    roundResult: { type: 'winner', player: updatedWinner, points },
    ...freezeTimer(state, now),
  };
}

export function applyMarkWrong(state: GameStateRecord, now = Date.now()): GameStateRecord {
  if (state.phase !== 'playing') return state;
  const nextId = getNextPlayerId(state.players, state.activePlayerId);
  if (!nextId) return state;
  return {
    ...state,
    activePlayerId: nextId,
    step: 'choose',
    latestRevealed: null,
    ...startTurnTimer(state.turnTime, now),
  };
}

export function applyTogglePause(state: GameStateRecord, now = Date.now()): GameStateRecord {
  if (state.phase !== 'playing' || state.turnTime === null) return state;
  if (!state.timerPaused) {
    const rem = Math.max(0, (state.timerEndsAt ?? now) - now);
    if (rem <= 0) return state;
    return { ...state, timerPaused: true, timerRemainingMs: rem, timerEndsAt: null };
  }
  const rem = state.timerRemainingMs ?? state.turnTime * 1000;
  return { ...state, timerPaused: false, timerEndsAt: now + rem };
}

export function applyNextRound(
  state: GameStateRecord,
  fallbackNext: QuestionDraft,
  now = Date.now(),
): GameStateRecord {
  if (state.phase !== 'round-end') return state;
  if (state.round >= state.rounds) {
    return { ...state, phase: 'podium' };
  }
  const question = toQuestion(state.nextQuestion);
  const nextId = getNextPlayerId(state.players, state.activePlayerId) ?? state.activePlayerId;
  const queue = state.questionQueue ?? [];
  const nextQuestion = queue.length > 0 ? queue[0] : fallbackNext;
  const questionQueue = queue.length > 0 ? queue.slice(1) : [];
  return {
    ...state,
    phase: 'playing',
    round: state.round + 1,
    activePlayerId: nextId,
    question,
    nextQuestion,
    questionQueue,
    usedQuestions: appendUsed(state.usedQuestions, [state.nextQuestion.question, question.question]),
    revealed: [],
    latestRevealed: null,
    step: 'choose',
    roundResult: null,
    ...startTurnTimer(state.turnTime, now),
  };
}

export function applyPlayAgain(
  state: GameStateRecord,
  first: QuestionDraft & { id?: string },
  next: QuestionDraft,
  now = Date.now(),
): GameStateRecord {
  if (state.players.length < 2) return state;
  const players = state.players.map((p) => ({ ...p, score: 0 }));
  const question = toQuestion(first, first.id);
  return {
    ...state,
    phase: 'playing',
    players,
    round: 1,
    activePlayerId: players[0].id,
    question,
    nextQuestion: next,
    questionQueue: [],
    reviewQuestions: [],
    usedQuestions: appendUsed(state.usedQuestions, [first.id, first.question, question.question]),
    revealed: [],
    latestRevealed: null,
    step: 'choose',
    roundResult: null,
    ...startTurnTimer(state.turnTime, now, true),
  };
}

export function applyBackToLobby(state: GameStateRecord): GameStateRecord {
  return {
    ...state,
    phase: 'lobby',
    players: state.players.map((p) => ({ ...p, score: 0 })),
    round: 1,
    reviewQuestions: [],
    questionQueue: [],
    revealed: [],
    latestRevealed: null,
    step: 'choose',
    timerEndsAt: null,
    timerRemainingMs: null,
    timerPaused: false,
    roundResult: null,
  };
}

export function applySetNextQuestion(
  state: GameStateRecord,
  next: QuestionDraft,
): GameStateRecord {
  return { ...state, nextQuestion: next };
}

/** Troca uma pergunta da revisão; ela volta como 'pending'. */
export function applyReplaceReviewQuestion(
  state: GameStateRecord,
  id: string,
  next: { question: string; answer: string },
  source: QuestionOrigin = 'ai',
): GameStateRecord {
  const list = state.reviewQuestions ?? [];
  if (!list.some((q) => q.id === id)) return state;
  return {
    ...state,
    reviewQuestions: list.map((q) =>
      q.id === id
        ? { ...q, question: next.question.trim(), answer: next.answer.trim(), source, status: 'pending' }
        : q,
    ),
  };
}
