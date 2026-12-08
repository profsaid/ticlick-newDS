import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { SaIcon } from '../_shared/SaIcon';
import '../_shared/sa-base.css';
import '../_shared/sa-app.css';

export interface SaEmptyStateProps {
  /** Study Abroad icon name drawn in the circle. Default `bulk/buildings`. */
  icon?: string;
  /** Headline. */
  title: string;
  /** One line under the headline. */
  text?: string;
  /** Buttons under the text (stacked, centred). */
  children?: ReactNode;
  /** Shorter version for a list that has results elsewhere on the page (120 px circle, no minimum height). */
  compact?: boolean;
}

/** Illustrated empty state of the Study Abroad app (`EmptyState`): icon in a tinted circle with two dots and a star, headline, text and the actions. */
export function SaEmptyState({ icon = 'bulk/buildings', title, text, children, compact }: SaEmptyStateProps) {
  return (
    <div className="sa-root contents"><div className={clsx('empty', compact && 'compact')}>
      <div className="art">
        <SaIcon name={icon} size={compact ? 56 : 80} color="var(--c-grey-600)" />
        <span className="st" style={{ left: 22, top: 6 }}><SaIcon name="bulk/star" size={16} color="var(--c-primary-100)" /></span>
        <span className="st dot1" /><span className="st dot2" />
      </div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {children && <div className="col g8 eact">{children}</div>}
    </div></div>
  );
}
