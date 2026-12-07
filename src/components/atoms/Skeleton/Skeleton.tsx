import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  /** Size and display come from classes, as in the prototype: `block h-3.5`, `inline-block w-[18px] h-[18px]`, `block h-2.5 w-[40%]`. */
  className?: string;
}

/** Shimmering grey placeholder (prototype `.skel`). Give it width / height with classes or `style`. */
export function Skeleton({ className, ...rest }: SkeletonProps) {
  return <span className={clsx('skel', className)} {...rest} />;
}

/** Loading state of a lead's side-panel tab: heading bar + three avatar/lines cards (prototype `lpSk` / `.lp-sk`). */
export function PanelSkeleton({ rows = 3 }: { /** Number of cards. The prototype draws 3. */ rows?: number }) {
  return (
    <div className="lp-sk" aria-busy="true" aria-label="Loading">
      <div className="h" />
      {Array.from({ length: rows }, (_, i) => (
        <div className="c" key={i}><i /><span><b /><b /></span></div>
      ))}
    </div>
  );
}

/** Loading state of the notifications list: six avatar + three lines rows, pulsing (prototype `NTF_SK` / `.ntf-sk`). */
export function NotificationSkeleton({ rows = 6 }: { /** Number of rows. The prototype draws 6. */ rows?: number }) {
  return (
    <div className="ntf-sk animate-pulse" aria-busy="true" aria-label="Loading notifications">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i}><i /><span><b /><b /><b /></span></div>
      ))}
    </div>
  );
}
