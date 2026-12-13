/**
 * Preview de todas as telas com estado simulado.
 * Não faz parte do jogo: serve para ver/testar os componentes e como exemplo de uso.
 * Ex.: renderize <Preview /> numa rota de dev. A URL aceita #lobby, #review, #stage, #stage-tv, #round-end, #round-none, #podium, #host.
 */
import { useEffect, useState } from 'react';
import type { Player, QuestionSource, ReviewQuestion, TurnStep, TurnTime } from '../types';
import { ANIMALS } from '../types';
import { roundPoints } from '../lib/game';
import { MOCK_AI_POOL, MOCK_PLAYERS, MOCK_QUESTIONS, MOCK_REVIEW } from '../data/mock';
import { ScreenFrame } from '../components/ScreenFrame';
import { LobbyScreen } from '../screens/LobbyScreen';
import { StageScreen } from '../screens/StageScreen';
import { RoundEndOverlay } from '../screens/RoundEndOverlay';
import { PodiumScreen } from '../screens/PodiumScreen';
import { HostPanelScreen, type NextQuestionDraft } from '../screens/HostPanelScreen';
import { QuestionReviewScreen } from '../screens/QuestionReviewScreen';

const SCREENS = ['lobby', 'review', 'stage', 'stage-tv', 'round-end', 'round-none', 'podium', 'host'] as const;
type ScreenId = (typeof SCREENS)[number];
const LABEL: Record<ScreenId, string> = {
  lobby: 'Lobby',
  review: 'Perguntas (IA)',
  stage: 'Palco',
  'stage-tv': 'Palco (TV)',
  'round-end': 'Fim de rodada',
  'round-none': 'Ninguém acertou',
  podium: 'Pódio',
  host: 'Painel',
};

const TURN_SECONDS = 60;

