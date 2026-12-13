import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export type ButtonVariant = 'success' | 'danger' | 'secondary' | 'well' | 'hot' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl' | 'hero';

const VARIANT: Record<ButtonVariant, string> = {
  success: 'bg-brand-green text-brand-green-ink font-display',
  danger: 'bg-brand-red text-well font-display',
  secondary: 'bg-panel text-white font-body font-black',
  well: 'bg-well text-white font-body font-black',
  hot: 'bg-brand-pink text-well font-display',
  ghost: 'bg-stage text-white font-display',
};

const SIZE: Record<ButtonSize, string> = {
  sm: 'h-11 px-4 gap-2 rounded-[14px] border-4 text-[17px]',
  md: 'h-14 px-5 gap-2 rounded-2xl border-4 text-[20px]',
  lg: 'h-[84px] px-[30px] gap-3 rounded-3xl border-[5px] text-[28px]',
  xl: 'h-[104px] px-10 gap-3.5 rounded-[30px] border-[6px] text-[42px]',
  hero: 'h-32 px-12 gap-[18px] rounded-[34px] border-[6px] text-[60px]',
};

const DEFAULT_SHADOW: Record<ButtonSize, string> = {
  sm: '',
  md: 'shadow-sticker-xs',
  lg: 'shadow-sticker-sm',
  xl: 'shadow-sticker-lg',
  hero: 'shadow-sticker-xl',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** false remove a sombra dura padrão do tamanho. */
  shadow?: boolean;
}

/**
 * Botão "sticker": borda ink grossa + sombra dura.
 * Ao pressionar, afunda na direção da sombra.
 */
export function Button({ variant = 'secondary', size = 'lg', shadow = true, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center whitespace-nowrap border-ink leading-none',
        'transition-transform enabled:active:translate-x-1 enabled:active:translate-y-1 enabled:active:shadow-none',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-brand-cyan',
        VARIANT[variant],
        SIZE[size],
        shadow && DEFAULT_SHADOW[size],
        className,
      )}
      {...rest}
    />
  );
}
