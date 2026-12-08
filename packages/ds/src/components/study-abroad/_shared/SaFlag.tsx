const R = (v: string) => `var(--raw-${v})`;
const W = 'var(--c-white)';
const stripes = (n: number, w: number, a: string, b: string) =>
  Array.from({ length: n }, (_, i) => `<rect y="${i}" width="${w}" height="1" fill="${i % 2 ? b : a}"/>`).join('');

/** Flags of the Study Abroad countries: `[shapes, viewBox]` (app `FLAGS`). */
const FLAGS: Record<string, [string, string]> = {
  DE: [`<rect width="3" height="1" fill="var(--c-black)"/><rect y="1" width="3" height="1" fill="${R('dd0000')}"/><rect y="2" width="3" height="1" fill="${R('ffce00')}"/>`, '0 0 3 3'],
  NL: [`<rect width="3" height="1" fill="${R('ae1c28')}"/><rect y="1" width="3" height="1" fill="${W}"/><rect y="2" width="3" height="1" fill="${R('21468b')}"/>`, '0 0 3 3'],
  HU: [`<rect width="3" height="1" fill="${R('ce2939')}"/><rect y="1" width="3" height="1" fill="${W}"/><rect y="2" width="3" height="1" fill="${R('477050')}"/>`, '0 0 3 3'],
  FR: [`<rect width="1" height="3" fill="${R('002395')}"/><rect x="1" width="1" height="3" fill="${W}"/><rect x="2" width="1" height="3" fill="${R('ed2939')}"/>`, '0 0 3 3'],
  IT: [`<rect width="1" height="3" fill="${R('009246')}"/><rect x="1" width="1" height="3" fill="${W}"/><rect x="2" width="1" height="3" fill="${R('ce2b37')}"/>`, '0 0 3 3'],
  IE: [`<rect width="1" height="3" fill="${R('169b62')}"/><rect x="1" width="1" height="3" fill="${W}"/><rect x="2" width="1" height="3" fill="${R('ff883e')}"/>`, '0 0 3 3'],
  ES: [`<rect width="4" height="4" fill="${R('aa151b')}"/><rect y="1" width="4" height="2" fill="${R('f1bf00')}"/>`, '0 0 4 4'],
  EG: [`<rect width="3" height="1" fill="var(--c-red-600)"/><rect y="1" width="3" height="1" fill="${W}"/><rect y="2" width="3" height="1" fill="var(--c-black)"/><circle cx="1.5" cy="1.5" r=".28" fill="var(--c-yellow-600)"/>`, '0 0 3 3'],
  UK: [`<rect width="30" height="30" fill="${R('012169')}"/><path d="M0 0L30 30M30 0L0 30" stroke="${W}" stroke-width="6"/><path d="M0 0L30 30M30 0L0 30" stroke="${R('c8102e')}" stroke-width="2"/><path d="M15 0V30M0 15H30" stroke="${W}" stroke-width="9"/><path d="M15 0V30M0 15H30" stroke="${R('c8102e')}" stroke-width="5"/>`, '0 0 30 30'],
  US: [stripes(13, 13, R('b22234'), W) + `<rect width="6" height="7" fill="${R('3c3b6e')}"/>`, '0 0 13 13'],
  MY: [stripes(14, 14, R('cc0001'), W) + `<rect width="7" height="8" fill="${R('010066')}"/><circle cx="3.3" cy="4" r="2.2" fill="${R('ffce00')}"/><circle cx="3.9" cy="4" r="1.8" fill="${R('010066')}"/><circle cx="5.4" cy="4" r=".7" fill="${R('ffce00')}"/>`, '0 0 14 14'],
  TR: [`<rect width="30" height="30" fill="${R('e30a17')}"/><circle cx="12" cy="15" r="7" fill="${W}"/><circle cx="13.8" cy="15" r="5.6" fill="${R('e30a17')}"/><path d="M19.5 15l4.2-1.4-2.6 3.6v-4.4l2.6 3.6z" fill="${W}"/>`, '0 0 30 30'],
  AE: [`<rect width="12" height="12" fill="${R('00732f')}"/><rect y="4" width="12" height="4" fill="${W}"/><rect y="8" width="12" height="4" fill="var(--c-black)"/><rect width="4" height="12" fill="${R('ff0000')}"/>`, '0 0 12 12'],
};

export interface SaFlagProps {
  /** Country code of the Study Abroad catalogue, e.g. `DE`, `UK`, `EG`. */
  code: string;
  /** Diameter in px. */
  size?: number;
}

/** Round flag of a Study Abroad country (app `Flag`). */
export function SaFlag({ code, size = 40 }: SaFlagProps) {
  const f = FLAGS[code];
  if (!f) return null;
  return (
    <span className="flag" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox={f[1]} preserveAspectRatio="xMidYMid slice" width={size} height={size} dangerouslySetInnerHTML={{ __html: f[0] }} />
    </span>
  );
}
