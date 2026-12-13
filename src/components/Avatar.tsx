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

const F = '#1A0B3D'; // cor dos traços (olhos, nariz)

/** Rosto do bichinho em SVG (viewBox 64×64). */
export function AnimalFace({ animal, size = 44 }: { animal: Animal; size?: number }) {
  const c = ANIMAL_COLOR[animal];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      {animal === 'fox' && (
        <>
          <path d="M8 8 L26 20 L14 34 Z" fill={c} />
          <path d="M56 8 L38 20 L50 34 Z" fill={c} />
          <path d="M8 26 Q32 6 56 26 Q56 50 32 58 Q8 50 8 26 Z" fill={c} />
          <path d="M20 42 Q32 36 44 42 Q40 56 32 58 Q24 56 20 42 Z" fill="#FFFFFF" />
          <circle cx="23" cy="32" r="3.5" fill={F} />
          <circle cx="41" cy="32" r="3.5" fill={F} />
          <circle cx="32" cy="46" r="3" fill={F} />
        </>
      )}
      {animal === 'bear' && (
        <>
          <circle cx="14" cy="16" r="9" fill={c} />
          <circle cx="50" cy="16" r="9" fill={c} />
          <circle cx="32" cy="36" r="23" fill={c} />
          <ellipse cx="32" cy="44" rx="10" ry="8" fill="#FFFFFF" />
          <circle cx="24" cy="32" r="3.5" fill={F} />
          <circle cx="40" cy="32" r="3.5" fill={F} />
          <ellipse cx="32" cy="41" rx="3.5" ry="2.5" fill={F} />
        </>
      )}
      {animal === 'cat' && (
        <>
          <path d="M10 30 L12 6 L28 18 Z" fill={c} />
          <path d="M54 30 L52 6 L36 18 Z" fill={c} />
          <circle cx="32" cy="36" r="23" fill={c} />
          <circle cx="24" cy="33" r="3.5" fill={F} />
          <circle cx="40" cy="33" r="3.5" fill={F} />
          <path d="M29 41 L35 41 L32 45 Z" fill={F} />
          <path d="M14 42 L24 44 M14 48 L24 46 M50 42 L40 44 M50 48 L40 46" stroke={F} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {animal === 'frog' && (
        <>
          <circle cx="18" cy="20" r="11" fill={c} />
          <circle cx="46" cy="20" r="11" fill={c} />
          <ellipse cx="32" cy="40" rx="27" ry="19" fill={c} />
          <circle cx="18" cy="20" r="6" fill="#FFFFFF" />
          <circle cx="46" cy="20" r="6" fill="#FFFFFF" />
          <circle cx="18" cy="21" r="3" fill={F} />
          <circle cx="46" cy="21" r="3" fill={F} />
          <path d="M20 44 Q32 52 44 44" stroke={F} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
      {animal === 'rabbit' && (
        <>
          <ellipse cx="22" cy="15" rx="6" ry="14" fill={c} />
          <ellipse cx="42" cy="15" rx="6" ry="14" fill={c} />
          <ellipse cx="22" cy="16" rx="2.5" ry="9" fill="#FFFFFF" opacity="0.7" />
          <ellipse cx="42" cy="16" rx="2.5" ry="9" fill="#FFFFFF" opacity="0.7" />
          <circle cx="32" cy="40" r="20" fill={c} />
          <circle cx="25" cy="38" r="3" fill={F} />
          <circle cx="39" cy="38" r="3" fill={F} />
          <ellipse cx="32" cy="45" rx="3" ry="2.2" fill={F} />
          <rect x="29.5" y="48" width="5" height="4" rx="1" fill="#FFFFFF" />
        </>
      )}
      {animal === 'mouse' && (
        <>
          <circle cx="13" cy="20" r="11" fill={c} />
          <circle cx="51" cy="20" r="11" fill={c} />
          <circle cx="13" cy="20" r="6" fill="#FFFFFF" opacity="0.55" />
          <circle cx="51" cy="20" r="6" fill="#FFFFFF" opacity="0.55" />
          <ellipse cx="32" cy="38" rx="21" ry="20" fill={c} />
          <circle cx="25" cy="36" r="3.2" fill={F} />
          <circle cx="39" cy="36" r="3.2" fill={F} />
          <circle cx="32" cy="46" r="3" fill={F} />
          <path d="M16 44 L25 46 M16 50 L25 48 M48 44 L39 46 M48 50 L39 48" stroke={F} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {animal === 'turtle' && (
        <>
          <circle cx="32" cy="36" r="23" fill={c} />
          <circle cx="22" cy="22" r="4" fill="#1E9E92" />
          <circle cx="42" cy="22" r="4" fill="#1E9E92" />
          <circle cx="32" cy="17" r="3" fill="#1E9E92" />
          <circle cx="24" cy="36" r="3.5" fill={F} />
          <circle cx="40" cy="36" r="3.5" fill={F} />
          <path d="M24 46 Q32 52 40 46" stroke={F} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
      {animal === 'lion' && (
        <>
          <circle cx="32" cy="34" r="28" fill="#C97A0A" />
          <circle cx="32" cy="36" r="19" fill={c} />
          <ellipse cx="32" cy="44" rx="9" ry="6" fill="#FFFFFF" />
          <circle cx="25" cy="33" r="3" fill={F} />
          <circle cx="39" cy="33" r="3" fill={F} />
          <path d="M29 40 L35 40 L32 43 Z" fill={F} />
        </>
      )}
    </svg>
  );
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
