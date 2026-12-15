import type { ReactNode, SVGProps } from 'react';

type IconProps = { size?: number } & Omit<SVGProps<SVGSVGElement>, 'width' | 'height' | 'strokeWidth'>;

/** Todos os ícones: grade 24, traço 3, pontas redondas (ver ICONS.md). */
function Stroke({ size = 24, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const CheckIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M4.5 12.5 L9.5 17.5 L19.5 6.5" />
  </Stroke>
);

export const CloseIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M6 6 L18 18 M18 6 L6 18" />
  </Stroke>
);

export const PauseIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M8 5 V19 M16 5 V19" />
  </Stroke>
);

export const PlayIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M8 4.5 L20 12 L8 19.5 Z" fill="currentColor" />
  </Stroke>
);

export const EyeIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M2.5 12 C5.5 7 8.5 5 12 5 C15.5 5 18.5 7 21.5 12 C18.5 17 15.5 19 12 19 C8.5 19 5.5 17 2.5 12 Z" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </Stroke>
);

export const EyeOffIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M1.21,11.23c0.79,-1.28 1.6,-2.39 2.43,-3.34l2.03,2.03c-0.46,0.6 -0.94,1.29 -1.43,2.08c2.58,4.16 4.67,5.5 7.75,5.5c0.41,0 0.8,-0.02 1.18,-0.07l2.36,2.36c-1.15,0.48 -2.33,0.72 -3.54,0.72c-3.92,0 -7.56,-2.49 -10.79,-7.73c-0.29,-0.48 -0.29,-1.07 0,-1.54zM8.46,4.22c1.15,-0.48 2.33,-0.72 3.54,-0.72c3.92,0 7.56,2.49 10.79,7.73c0.29,0.48 0.29,1.07 0,1.54c-0.79,1.28 -1.6,2.39 -2.43,3.34l-2.03,-2.03c0.46,-0.6 0.94,-1.29 1.43,-2.08c-2.58,-4.16 -4.67,-5.5 -7.75,-5.5c-0.41,0 -0.8,0.02 -1.18,0.07zM2.94,2.94c0.59,-0.59 1.54,-0.59 2.12,0l16,16c0.59,0.59 0.59,1.54 0,2.12c-0.59,0.59 -1.54,0.59 -2.12,0l-16,-16c-0.59,-0.59 -0.59,-1.54 0,-2.12z" fill="currentColor" stroke="none" />
  </Stroke>
);

export const ArrowRightIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M4 12 H20 M14 6 L20 12 L14 18" />
  </Stroke>
);

export const ArrowLeftIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M20 12 H4 M10 6 L4 12 L10 18" />
  </Stroke>
);

export const PlusIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M12 4.5 V19.5 M4.5 12 H19.5" />
  </Stroke>
);

export const RefreshIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M19.5 13 A7.5 7.5 0 1 1 17.3 7.7 M13.3 7.7 H17.3 V3.7" fill="none" />
  </Stroke>
);

export const PencilIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M4 20 L5 15 L15 5 Q16 4 17 5 L19 7 Q20 8 19 9 L9 19 Z" />
    <path d="M13 7 L17 11" fill="none" />
  </Stroke>
);

export const ExternalIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M13.5 3.5 H20.5 V10.5 M20.5 3.5 L11.5 12.5 M18 14.5 V20 H4 V6 H9.5" fill="none" />
  </Stroke>
);

export const SparkleIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M12 4 Q13 11 20 12 Q13 13 12 20 Q11 13 4 12 Q11 11 12 4 Z" fill="currentColor" />
  </Stroke>
);

export const InfinityIcon = ({ size = 60, ...rest }: IconProps) => (
  <svg viewBox="0 0 48 24" width={size} height={size / 2} fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" aria-hidden="true" {...rest}>
    <path d="M24 12 C19 4 6 4 6 12 C6 20 19 20 24 12 C29 4 42 4 42 12 C42 20 29 20 24 12 Z" />
  </svg>
);

export const CrownIcon = ({ size = 104, ...rest }: IconProps) => (
  <svg viewBox="0 0 64 44" width={size} height={(size * 44) / 64} aria-hidden="true" {...rest}>
    <path d="M8 40 L4 10 L20 22 L32 4 L44 22 L60 10 L56 40 Z" fill="var(--color-brand-yellow)" stroke="var(--color-ink)" strokeWidth={4} strokeLinejoin="round" />
    <circle cx="32" cy="28" r="4" fill="var(--color-brand-pink)" />
  </svg>
);

export const BookIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M19.5 3.5 V20.5 H7 A2.5 2.5 0 0 1 4.5 18 V6 A2.5 2.5 0 0 1 7 3.5 Z" />
    <path d="M4.5 18 A2.5 2.5 0 0 1 7 15.5 H19.5 M9 8.5 H15" fill="none" />
  </Stroke>
);

export const CheckAllIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M2.5 12.5 L6.5 16.5 L14 7.5 M12.8 15.8 L13.5 16.5 L21 7.5" fill="none" />
  </Stroke>
);

export const FlagIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M5.5 4 H18.5 L16 8 L18.5 12 H5.5 Z" />
    <path d="M5.5 20.5 V4" fill="none" />
  </Stroke>
);

export const FullscreenIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M4 9 V4 H9 M15 4 H20 V9 M20 15 V20 H15 M9 20 H4 V15" />
  </Stroke>
);

export const FullscreenExitIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M9 4 V9 H4 M15 4 V9 H20 M20 15 H15 V20 M4 15 H9 V20" />
  </Stroke>
);

export const SlidersIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M3.5 7 H20.5 M3.5 17 H20.5" />
    <circle cx="15" cy="7" r="2" fill="currentColor" />
    <circle cx="9" cy="17" r="2" fill="currentColor" />
  </Stroke>
);

export const SpinnerIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M12 3.5 A8.5 8.5 0 1 1 3.5 12" />
  </Stroke>
);
