import { useEffect, useState, useSyncExternalStore } from 'react';
import { Avatar } from './components/Avatar';
import { SparkleIcon } from './components/icons';
import { ScreenFrame } from './components/ScreenFrame';
import { getAiGenerating, isLlmEnabled, subscribeAiGenerating } from './lib/ai';
import {
  gameActions,
  usesAiQuestions,
  useGameState,
  useLiveTimer,
  useRegisterTvPresence,
  useTvConnected,
} from './lib/db';
import { getNextPlayerId } from './lib/engine';
import { Preview } from './preview/Preview';
import { HostPanelScreen } from './screens/HostPanelScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { PodiumScreen } from './screens/PodiumScreen';
import { QuestionReviewScreen } from './screens/QuestionReviewScreen';
import {
  RegenerateQuestionOverlay,
  type QuestionDraft as RegenDraft,
} from './screens/RegenerateQuestionDialog';
import { RoundEndOverlay } from './screens/RoundEndOverlay';
import { StageScreen } from './screens/StageScreen';
import type { Player } from './types';

interface RegenTarget {
  /** Id da pergunta da revisão, ou 'next' para a próxima pergunta do painel. */
  id: string;
  round: number;
  current: RegenDraft;
}

function useRegenerateDialog() {
  const [target, setTarget] = useState<RegenTarget | null>(null);
  const [status, setStatus] = useState<'idle' | 'generating' | 'suggestion'>('idle');
  const [suggestion, setSuggestion] = useState<RegenDraft | null>(null);
  const [suggestionSource, setSuggestionSource] = useState<'ai' | 'bank'>('ai');
  const [error, setError] = useState<string | null>(null);
  const aiEnabled = isLlmEnabled();

  const reset = () => {
    setStatus('idle');
    setSuggestion(null);
    setError(null);
  };
  const open = (t: RegenTarget) => {
    reset();
    setTarget(t);
  };
  const close = () => setTarget(null);

  const dialog = target && (
    <RegenerateQuestionOverlay
      round={target.round}
      current={target.current}
      status={status}
      suggestion={suggestion}
      suggestionSource={suggestionSource}
      aiEnabled={aiEnabled}
      error={error}
      onClose={close}
      onDraw={async () => {
        setError(null);
        setSuggestion(
          await gameActions.drawBankQuestion([target.current.question, ...(suggestion ? [suggestion.question] : [])]),
        );
        setSuggestionSource('bank');
        setStatus('suggestion');
      }}
      onDiscardSuggestion={reset}
      onGenerate={async (options, current) => {
        setStatus('generating');
        setError(null);
        try {
          setSuggestion(await gameActions.suggestQuestion(current, options));
          setSuggestionSource('ai');
          setStatus('suggestion');
        } catch {
          setError('Não foi possível gerar agora. Tente de novo.');
          setStatus('idle');
        }
      }}
      onAccept={(next, source) => {
        if (target.id === 'next') void gameActions.saveNext({ ...next, source });
        else void gameActions.replaceReviewQuestion(target.id, next, source);
        close();
      }}
    />
  );

  return { open, dialog };
}

type AppView = 'preview' | 'tv' | 'full' | 'host';

function readAppView(): AppView {
  const params = new URLSearchParams(window.location.search);
  if (params.has('preview')) return 'preview';
  if (params.get('tv') === '1' || window.location.hash === '#tv') return 'tv';
  if (params.get('mode') === 'full') return 'full';
  return 'host';
}

function openTvWindow() {
  const url = new URL(window.location.href);
  url.search = '?tv=1';
  url.hash = '';
  window.open(url.toString(), 'pergunta-oculta-tv');
}

