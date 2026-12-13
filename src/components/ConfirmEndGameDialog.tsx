import { useEffect } from 'react';
import { Button } from './Button';
import { FlagIcon } from './icons';

/** Confirmação antes de "Encerrar partida". Renderize dentro de um container `relative`. */
export function ConfirmEndGameDialog({ onConfirm, onClose }: { onConfirm: () => void; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-ink/70">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="end-game-title"
        className="flex w-[620px] flex-col gap-5 rounded-[32px] border-[5px] border-ink bg-panel px-[34px] py-[30px] font-body text-white shadow-sticker-2xl"
      >
        <h2 id="end-game-title" className="m-0 flex items-center gap-3 font-display text-[40px] font-normal leading-none">
          <FlagIcon size={34} className="text-brand-red" />
          Encerrar partida?
        </h2>
        <p className="m-0 text-[22px] font-extrabold text-muted">O placar e o progresso desta partida serão perdidos.</p>
        <div className="flex justify-end gap-3">
          <Button variant="well" size="md" shadow={false} autoFocus onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="danger" size="md" className="text-[24px]" onClick={onConfirm}>
            Encerrar
          </Button>
        </div>
      </div>
    </div>
  );
}
