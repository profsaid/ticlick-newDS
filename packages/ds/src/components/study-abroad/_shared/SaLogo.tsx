import tum from './assets/tum.webp';
import { hashN, initials, type School } from './saData';

const LOGO_IMG: Record<string, string> = { tum };
/** Monogram tints `[background, text]` as tokens (app `LOGO_TINTS`). */
const TINTS: [string, string][] = [
  ['var(--c-primary-100)', 'var(--c-primary-1000)'],
  ['var(--c-blue-100)', 'var(--c-blue-700)'],
  ['var(--c-green-100)', 'var(--c-green-800)'],
  ['var(--c-secondary-100)', 'var(--c-secondary-1100)'],
  ['var(--c-pink-100)', 'var(--c-pink-700)'],
  ['var(--c-teal-100)', 'var(--c-teal-700)'],
];

export interface SaLogoProps {
  /** School whose logo is drawn (its image when it has one, else a monogram). */
  school: Pick<School, 'id' | 'name' | 'short' | 'logo'>;
  /** Width and height in px. */
  size?: number;
  className?: string;
}

/** School logo (app `Logo`): the logo image when the school has one, otherwise a tinted monogram of its short name. */
export function SaLogo({ school, size = 32, className }: SaLogoProps) {
  if (school.logo && LOGO_IMG[school.logo]) {
    return <img src={LOGO_IMG[school.logo]} alt={school.short + ' logo'} width={size} height={size} className={['logo-img', className].filter(Boolean).join(' ')} />;
  }
  const t = TINTS[hashN(school.id) % TINTS.length];
  const txt = school.short.length <= 5 ? school.short : initials(school.name);
  return (
    <span
      className={['logo-mono', className].filter(Boolean).join(' ')}
      style={{ width: size, height: size, background: t[0], color: t[1], fontSize: Math.max(9, Math.round(size / (txt.length > 3 ? 3.6 : 2.6))) }}
      aria-label={school.short + ' logo'}
      role="img"
    >
      {txt}
    </span>
  );
}
