import { useEffect, useState } from 'react';
import { FullscreenExitIcon, FullscreenIcon } from './icons';

/** Alterna a tela cheia do navegador (usado na TV). */
export function FullscreenButton() {
  const [isFull, setIsFull] = useState(() => !!document.fullscreenElement);
  useEffect(() => {
    const onChange = () => setIsFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  const label = isFull ? 'Sair da tela cheia' : 'Tela cheia';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex size-[76px] shrink-0 cursor-pointer items-center justify-center rounded-[22px] border-[5px] border-ink bg-panel text-white shadow-sticker-sm transition-transform active:translate-x-1 active:translate-y-1 active:shadow-none"
      onClick={() => void (isFull ? document.exitFullscreen() : document.documentElement.requestFullscreen())}
    >
      {isFull ? <FullscreenExitIcon size={40} /> : <FullscreenIcon size={40} />}
    </button>
  );
}
