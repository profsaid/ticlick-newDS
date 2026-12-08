import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';

export interface StageCellProps {
  /** Stage name. Empty shows a dash. */
  stage?: string;
  /** `editable` = dropdown cell with the stage tag (`fc(r,'stage')`); `tag` = the plain tag (`stgC`). */
  variant?: 'editable' | 'tag';
  /** Editable: every step of this stage is done — a green tick after the tag ("Ready to move"). Not shown for Travel. */
  ready?: boolean;
  /** Editable: the stage menu is open. */
  editing?: boolean;
  /** Editable: opens the stage menu. */
  onOpen?: () => void;
  className?: string;
}

/**
 * Stage column cell. Editable (prototype `stageCell`): the stage tag, then (r7, 2 Dec) the ready tick right after it — same 6 px gap on every row — and the chevron on hover.
 * `tag` is the plain stage tag of the Study Abroad tables (`stgC`).
 */
export function StageCell({ stage, variant = 'editable', ready = false, editing, onOpen, className }: StageCellProps) {
  if (variant === 'tag') {
    return stage ? <span className={clsx('pill bg-primary-100 text-primary-1000', className)}>{stage}</span> : <span className="text-grey-500">—</span>;
  }
  const tick = ready && stage !== 'Travel' ? (
    <Tooltip content={`Ready to move: all steps in ${stage} are done`}>
      <span className="w-5 h-5 shrink-0 rounded-full bg-green-100 inline-flex items-center justify-center" aria-label="Ready to move" role="img"><Icon name="v:tickCircle" size={14} color="var(--c-green-500)" /></span>
    </Tooltip>
  ) : null;
  return (
    <div
      className={clsx('fc', tick && 'fc-stg', 'fc-single', editing && 'fc-on', className)}
      data-fc="Stage"
      tabIndex={0}
      role="button"
      aria-label="Edit Stage"
      aria-haspopup="listbox"
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); onOpen?.(); } }}
    >
      {stage ? <span className="fc-v"><span className="pill !h-7 bg-primary-100 text-primary-1000">{stage}</span></span> : <><span className="fc-empty">—</span><span className="fc-add">+ Add</span></>}
      {tick}
      <span className="fc-aff"><Icon name="v:chevD" size={16} /></span>
    </div>
  );
}
