import type { CSSProperties, InputHTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';

export interface FloatingLabelFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'children'> {
  /** Label printed on the top border. */
  label: string;
  /** `input` (default), `select` (native select, children = options) or `box` (a button-looking `.fl-box` that opens a menu; children = its content). */
  kind?: 'input' | 'select' | 'box';
  /** Options for `select`, or the content of `box`. */
  children?: ReactNode;
  /** Colour behind the label, so it cuts the border on non-white surfaces (`--lb`). Default white. */
  labelBackground?: string;
  /** Extra classes on the wrapper `.fl` (e.g. `flex-1`, `w-[100px]`, `mt-4`). */
  wrapperClassName?: string;
}

/** Floating-label field (`.fl`): label sits on the 48px control's top border. */
export function FloatingLabelField({ label, kind = 'input', children, labelBackground, wrapperClassName, className, ...rest }: FloatingLabelFieldProps) {
  const style = labelBackground ? ({ '--lb': labelBackground } as CSSProperties) : undefined;
  return (
    <div className={clsx('fl', wrapperClassName)} style={style}>
      <label>{label}</label>
      {kind === 'input' && <input className={className} {...rest} />}
      {kind === 'select' && <select className={className}>{children}</select>}
      {kind === 'box' && (
        <button type="button" className={clsx('fl-box flex items-center justify-between text-sm', className)} aria-haspopup="menu" aria-expanded="false">{children}</button>
      )}
    </div>
  );
}