function TvReviewWaitingScreen({
  players,
  approvedCount,
  totalCount,
}: {
  players: Player[];
  approvedCount: number;
  totalCount: number;
}) {
  return (
    <div className="box-border flex h-full w-full flex-col items-center justify-center gap-12 overflow-hidden bg-dots p-14 font-body text-white">
      <h1 className="m-0 font-display text-[104px] font-normal leading-none text-outline-7">
        Pergunta Oculta
      </h1>
      <div className="flex w-[1120px] flex-col items-center gap-7 rounded-[44px] border-[6px] border-ink bg-panel px-16 py-14 shadow-sticker-2xl">
        <div className="flex h-28 w-28 items-center justify-center rounded-full border-[6px] border-ink bg-well text-brand-pink shadow-sticker-md">
          <SparkleIcon size={62} className="animate-pulse" />
        </div>
        <div className="font-display text-[68px] leading-none text-outline-5">
          Preparando as perguntas…
        </div>
        <p className="m-0 text-center text-[32px] font-extrabold text-muted">
          O apresentador está revisando as perguntas da partida
        </p>
        <div className="rounded-full border-[5px] border-ink bg-well px-8 py-3 text-[34px] font-black text-brand-yellow shadow-sticker-sm">
          {approvedCount} de {totalCount} prontas
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {players.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 rounded-full border-[5px] border-ink bg-panel py-2 pl-2 pr-6 shadow-sticker-sm"
          >
            <Avatar animal={p.animal} size={64} ring="color" ringWidth={4} />
            <span className="text-[30px] font-black">{p.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function GameApp({ view }: { view: Exclude<AppView, 'preview'> }) {
  const isTv = view === 'tv';
  const state = useGameState();
  const timer = useLiveTimer(state);
  useRegisterTvPresence(isTv);
  const tvConnected = useTvConnected();
  const aiEnabled = isLlmEnabled();
  const aiGenerating = useSyncExternalStore(subscribeAiGenerating, getAiGenerating);
  const regen = useRegenerateDialog();

  useEffect(() => {
    if (isTv || state?.phase !== 'playing') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key >= '1' && e.key <= '9') {
        if (state.step === 'choose') {
          void gameActions.revealWord(Number(e.key) - 1);
        }
        return;
      }

      if (e.key === ' ' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        void gameActions.togglePause();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTv, state?.phase, state?.step]);

  if (!state) {
    return <div className="h-screen w-screen bg-ink" />;
  }

  const sortedPlayers = [...state.players].sort(
    (a, b) => b.score - a.score || a.name.localeCompare(b.name, 'pt-BR'),
  );
  const nextPlayerId = getNextPlayerId(state.players, state.activePlayerId);
  const nextLabel = state.round >= state.rounds ? 'Ver pódio' : 'Próxima rodada';
  const playMode = view === 'full' ? 'single' : (state.playMode ?? 'dual');
  const reviewList = state.reviewQuestions ?? [];
  const reviewUsesAi = usesAiQuestions(state);
  const approvedReviewCount = reviewList.filter((q) => q.status === 'approved').length;

  const switchToSingle = () => {
    void gameActions.changePlayMode('single');
  };

  const switchToDual = () => {
    if (view === 'full') {
      const u = new URL(window.location.href);
      u.searchParams.delete('mode');
      window.history.replaceState({}, '', u.toString());
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    void gameActions.changePlayMode('dual');
  };

  const lobbyEl = (
    <LobbyScreen
      players={state.players}
      rounds={state.rounds}
      turnTime={state.turnTime}
      playMode={playMode}
      questionSource={state.questionSource ?? 'ai'}
      aiEnabled={aiEnabled}
      onAddPlayer={() => void gameActions.addPlayer()}
      onRemovePlayer={(id) => void gameActions.removePlayer(id)}
      onRenamePlayer={(id, name) => void gameActions.renamePlayer(id, name)}
      onCycleAnimal={(id) => void gameActions.cycleAnimal(id)}
      onChangeRounds={(r) => void gameActions.changeRounds(r)}
      onChangeTurnTime={(t) => void gameActions.changeTurnTime(t)}
      onChangePlayMode={(m) => (m === 'single' ? switchToSingle() : switchToDual())}
      onChangeQuestionSource={(s) => void gameActions.changeQuestionSource(s)}
      onStart={() => void gameActions.startFromLobby()}
    />
  );

  const podiumEl = (
    <PodiumScreen
      players={sortedPlayers}
      onPlayAgain={() => void gameActions.playAgain()}
      onBackToLobby={() => void gameActions.backToLobby()}
    />
  );

  const reviewEl = (
    <QuestionReviewScreen
      questions={reviewList}
      theme={state.reviewTheme ?? ''}
      aiEnabled={reviewUsesAi}
      aiGenerating={aiGenerating}
      onChangeTheme={(t) => void gameActions.changeReviewTheme(t)}
      onApprove={(id) => void gameActions.approveReviewQuestion(id)}
      onUnapprove={(id) => void gameActions.unapproveReviewQuestion(id)}
      onRegenerate={(id) => {
        const i = reviewList.findIndex((q) => q.id === id);
        if (i >= 0) regen.open({ id, round: i + 1, current: reviewList[i] });
      }}
      onRegeneratePending={() => void gameActions.regeneratePendingReviewQuestions()}
      onApproveAll={() => void gameActions.approveAllReviewQuestions()}
      onBack={() => void gameActions.backToLobby()}
      onStartGame={() => void gameActions.startApprovedMatch()}
    />
  );

  if (view === 'tv') {
    let screen;
    if (state.phase === 'lobby') {
      screen = <div className="pointer-events-none h-full w-full">{lobbyEl}</div>;
    } else if (state.phase === 'review') {
      screen = (
        <TvReviewWaitingScreen
          players={state.players}
          approvedCount={approvedReviewCount}
          totalCount={reviewList.length || state.rounds}
        />
      );
    } else if (state.phase === 'podium') {
      screen = podiumEl;
    } else {
      screen = (
        <div className="relative h-full w-full">
          <StageScreen
            mode="tv"
            round={state.round}
            totalRounds={state.rounds}
            players={state.players}
            activePlayerId={state.activePlayerId}
            question={state.question}
            revealed={state.revealed}
            latestRevealed={state.latestRevealed}
            step={state.step}
            timer={timer}
            turnSeconds={state.turnTime}
          />
          {state.phase === 'round-end' && state.roundResult && (
            <RoundEndOverlay
              question={state.question}
              result={state.roundResult}
              round={state.round}
              totalRounds={state.rounds}
            />
          )}
        </div>
      );
    }

    return (
      <div className="h-screen w-screen overflow-hidden bg-ink">
        <ScreenFrame width={1920} height={1080}>
          {screen}
        </ScreenFrame>
      </div>
    );
  }

  if (state.phase === 'review') {
    return (
      <div className="h-screen w-screen overflow-hidden bg-ink">
        <ScreenFrame width={1440} height={900}>
          <div className="relative h-full w-full">
            {reviewEl}
            {regen.dialog}
          </div>
        </ScreenFrame>
      </div>
    );
  }

  if (playMode === 'single') {
    let screen;
    if (state.phase === 'lobby') {
      screen = lobbyEl;
    } else if (state.phase === 'podium') {
      screen = podiumEl;
    } else {
      screen = (
        <div className="relative h-full w-full">
          <StageScreen
            mode="full"
            round={state.round}
            totalRounds={state.rounds}
            players={state.players}
            activePlayerId={state.activePlayerId}
            question={state.question}
            revealed={state.revealed}
            latestRevealed={state.latestRevealed}
            step={state.step}
            timer={timer}
            turnSeconds={state.turnTime}
            onRevealWord={(i) => void gameActions.revealWord(i)}
            onCorrect={() => void gameActions.markCorrect()}
            onWrong={() => void gameActions.markWrong()}
            onTogglePause={() => void gameActions.togglePause()}
            onRevealAll={() => void gameActions.revealAll()}
            onEndGame={() => void gameActions.endGame()}
            onSwitchToHost={switchToDual}
          />
          {state.phase === 'round-end' && state.roundResult && (
            <RoundEndOverlay
              question={state.question}
              result={state.roundResult}
              round={state.round}
              totalRounds={state.rounds}
              onNext={() => void gameActions.nextRound()}
              nextLabel={nextLabel}
            />
          )}
        </div>
      );
    }

    return (
      <div className="h-screen w-screen overflow-hidden bg-ink">
        <ScreenFrame width={1920} height={1080}>
          {screen}
        </ScreenFrame>
      </div>
    );
  }

  // Default Host mode ('/')
  if (state.phase === 'lobby') {
    return (
      <div className="h-screen w-screen overflow-hidden bg-ink">
        <ScreenFrame width={1920} height={1080}>
          {lobbyEl}
        </ScreenFrame>
      </div>
    );
  }

  if (state.phase === 'podium') {
    return (
      <div className="h-screen w-screen overflow-hidden bg-ink">
        <ScreenFrame width={1920} height={1080}>
          {podiumEl}
        </ScreenFrame>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-ink">
      <ScreenFrame width={1440} height={900}>
        <div className="relative h-full w-full">
          <HostPanelScreen
            round={state.round}
            totalRounds={state.rounds}
            players={state.players}
            activePlayerId={state.activePlayerId}
            nextPlayerId={nextPlayerId}
            question={state.question}
            revealed={state.revealed}
            latestRevealed={state.latestRevealed}
            step={state.step}
            timer={timer}
            tvConnected={tvConnected}
            aiEnabled={aiEnabled}
            aiGenerating={aiGenerating}
            nextQuestion={state.nextQuestion}
            roundResult={state.phase === 'round-end' ? state.roundResult : null}
            onNextRound={() => void gameActions.nextRound()}
            onRevealWord={(i) => void gameActions.revealWord(i)}
            onRevealAll={() => void gameActions.revealAll()}
            onEndGame={() => void gameActions.endGame()}
            onCorrect={() => void gameActions.markCorrect()}
            onWrong={() => void gameActions.markWrong()}
            onTogglePause={() => void gameActions.togglePause()}
            onOpenTv={openTvWindow}
            onSwitchToSingleScreen={switchToSingle}
            onRegenerateNext={
              aiEnabled
                ? () => regen.open({ id: 'next', round: state.round + 1, current: state.nextQuestion })
                : gameActions.regenerateNext
            }
            onGenerateDraft={gameActions.generateDraft}
            onSaveNext={(draft) => void gameActions.saveNext(draft)}
          />
          {regen.dialog}
        </div>
      </ScreenFrame>
    </div>
  );
}

function App() {
  const [view, setView] = useState<AppView>(readAppView);

  useEffect(() => {
    const sync = () => setView(readAppView());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  if (view === 'preview') {
    return <Preview />;
  }

  return <GameApp view={view} />;
}

export default App;
