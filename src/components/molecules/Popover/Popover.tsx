import { useRef } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { useDismiss, useExpanded, usePlacement } from './usePlacement';

export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** Panel width in px (prototype: 260 / 280 / 380 / 400 / 440). */
  width?: number;
  /** Max height, any CSS length (the Filters panel uses `min(640px,calc(100vh - 140px))`). */
  maxHeight?: string;
  /** Fixed top block (`px-4 pt-3 pb-2`). With `header` or `footer` the panel becomes a flex column and `children` is the scrolling body. */
  header?: ReactNode;
  /** Fixed bottom block (`p-4 pt-3 border-t border-primary-100`). */
  footer?: ReactNode;
  /** Body. Without header / footer it is placed as is, so add your own padding through `className` (`p-2`, `p-3`, `p-4`). */
  children?: ReactNode;
  /** The trigger. When given, the panel is portalled to `body` and placed under it (`position:fixed`, 6 px gap, clamped into the window). Without it the panel is drawn in the flow. */
  anchor?: HTMLElement | null;
  /** Shown / hidden. Default `true`. */
  open?: boolean;
  /** Called on Esc or a press outside (anchored mode only). */
  onClose?: () => void;
}

/** Prototype `.pop2` — the white 12 px panel under a trigger (filters, column filter, placements, dates). Content is up to the caller. */
export function Popover({ width = 260, maxHeight, header, footer, children, anchor, open = true, onClose, className, style, ...rest }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);
  useExpanded(anchor, open);
  useDismiss(ref, anchor, open, onClose);
  usePlacement(ref, anchor, open, (_el, r) => ({
    left: Math.max(8, Math.min(r.left, innerWidth - width - 8)),
    top: r.bottom + 6,
  }), [width]);
  if (!open) return null;
  const structured = header != null || footer != null;
  const css: CSSProperties = { width, ...(maxHeight ? { maxHeight } : null), ...(anchor ? null : { position: 'static' }), ...style };
  const node = (
    <div ref={ref} className={clsx('pop2', structured && 'flex flex-col', className)} role="dialog" style={css} {...rest}>
      {structured ? (
        <>
          {header != null ? <div className="px-4 pt-3 pb-2">{header}</div> : null}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-1 pb-2">{children}</div>
          {footer != null ? <div className="p-4 pt-3 border-t border-primary-100">{footer}</div> : null}
        </>
      ) : children}
    </div>
  );
  return anchor ? createPortal(node, document.body) : node;
}
