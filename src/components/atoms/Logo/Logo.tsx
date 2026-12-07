import { clsx } from 'clsx';

export interface LogoProps {
  /** `wordmark` = side-menu `#logo` ("t" + orange chevron + "click"); `mark` = collapsed `#logo-mark` (chevron only). */
  variant?: 'wordmark' | 'mark';
  className?: string;
}

/** Ticlick logo as drawn in the prototype shell (SVG redrawn from the wordmark; the real asset is not exported). White text, meant for the dark side-menu background. */
export function Logo({ variant = 'wordmark', className }: LogoProps) {
  if (variant === 'mark') {
    return (
      <span id="logo-mark" aria-hidden="true" className={className}>
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
          <path d="M11 8l9 9-9 9" className="stroke-secondary-1000" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  return (
    <svg id="logo" width="124" height="34" viewBox="0 0 124 34" fill="none" aria-label="Ticlick" className={clsx(className)}>
      <text x="0" y="26" fontFamily="Poppins" fontWeight="500" fontSize="30" className="fill-white" letterSpacing="-1">t</text>
      <path d="M18 8l9 9-9 9" className="stroke-secondary-1000" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="34" y="26" fontFamily="Poppins" fontWeight="500" fontSize="30" className="fill-white" letterSpacing="-1">click</text>
    </svg>
  );
}
