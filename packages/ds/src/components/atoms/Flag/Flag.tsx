import type { ReactNode } from 'react';
import { clsx } from 'clsx';

/** Emoji flags by country name (prototype `FC_FLAG`). */
export const FC_FLAG: Record<string, string> = {
  Egypt: '🇪🇬', Germany: '🇩🇪', Spain: '🇪🇸', Turkey: '🇹🇷', 'United States': '🇺🇸', 'United Kingdom': '🇬🇧', Canada: '🇨🇦', Jordan: '🇯🇴',
  'Saudi Arabia': '🇸🇦', 'United Arab Emirates': '🇦🇪', France: '🇫🇷', Italy: '🇮🇹', Netherlands: '🇳🇱', Malaysia: '🇲🇾', Australia: '🇦🇺',
};

const R = (v: string) => `var(--raw-${v})`;
const W = 'var(--c-white)';

/** Vector flags of the Study Abroad countries (prototype `SA_DATA.flags`): `[viewBox, shapes]`. */
const SVG_FLAGS: Record<string, [string, ReactNode]> = {
  DE: ['0 0 3 3', <>
    <rect width="3" height="1" fill={R('000000')} /><rect y="1" width="3" height="1" fill={R('dd0000')} /><rect y="2" width="3" height="1" fill={R('ffce00')} />
  </>],
  UK: ['0 0 30 30', <>
    <rect width="30" height="30" fill={R('012169')} />
    <path d="M0 0L30 30M30 0L0 30" stroke={W} strokeWidth="6" /><path d="M0 0L30 30M30 0L0 30" stroke={R('c8102e')} strokeWidth="2" />
    <path d="M15 0V30M0 15H30" stroke={W} strokeWidth="9" /><path d="M15 0V30M0 15H30" stroke={R('c8102e')} strokeWidth="5" />
  </>],
  NL: ['0 0 3 3', <>
    <rect width="3" height="1" fill={R('ae1c28')} /><rect y="1" width="3" height="1" fill={W} /><rect y="2" width="3" height="1" fill={R('21468b')} />
  </>],
  FR: ['0 0 3 3', <>
    <rect width="1" height="3" fill={R('002395')} /><rect x="1" width="1" height="3" fill={W} /><rect x="2" width="1" height="3" fill={R('ed2939')} />
  </>],
  IT: ['0 0 3 3', <>
    <rect width="1" height="3" fill={R('009246')} /><rect x="1" width="1" height="3" fill={W} /><rect x="2" width="1" height="3" fill={R('ce2b37')} />
  </>],
  IE: ['0 0 3 3', <>
    <rect width="1" height="3" fill={R('169b62')} /><rect x="1" width="1" height="3" fill={W} /><rect x="2" width="1" height="3" fill={R('ff883e')} />
  </>],
  ES: ['0 0 4 4', <>
    <rect width="4" height="4" fill={R('aa151b')} /><rect y="1" width="4" height="2" fill={R('f1bf00')} />
  </>],
  HU: ['0 0 3 3', <>
    <rect width="3" height="1" fill={R('ce2939')} /><rect y="1" width="3" height="1" fill={W} /><rect y="2" width="3" height="1" fill={R('477050')} />
  </>],
};

/** Country codes that have a vector flag. */
export const svgFlagCodes = Object.keys(SVG_FLAGS);

export interface FlagProps {
  /** `emoji` = emoji flag next to a country name (table cell, list option) · `svg` = round vector flag (Study Abroad) · `globe` = no country chosen (phone code button). */
  kind?: 'emoji' | 'svg' | 'globe';
  /** `emoji`: country name, e.g. `Egypt`. Unknown names show the white flag. */
  country?: string;
  /** `svg`: country code, e.g. `DE`. Unknown codes show the primary-100 disc. */
  code?: string;
  /** `svg`: diameter in px (the prototype's default is 40). */
  size?: number;
  className?: string;
}

/** Country flag: emoji (`FC_FLAG`), round SVG (`flagSvg`) or the globe shown when no country code is set (`GLOBE`). */
export function Flag({ kind = 'emoji', country = '', code = '', size = 40, className }: FlagProps) {
  if (kind === 'globe') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--c-grey-600)" strokeWidth="1.5" aria-hidden="true" className={className}>
        <circle cx="12" cy="12" r="9.25" />
        <path d="M3 12h18M12 2.75c2.4 2.5 3.6 5.6 3.6 9.25S14.4 18.75 12 21.25M12 2.75C9.6 5.25 8.4 8.35 8.4 12s1.2 6.75 3.6 9.25" />
      </svg>
    );
  }
  if (kind === 'svg') {
    const f = SVG_FLAGS[code];
    if (!f) return <span className={clsx('rounded-full bg-primary-100 inline-block', className)} style={{ width: size, height: size }} />;
    return (
      <svg width={size} height={size} viewBox={f[0]} preserveAspectRatio="xMidYMid slice" style={{ borderRadius: 9999, overflow: 'hidden' }} aria-hidden="true" className={className}>
        {f[1]}
      </svg>
    );
  }
  return <span className={className}>{FC_FLAG[country] || '🏳️'}</span>;
}
