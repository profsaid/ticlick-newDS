import registry from '@/icons/registry.json';

type Entry = { a: Record<string, string>; b: string };
const ICONS = (registry as unknown as { icons: Record<string, Entry> }).icons;

export interface FgIconProps {
  /** Chat icon name without the `fg:` prefix (`send`, `magic`, `tpl`, `cmt`, `sum`, `mic`, `attach`, `seen`, `down`, `info`, `WhatsApp` …). */
  name: string;
  /** Size in px. */
  size?: number;
  /** Replaces every hard-coded colour of the icon (prototype `fgi(name, size, colour)`). Omit to keep the icon's own colours. */
  color?: string;
}

/** Chat icon (prototype `fgi`): like `Icon` with `fg:`, plus the colour override the chat panel uses (grey when disabled, red while recording, white on the template button). */
export function FgIcon({ name, size, color }: FgIconProps) {
  const e = ICONS[`fg:${name}`];
  if (!e) return null;
  const vb = e.a.viewBox ?? '0 0 24 24';
  const orig = Number(vb.split(' ')[2]) || 24;
  const body = color ? e.b.replace(/(fill|stroke)="#[0-9A-Fa-f]{6}"/g, '$1="currentColor"') : e.b;
  return (
    <svg width={size ?? orig} height={size ?? orig} viewBox={vb} fill={e.a.fill ?? 'none'} style={color ? { color } : undefined} aria-hidden="true" dangerouslySetInnerHTML={{ __html: body }} />
  );
}

const Sv = ({ d, size = 20, sw = 1.5 }: { d: React.ReactNode; size?: number; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

/** Small line glyphs of the chat panel (prototype `CI`). */
export const ChatGlyph = {
  like: <Sv d={<><path d="M7.5 18.4l3.1 2.4c.4.4 1.3.6 1.9.6h3.8c1.2 0 2.5-.9 2.8-2.1l2.4-7.3c.5-1.4-.4-2.6-1.9-2.6h-4c-.6 0-1.1-.5-1-1.2l.5-3.2c.2-.9-.4-1.9-1.3-2.2-.8-.3-1.8.1-2.2.7L7.5 9.7" /><path d="M2.4 18.4V8.6c0-1.4.6-1.9 2-1.9h1c1.4 0 2 .5 2 1.9v9.8c0 1.4-.6 1.9-2 1.9h-1c-1.4 0-2-.5-2-1.9z" /></>} />,
  dislike: <Sv d={<><path d="M16.5 5.6l-3.1-2.4c-.4-.4-1.3-.6-1.9-.6H7.7c-1.2 0-2.5.9-2.8 2.1l-2.4 7.3c-.5 1.4.4 2.6 1.9 2.6h4c.6 0 1.1.5 1 1.2l-.5 3.2c-.2.9.4 1.9 1.3 2.2.8.3 1.8-.1 2.2-.7l4.1-6.1" /><path d="M21.6 5.6v9.8c0 1.4-.6 1.9-2 1.9h-1c-1.4 0-2-.5-2-1.9V5.6c0-1.4.6-1.9 2-1.9h1c1.4 0 2 .5 2 1.9z" /></>} />,
  regen: <Sv d={<path d="M14.9 5.1A8 8 0 1 0 19.7 12M15 2v3.5h3.5" />} />,
  x: <Sv d={<path d="M7 7l10 10M17 7L7 17" />} sw={1.8} />,
  check: <Sv d={<path d="M5 12.5l4.5 4.5L19 7.5" />} size={16} sw={1.8} />,
  play: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" /></svg>,
  pause: <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z" /></svg>,
  file: <Sv d={<><path d="M21 7v10c0 3-1.5 5-5 5H8c-3.5 0-5-2-5-5V7c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5z" /><path d="M14.5 4.5v2c0 1.1.9 2 2 2h2M8 13h4M8 17h8" /></>} />,
};

/** Seconds as m:ss (prototype `mmss`). */
export const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
/** File size (prototype `fsz`). */
export const fsz = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
