import { useState } from 'react';
import type { Player, Question, StageMode, TimerValue, TurnStep } from '../types';
import { roundPoints } from '../lib/game';
import { Button } from '../components/Button';
import { FullscreenButton } from '../components/FullscreenButton';
import { ConfirmEndGameDialog } from '../components/ConfirmEndGameDialog';
import { CheckIcon, CloseIcon, EyeIcon, FlagIcon, PauseIcon, PlayIcon } from '../components/icons';
import { PointsLabel, RevealedCount, StageHeader, TurnPanel, WordBoard } from '../components/stage';

export interface StageScreenProps {
  /** 'tv' = só exibe (o Painel do apresentador controla); 'full' = mostra os botões de ação. */
  mode: StageMode;
  round: number;
  totalRounds: number;
  players: Player[];
  activePlayerId: string;
  question: Question;
  revealed: number[];
  latestRevealed?: number | null;
  step: TurnStep;
  timer: TimerValue;
  /** Tempo por turno configurado no Lobby; null = sem limite. */
  turnSeconds: number | null;

  // Ações (usadas no modo 'full')
  onRevealWord?: (index: number) => void;
  onCorrect?: () => void;
  onWrong?: () => void;
  onTogglePause?: () => void;
  onRevealAll?: () => void;
  onEndGame?: () => void;
  /** Opcional: volta para o Painel do apresentador (2 telas). */
  onSwitchToHost?: () => void;
}

/** Palco — tela principal do jogo (1920×1080). */
export function StageScreen(props: StageScreenProps) {
  const { mode, question, revealed, players, activePlayerId } = props;
  const active = players.find((p) => p.id === activePlayerId) ?? players[0];
  const full = mode === 'full';
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  // Só dá para revelar no passo "escolha"; depois o jogador precisa palpitar.
  const canReveal = full && props.step === 'choose' && props.onRevealWord;

  return (
    <div className="relative box-border flex h-full w-full flex-col gap-9 overflow-hidden bg-dots px-14 py-11 font-body text-white">
      <StageHeader
        round={props.round}
        totalRounds={props.totalRounds}
        players={players}
        activePlayerId={activePlayerId}
        action={
          full && props.onSwitchToHost ? (
            <Button variant="well" size="md" className="h-14 px-5 text-[22px]" onClick={props.onSwitchToHost}>
              Painel
            </Button>
          ) : undefined
        }
        trailing={mode === 'tv' ? <FullscreenButton /> : undefined}
      />

      <div className="flex min-h-0 flex-1 gap-10">
        <TurnPanel player={active} step={props.step} timer={props.timer} turnSeconds={props.turnSeconds} />

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <WordBoard
            words={question.words}
            revealed={revealed}
            latest={props.latestRevealed}
            onReveal={canReveal ? props.onRevealWord : undefined}
          />
          <div className="flex h-[100px] shrink-0 items-center justify-between gap-8 px-2">
            <RevealedCount revealed={revealed.length} total={question.words.length} />
            <PointsLabel points={roundPoints(question.words.length, revealed.length)} />
          </div>
        </div>
      </div>

      {full && (
        <div className="flex h-[112px] items-center justify-between gap-6">
          <div className="flex gap-4">
            <Button
              variant="secondary"
              size="lg"
              aria-label={props.timer.paused ? 'Retomar timer' : 'Pausar timer'}
              style={{ width: 84, paddingLeft: 0, paddingRight: 0 }}
              onClick={props.onTogglePause}
            >
              {props.timer.paused ? <PlayIcon size={28} /> : <PauseIcon size={28} />}
            </Button>
            <Button variant="secondary" size="lg" onClick={props.onRevealAll}>
              <EyeIcon size={30} />
              Revelar tudo
            </Button>
            <Button variant="secondary" size="lg" className="px-7" onClick={() => setConfirmingEnd(true)}>
              <FlagIcon size={28} className="text-brand-red" />
              Encerrar partida
            </Button>
          </div>
          <div className="flex gap-7">
            <Button variant="danger" size="xl" onClick={props.onWrong}>
              <CloseIcon size={38} />
              Errou / Passar vez
            </Button>
            <Button variant="success" size="xl" className="px-[52px] text-[50px]" onClick={props.onCorrect}>
              <CheckIcon size={44} />
              Acertou!
            </Button>
          </div>
        </div>
      )}
      {confirmingEnd && props.onEndGame && (
        <ConfirmEndGameDialog
          onClose={() => setConfirmingEnd(false)}
          onConfirm={() => {
            setConfirmingEnd(false);
            props.onEndGame?.();
          }}
        />
      )}
    </div>
  );
}
