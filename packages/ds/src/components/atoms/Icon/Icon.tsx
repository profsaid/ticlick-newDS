import registry from '@/icons/registry.json';
import { clsx } from 'clsx';

type Entry = { a: Record<string, string>; b: string };
const ICONS = (registry as unknown as { icons: Record<string, Entry> }).icons;
const ALIASES = (registry as unknown as { aliases: Record<string, { to: string; rotate: number }> }).aliases;

/** Every icon name in the registry (prototype v1.0.0), e.g. `v:add`, `vx:user-square`, `tc:dashboard`. */
export const iconNames = Object.keys(ICONS).sort();
export type IconName = string;

export interface IconProps {
  /** Registry key (`v:`, `vx:`, `tc:`, `tcb:`, `fg:`, `ft:`, `p:`) or a prototype alias like `v:chevD`. */
  name: IconName;
  /** Pixel size (width = height). The prototype uses 12–28. */
  size?: number;
  /** CSS colour; defaults to `currentColor`. Use a token, e.g. `var(--c-primary-1000)`. */
  color?: string;
  /** Accessible label. Without it the icon is decorative (`aria-hidden`). */
  label?: string;
  /** Stroke width override for outline icons (the prototype passes e.g. 2 to `ic(name, size, colour, 2)`). */
  strokeWidth?: number;
  className?: string;
}

/** One icon component for every icon registry of the prototype (`ic`, `mi`, `vx`, `tci`, `fgi`, `fcIcon`). */
export function Icon({ name, size = 20, color, label, strokeWidth, className }: IconProps) {
  const alias = ALIASES[name];
  let key = alias ? alias.to : name;
  // Same fallback as the prototype: ic('x') draws the legacy icOld('x') when V has no 'x'.
  if (!ICONS[key] && key.startsWith('v:') && ICONS['p:' + key.slice(2)]) key = 'p:' + key.slice(2);
  const entry = ICONS[key];
  if (!entry) return null;
  const rotate = alias?.rotate ?? 0;
  const { viewBox = '0 0 24 24', ...rest } = entry.a;
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill={rest.fill ?? 'none'}
      stroke={rest.stroke}
      strokeWidth={strokeWidth ?? rest['stroke-width']}
      strokeLinecap={rest['stroke-linecap'] as 'round' | undefined}
      strokeLinejoin={rest['stroke-linejoin'] as 'round' | undefined}
      className={clsx('shrink-0', className)}
      style={{ color, transform: rotate ? `rotate(${rotate}deg)` : undefined }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-ic={key}
      dangerouslySetInnerHTML={{ __html: entry.b }}
    />
  );
}
