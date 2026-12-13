import type { Question, RoundResult } from '../types';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { ArrowRightIcon } from '../components/icons';

export interface RoundEndOverlayProps {
  question: Question;
  result: RoundResult;
  round: number;
  totalRounds: number;
  /** Na TV (modo 'tv') o botão fica no painel do apresentador: omita onNext. */
  onNext?: () => void;
  nextLabel?: string;
}

/**
 * Fim de rodada: overlay que cobre o Palco (posicione dentro de um container relative 1920×1080).
 * Mostra quem acertou (ou "Ninguém acertou"), a pergunta inteira e a resposta oficial.
 */
export function RoundEndOverlay({ question, result, round, totalRounds, onNext, nextLabel = 'Próxima rodada' }: RoundEndOverlayProps) {
  return (
    <div className="absolute inset-0 flex animate-overlay-in items-center justify-center bg-dim/90 p-14 font-body text-white">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Fim da rodada"
        className="flex w-[1240px] animate-modal-in flex-col items-center gap-9 rounded-[48px] border-[6px] border-ink bg-panel px-16 py-[52px] shadow-sticker-3xl"
      >
        {result.type === 'winner' ? (
          <div className="flex w-full items-center justify-between gap-8">
            <div className="flex items-center gap-7">
              <Avatar animal={result.player.animal} size={140} ring="color" ringWidth={6} shadow={6} />
              <div className="font-display text-[88px] leading-none text-outline-5">{result.player.name} acertou!</div>
            </div>
            <div className="flex items-center gap-3 leading-none text-brand-pink text-outline-5">
              <span className="font-display text-[96px]">+{result.points}</span>
              <span className="text-[44px] font-black">pts</span>
            </div>
          </div>
        ) : (
          <div className="flex w-full items-center justify-between gap-8">
            <div className="flex flex-col gap-2.5">
              <div className="font-display text-[88px] leading-none text-outline-5">Ninguém acertou</div>
              <div className="text-[32px] font-extrabold text-muted">Todas as palavras foram reveladas</div>
            </div>
            <div className="flex items-center gap-3 leading-none text-muted text-outline-5">
              <span className="font-display text-[96px]">0</span>
              <span className="text-[44px] font-black">pts</span>
            </div>
          </div>
        )}

        <div className="flex w-full flex-col gap-3.5">
          <div className="text-[28px] font-black tracking-[2px] text-muted">A PERGUNTA ERA</div>
          <div className="font-display text-[52px] leading-[1.15]">{question.question}</div>
        </div>

        <div className="flex w-full flex-col items-center gap-2 rounded-[34px] border-[6px] border-ink bg-brand-yellow px-10 pb-8 pt-[26px] text-well shadow-sticker-xl">
          <div className="text-[28px] font-black tracking-[2px]">RESPOSTA</div>
          <div className="text-center font-display text-[124px] leading-none">{question.answer}</div>
        </div>

        <div className="flex w-full items-center justify-between gap-6">
          <div className="text-[32px] font-black text-muted">
            Rodada <span className="text-white">{round}</span> de {totalRounds}
          </div>
          {onNext && (
            <Button variant="success" size="xl" className="h-28 px-14 text-[52px]" onClick={onNext}>
              {nextLabel}
              <ArrowRightIcon size={46} strokeWidth={3.5} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