export function Preview() {
  const fromHash = () => {
    const h = window.location.hash.slice(1) as ScreenId;
    return SCREENS.includes(h) ? h : 'stage';
  };
  const [screen, setScreen] = useState<ScreenId>(fromHash);
  const [chrome] = useState(() => !new URLSearchParams(window.location.search).has('bare'));
  const [size] = useState(() => new URLSearchParams(window.location.search).get('words') ?? '10');
  const question = size === '20' ? MOCK_QUESTIONS.long : size === '15' ? MOCK_QUESTIONS.medium : MOCK_QUESTIONS.short;

  // Lobby
  const [players, setPlayers] = useState<Player[]>(MOCK_PLAYERS);
  const [rounds, setRounds] = useState(10);
  const [turnTime, setTurnTime] = useState<TurnTime>(60);
  const [source, setSource] = useState<QuestionSource>(() => (new URLSearchParams(window.location.search).get('source') as QuestionSource) ?? 'ai');
  const [review, setReview] = useState<ReviewQuestion[]>(MOCK_REVIEW);
  const [theme, setTheme] = useState('');

  // Rodada
  const initialStep = (new URLSearchParams(window.location.search).get('step') as TurnStep) ?? 'guess';
  const [revealed, setRevealed] = useState<number[]>(() => (initialStep === 'guess' ? [0, 4, 8, 9] : [0, 8, 9]).filter((i) => i < question.words.length));
  const [latest, setLatest] = useState<number | null>(initialStep === 'guess' ? 4 : null);
  const [step, setStep] = useState<TurnStep>(initialStep);
  const [seconds, setSeconds] = useState(() => Number(new URLSearchParams(window.location.search).get('t') ?? 42));
  const [paused, setPaused] = useState(() => new URLSearchParams(window.location.search).has('static'));
  const [next, setNext] = useState<NextQuestionDraft>({ ...MOCK_AI_POOL[0], source: 'ai' });
  const [aiIdx, setAiIdx] = useState(0);

  useEffect(() => {
    const onHash = () => setScreen(fromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (paused || seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [paused, seconds]);

  const reveal = (i: number) => {
    setRevealed((r) => (r.includes(i) ? r : [...r, i]));
    setLatest(i);
    setStep('guess');
  };
  const nextTurn = () => {
    setStep('choose');
    setLatest(null);
    setSeconds(TURN_SECONDS);
  };
  const nextAi = () => {
    const n = aiIdx + 1;
    setAiIdx(n);
    return MOCK_AI_POOL[n % MOCK_AI_POOL.length];
  };

  const common = {
    round: 2,
    totalRounds: rounds,
    players,
    activePlayerId: 'p1',
    question,
    revealed,
    latestRevealed: latest,
    step,
    timer: { secondsLeft: seconds, paused },
  };
  const winner = { type: 'winner' as const, player: players[0], points: roundPoints(question.words.length, revealed.length) };

  let content;
  if (screen === 'lobby') {
    content = (
      <LobbyScreen
        players={players}
        rounds={rounds}
        turnTime={turnTime}
        onAddPlayer={() => {
          const used = new Set(players.map((p) => p.animal));
          const animal = ANIMALS.find((a) => !used.has(a)) ?? 'fox';
          setPlayers([...players, { id: crypto.randomUUID(), name: `Jogador ${players.length + 1}`, animal, score: 0 }]);
        }}
        onRemovePlayer={(id) => setPlayers(players.filter((p) => p.id !== id))}
        onRenamePlayer={(id, name) => setPlayers(players.map((p) => (p.id === id ? { ...p, name } : p)))}
        onCycleAnimal={(id) => {
          const used = new Set(players.filter((p) => p.id !== id).map((p) => p.animal));
          setPlayers(
            players.map((p) => {
              if (p.id !== id) return p;
              let i = ANIMALS.indexOf(p.animal);
              do i = (i + 1) % ANIMALS.length;
              while (used.has(ANIMALS[i]));
              return { ...p, animal: ANIMALS[i] };
            }),
          );
        }}
        onChangeRounds={setRounds}
        onChangeTurnTime={setTurnTime}
        questionSource={source}
        aiEnabled
        onChangeQuestionSource={setSource}
        onStart={() => setScreen(source === 'ai' ? 'review' : 'stage')}
      />
    );
  } else if (screen === 'review') {
    const setStatus = (id: string, status: ReviewQuestion['status']) => setReview((r) => r.map((q) => (q.id === id ? { ...q, status } : q)));
    const regenerate = (ids: string[]) => {
      ids.forEach((id) => setStatus(id, 'generating'));
      ids.forEach((id, k) =>
        setTimeout(() => {
          const g = nextAi();
          setReview((r) => r.map((q) => (q.id === id ? { ...q, question: g.question, answer: g.answer, status: 'pending' } : q)));
        }, 600 + k * 250),
      );
    };
    content = (
      <QuestionReviewScreen
        questions={review}
        theme={theme}
        onChangeTheme={setTheme}
        onApprove={(id) => setStatus(id, 'approved')}
        onUnapprove={(id) => setStatus(id, 'pending')}
        onRegenerate={(id) => regenerate([id])}
        onRegeneratePending={() => regenerate(review.filter((q) => q.status === 'pending').map((q) => q.id))}
        onApproveAll={() => setReview((r) => r.map((q) => (q.status === 'pending' ? { ...q, status: 'approved' } : q)))}
        onBack={() => setScreen('lobby')}
        onStartGame={() => setScreen('stage')}
      />
    );
  } else if (screen === 'stage' || screen === 'stage-tv' || screen === 'round-end' || screen === 'round-none') {
    content = (
      <div className="relative h-full w-full">
        <StageScreen
          {...common}
          mode={screen === 'stage' ? 'full' : 'tv'}
          turnSeconds={turnTime}
          onRevealWord={reveal}
          onTogglePause={() => setPaused((p) => !p)}
          onRevealAll={() => setRevealed(question.words.map((_, i) => i))}
          onEndGame={() => setScreen('lobby')}
          onWrong={nextTurn}
          onCorrect={() => setScreen('round-end')}
        />
        {screen === 'round-end' && <RoundEndOverlay question={question} result={winner} round={2} totalRounds={rounds} onNext={() => setScreen('stage')} />}
        {screen === 'round-none' && <RoundEndOverlay question={question} result={{ type: 'none' }} round={2} totalRounds={rounds} onNext={() => setScreen('stage')} />}
      </div>
    );
  } else if (screen === 'podium') {
    content = (
      <PodiumScreen
        players={[
          { ...players[0], score: 28 },
          { ...players[1], score: 32 },
          { ...players[2], score: 15 },
          { ...players[3], score: 21 },
        ]}
        onPlayAgain={() => setScreen('stage')}
        onBackToLobby={() => setScreen('lobby')}
      />
    );
  } else {
    content = (
      <HostPanelScreen
        {...common}
        nextPlayerId="p2"
        tvConnected
        nextQuestion={next}
        onRevealWord={reveal}
        onRevealAll={() => setRevealed(question.words.map((_, i) => i))}
        onEndGame={() => setScreen('lobby')}
        onCorrect={() => setScreen('round-end')}
        onWrong={nextTurn}
        onTogglePause={() => setPaused((p) => !p)}
        onOpenTv={() => window.open('#stage-tv', '_blank')}
        onRegenerateNext={() => setNext({ ...nextAi(), source: 'ai' })}
        onGenerateDraft={async () => nextAi()}
        onSaveNext={setNext}
      />
    );
  }

  const isHost = screen === 'host' || screen === 'review';
  return (
    <div className="flex h-screen flex-col bg-ink">
      {chrome && (
        <nav className="flex gap-2 p-2">
          {SCREENS.map((s) => (
            <a key={s} href={`#${s}`} className={`rounded-lg px-3 py-1.5 font-body text-sm font-black no-underline ${s === screen ? 'bg-brand-yellow text-well' : 'bg-panel text-white'}`}>
              {LABEL[s]}
            </a>
          ))}
        </nav>
      )}
      <div className="min-h-0 flex-1">
        <ScreenFrame width={isHost ? 1440 : 1920} height={isHost ? 900 : 1080}>
          {content}
        </ScreenFrame>
      </div>
    </div>
  );
}
