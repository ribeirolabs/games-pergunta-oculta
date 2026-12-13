import type { Player, Question, ReviewQuestion } from '../types';
import { splitWords } from '../lib/game';

export const MOCK_PLAYERS: Player[] = [
  { id: 'p1', name: 'Bia', animal: 'fox', score: 9 },
  { id: 'p2', name: 'Leo', animal: 'bear', score: 14 },
  { id: 'p3', name: 'Nina', animal: 'cat', score: 6 },
  { id: 'p4', name: 'Davi', animal: 'frog', score: 11 },
];

function q(id: string, question: string, answer: string, source: Question['source'] = 'ai'): Question {
  return { id, question, words: splitWords(question), answer, source };
}

/** Perguntas de exemplo com 10, 15 e 20 palavras. */
export const MOCK_QUESTIONS = {
  short: q('q-001', 'Qual o nome do martelo mágico usado pelo herói Thor?', 'Mjölnir'),
  medium: q('q-002', 'Em que ano o homem pisou na Lua pela primeira vez na missão Apollo 11?', '1969'),
  long: q('q-003', 'Qual é o nome do pintor holandês que cortou parte da própria orelha e pintou o quadro A Noite Estrelada?', 'Vincent van Gogh'),
};

/** Usado só para simular "Gerar com IA" no preview. */
export const MOCK_AI_POOL = [
  { question: 'Qual planeta do Sistema Solar é conhecido como Planeta Vermelho?', answer: 'Marte' },
  { question: 'Quantos jogadores de cada time ficam em quadra numa partida de vôlei?', answer: 'Seis' },
  { question: 'Qual é o maior oceano do planeta Terra?', answer: 'Pacífico' },
  { question: 'Em que país fica a cidade inca de Machu Picchu?', answer: 'Peru' },
];

/** Perguntas geradas para a revisão antes da partida (6 aprovadas, 4 pendentes). */
export const MOCK_REVIEW: ReviewQuestion[] = [
  ['Qual planeta do Sistema Solar é conhecido como Planeta Vermelho?', 'Marte'],
  ['Quantos jogadores de cada time ficam em quadra numa partida de vôlei?', 'Seis'],
  ['Qual é o maior oceano do planeta Terra?', 'Pacífico'],
  ['Em que país fica a cidade inca de Machu Picchu?', 'Peru'],
  ['Qual o nome do martelo mágico usado pelo herói Thor?', 'Mjölnir'],
  ['Quem pintou o famoso quadro conhecido como Mona Lisa?', 'Leonardo da Vinci'],
  ['Qual metal fica líquido em temperatura ambiente e era usado em termômetros?', 'Mercúrio'],
  ['Em que ano o homem pisou na Lua pela primeira vez?', '1969'],
  ['Qual é a capital da Austrália?', 'Camberra'],
  ['Quantos lados tem um hexágono?', 'Seis'],
].map(([question, answer], i) => ({ id: `r${i + 1}`, question, answer, status: i < 6 ? 'approved' : 'pending' }));
