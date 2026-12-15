import type { ReactNode, SVGProps } from 'react';

type IconProps = { size?: number } & Omit<SVGProps<SVGSVGElement>, 'width' | 'height'>;

function Stroke({ size = 24, strokeWidth = 3, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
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
  <Stroke strokeWidth={3.5} {...p}>
    <path d="M4 12.5 L9.5 18 L20 6" />
  </Stroke>
);

export const CloseIcon = (p: IconProps) => (
  <Stroke strokeWidth={3.5} {...p}>
    <path d="M6 6 L18 18 M18 6 L6 18" />
  </Stroke>
);

export const PauseIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M8 5 V19 M16 5 V19" />
  </Stroke>
);

export const PlayIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" {...rest}>
    <path d="M7 4.5 L19 12 L7 19.5 Z" fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

export const EyeIcon = (p: IconProps) => (
  <Stroke strokeWidth={2.5} {...p}>
    <path d="M2 12 C5 6 9 4 12 4 C15 4 19 6 22 12 C19 18 15 20 12 20 C9 20 5 18 2 12 Z" />
    <circle cx="12" cy="12" r="3.5" />
  </Stroke>
);

export const EyeOffIcon = (p: IconProps) => (
  <Stroke strokeWidth={2.5} {...p}>
    <path d="M3 3 L21 21 M10.6 6.1 C11.1 6 11.5 6 12 6 C16 6 19 9 21 12 C20.4 13 19.6 14 18.6 14.9 M6.2 7.4 C4.8 8.5 3.8 10 3 12 C5 15 8 18 12 18 C13.6 18 15 17.5 16.2 16.8" />
  </Stroke>
);

export const ArrowRightIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M5 12 H19 M13 6 L19 12 L13 18" />
  </Stroke>
);

export const ArrowLeftIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M19 12 H5 M11 6 L5 12 L11 18" />
  </Stroke>
);

export const PlusIcon = (p: IconProps) => (
  <Stroke strokeWidth={3.5} {...p}>
    <path d="M12 5 V19 M5 12 H19" />
  </Stroke>
);

export const RefreshIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M20 12 A8 8 0 1 1 17.7 6.3 M20 4 V9 H15" />
  </Stroke>
);

export const PencilIcon = (p: IconProps) => (
  <Stroke strokeWidth={2.5} {...p}>
    <path d="M4 20 L4.5 16 L16 4.5 L19.5 8 L8 19.5 Z M13.5 7 L17 10.5" />
  </Stroke>
);

export const ExternalIcon = (p: IconProps) => (
  <Stroke strokeWidth={2.5} {...p}>
    <path d="M14 4 H20 V10 M20 4 L11 13 M18 14 V20 H4 V6 H10" />
  </Stroke>
);

export const SparkleIcon = ({ size = 24, ...rest }: IconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" {...rest}>
    <path d="M12 3 L13.8 9.2 L20 11 L13.8 12.8 L12 19 L10.2 12.8 L4 11 L10.2 9.2 Z" fill="currentColor" />
  </svg>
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
  <Stroke strokeWidth={2.5} {...p}>
    <path d="M4 5 C4 4 5 3.5 6 3.5 H20 V18 H6 C5 18 4 18.5 4 19.5 Z M4 19.5 C4 20.5 5 21 6 21 H20 M8 8 H16 M8 11.5 H14" />
  </Stroke>
);

export const CheckAllIcon = (p: IconProps) => (
  <Stroke strokeWidth={3.5} {...p}>
    <path d="M2 12.5 L6.5 17 L15 7 M9 16 L10 17 L22 5" />
  </Stroke>
);

export const FlagIcon = (p: IconProps) => (
  <Stroke {...p}>
    <path d="M5 21 V4 M5 4 H17 L15 8 L17 12 H5" />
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
