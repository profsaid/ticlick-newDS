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
  MY: ['0 0 14 14', <>
    <rect y="0" width="14" height="1" fill={R('cc0001')} /><rect y="1" width="14" height="1" fill={W} /><rect y="2" width="14" height="1" fill={R('cc0001')} /><rect y="3" width="14" height="1" fill={W} /><rect y="4" width="14" height="1" fill={R('cc0001')} /><rect y="5" width="14" height="1" fill={W} /><rect y="6" width="14" height="1" fill={R('cc0001')} /><rect y="7" width="14" height="1" fill={W} /><rect y="8" width="14" height="1" fill={R('cc0001')} /><rect y="9" width="14" height="1" fill={W} /><rect y="10" width="14" height="1" fill={R('cc0001')} /><rect y="11" width="14" height="1" fill={W} /><rect y="12" width="14" height="1" fill={R('cc0001')} /><rect y="13" width="14" height="1" fill={W} /><rect width="7" height="8" fill={R('010066')} /><circle cx="3.3" cy="4" r="2.2" fill={R('ffcc00')} /><circle cx="3.9" cy="4" r="1.8" fill={R('010066')} /><circle cx="5.4" cy="4" r=".7" fill={R('ffcc00')} />
  </>],
  TR: ['0 0 30 30', <>
    <rect width="30" height="30" fill={R('e30a17')} /><circle cx="12" cy="15" r="7" fill={W} /><circle cx="13.8" cy="15" r="5.6" fill={R('e30a17')} /><path d="M19.5 15l4.2-1.4-2.6 3.6v-4.4l2.6 3.6z" fill={W} />
  </>],
  AE: ['0 0 12 12', <>
    <rect width="12" height="12" fill={R('00732f')} /><rect y="4" width="12" height="4" fill={W} /><rect y="8" width="12" height="4" fill={R('000000')} /><rect width="4" height="12" fill={R('ff0000')} />
  </>],
  US: ['0 0 13 13', <>
    <rect y="0" width="13" height="1" fill={R('b22234')} /><rect y="1" width="13" height="1" fill={W} /><rect y="2" width="13" height="1" fill={R('b22234')} /><rect y="3" width="13" height="1" fill={W} /><rect y="4" width="13" height="1" fill={R('b22234')} /><rect y="5" width="13" height="1" fill={W} /><rect y="6" width="13" height="1" fill={R('b22234')} /><rect y="7" width="13" height="1" fill={W} /><rect y="8" width="13" height="1" fill={R('b22234')} /><rect y="9" width="13" height="1" fill={W} /><rect y="10" width="13" height="1" fill={R('b22234')} /><rect y="11" width="13" height="1" fill={W} /><rect y="12" width="13" height="1" fill={R('b22234')} /><rect width="6" height="7" fill={R('3c3b6e')} />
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
