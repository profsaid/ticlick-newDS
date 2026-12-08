import { clsx } from 'clsx';
import wordmark from '@/assets/logo/ticlick-wordmark-light.png';
import mark from '@/assets/logo/ticlick-mark-light.png';

export interface LogoProps {
  /** `wordmark` = side-menu `#logo` ("t›click"); `mark` = collapsed side menu `#logo-mark` ("t›"). */
  variant?: 'wordmark' | 'mark';
  /** Height in px. Defaults: wordmark 32, mark 29 (the prototype's 124 × 34 / 34 × 34 boxes). */
  height?: number;
  className?: string;
}

/**
 * Ticlick logo — the official files Saeed supplied (7 Dec 2026), light version for the dark side menu.
 * Replaces the prototype's redrawn SVG wordmark. Source files: `src/assets/logo/*@source.png`.
 */
export function Logo({ variant = 'wordmark', height, className }: LogoProps) {
  if (variant === 'mark') {
    const h = height ?? 29;
    return (
      <span id="logo-mark" className={clsx('items-center justify-center', className)}>
        <img src={mark} alt="Ticlick" height={h} width={Math.round((h * 102) / 86)} draggable={false} />
      </span>
    );
  }
  const h = height ?? 32;
  return (
    <img
      id="logo"
      src={wordmark}
      alt="Ticlick"
      height={h}
      width={Math.round((h * 374) / 96)}
      draggable={false}
      className={clsx('block', className)}
    />
  );
}
