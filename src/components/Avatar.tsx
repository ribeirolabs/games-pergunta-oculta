import type { Animal } from '../types';
import { cn } from '../lib/cn';

/** Cor de cada bichinho — é também a cor do jogador. */
export const ANIMAL_COLOR: Record<Animal, string> = {
  fox: '#FF8A3D',
  bear: '#3FD0FF',
  cat: '#FF4FA3',
  frog: '#2BD67B',
  rabbit: '#B79CFF',
  mouse: '#C7C2D6',
  turtle: '#2EC4B6',
  lion: '#F7B32B',
};

export const ANIMAL_LABEL: Record<Animal, string> = {
  fox: 'Raposa',
  bear: 'Urso',
  cat: 'Gato',
  frog: 'Sapo',
  rabbit: 'Coelho',
  mouse: 'Ratinho',
  turtle: 'Tartaruga',
  lion: 'Leão',
};

const STICKER = import.meta.glob<string>('../assets/stickers/*.svg', { eager: true, query: '?url', import: 'default' });

/** Cabeça do bichinho (sticker em src/assets/stickers). */
export function AnimalFace({ animal, size = 44 }: { animal: Animal; size?: number }) {
  return <img src={STICKER[`../assets/stickers/${animal}.svg`]} width={size} height={size} alt="" aria-hidden="true" draggable={false} className="object-contain" />;
}

export interface AvatarProps {
  animal: Animal;
  /** Diâmetro externo em px (borda incluída). */
  size?: number;
  /** 'ink' = borda escura; 'color' = borda na cor do bichinho; 'gold' = campeão. */
  ring?: 'ink' | 'color' | 'gold';
  ringWidth?: number;
  /** Sombra dura em px (0 = sem sombra). */
  shadow?: number;
  className?: string;
}

export function Avatar({ animal, size = 54, ring = 'ink', ringWidth = 3, shadow = 0, className }: AvatarProps) {
  const ringColor = ring === 'color' ? ANIMAL_COLOR[animal] : ring === 'gold' ? 'var(--color-brand-yellow)' : 'var(--color-ink)';
  return (
    <div
      className={cn('flex shrink-0 items-center justify-center rounded-full bg-well', className)}
      style={{
        width: size,
        height: size,
        border: `${ringWidth}px solid ${ringColor}`,
        boxShadow: shadow ? `${shadow}px ${shadow}px 0 var(--color-ink)` : undefined,
        boxSizing: 'border-box',
      }}
    >
      <AnimalFace animal={animal} size={Math.round((size - ringWidth * 2) * (ringWidth === 0 ? 1 : 0.76))} />
    </div>
  );
}
