import { SA_ICONS } from './saIcons';

export interface SaIconProps {
  /** Name in the Study Abroad icon table, e.g. `outline/tick-circle`, `bold/star`, `Search`. */
  name: string;
  /** Width in px; height follows the viewBox. */
  size?: number;
  /** CSS colour (a token, e.g. `var(--c-grey-800)`); defaults to `currentColor`. */
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Icon of the Study Abroad app. Same drawing as the app's `Icon`: its glyphs are not in the shared Icon registry. */
export function SaIcon({ name, size = 20, color, className, style }: SaIconProps) {
  const e = SA_ICONS[name];
  if (!e) return null;
  const vb = e[0].split(' ');
  const h = Math.round((size * Number(vb[3])) / Number(vb[2]));
  return (
    <svg
      width={size}
      height={h}
      viewBox={e[0]}
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ ...(color ? { color } : null), ...style }}
      dangerouslySetInnerHTML={{ __html: e[1] }}
    />
  );
}
