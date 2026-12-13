export const ANIMALS = ['fox', 'bear', 'cat', 'frog', 'rabbit', 'mouse', 'turtle', 'lion'] as const;
export type Animal = (typeof ANIMALS)[number];

export interface Player {
  id: string;
  name: string;
  /** O bichinho define a cor do jogador (ver ANIMAL_COLOR). */
  animal: Animal;
  score: number;
}

export type QuestionOrigin = 'ai' | 'manual' | 'bank';

export interface Question {
  id: string;
  /** Pergunta completa, ex.: "Qual o nome do martelo mágico usado pelo herói Thor?" */
  question: string;
  /** Palavras na ordem; normalmente question.split(/\s+/). */
  words: string[];
  answer: string;
  /** De onde veio a pergunta (mostrado no painel do apresentador). */
  source?: QuestionOrigin;
}

/** Passo do turno: primeiro escolhe uma palavra, depois dá o palpite. */
export type TurnStep = 'choose' | 'guess';

/** Tempo por turno em segundos; null = sem limite. */
export type TurnTime = 30 | 45 | 60 | 90 | null;

export interface TimerValue {
  /** Segundos restantes; null quando o tempo por turno é "sem limite". */
  secondsLeft: number | null;
  paused?: boolean;
}

/** Modo do Palco: 'full' tem os botões de ação; 'tv' só mostra (o painel controla). */
export type StageMode = 'full' | 'tv';

/** Modo de tela da partida: 'dual' = Apresentador + TV; 'single' = Tela única (Palco editável). */
export type PlayMode = 'dual' | 'single';

export type RoundResult =
  | { type: 'winner'; player: Player; points: number }
  | { type: 'none' };

/** De onde vêm as perguntas da partida (escolhido no Lobby). */
export type QuestionSource = 'local' | 'ai';

/** Uma pergunta na revisão antes da partida (tela "Perguntas da partida"). */
export interface ReviewQuestion {
  id: string;
  question: string;
  answer: string;
  status: 'pending' | 'approved' | 'generating';
  /** De onde veio a pergunta; ausente = 'ai'. */
  source?: QuestionOrigin;
}
