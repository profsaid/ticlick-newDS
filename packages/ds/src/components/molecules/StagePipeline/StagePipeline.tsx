import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

export interface StagePipelineProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Stage names in order. */
  stages: string[];
  /** Index of the current stage: earlier ones are `done`, later ones `todo`. */
  current: number;
  /** Called with the stage index when a stage is clicked. */
  onSelect?: (index: number) => void;
  /** `profile` (`pipe pipe-f`, 40 px, 24 px radius, label colours set) is what the profile header uses; `basic` is the bare `.pipe`. Default `profile`. */
  variant?: 'profile' | 'basic';
  /** Accessible name of the group (the prototype uses the status label). */
  'aria-label'?: string;
}

/** Chevron-shaped stage pipeline (`.pipe`): done = primary-200, current = primary-700 with white text, todo = grey-100. */
export function StagePipeline({ stages, current, onSelect, variant = 'profile', className, ...rest }: StagePipelineProps) {
  return (
    <div className={clsx('pipe', variant === 'profile' && 'pipe-f', className)} role="group" {...rest}>
      {stages.map((st, i) => (
        <button key={st} type="button" className={i < current ? 'done' : i === current ? 'cur' : 'todo'} aria-pressed={i === current} onClick={() => onSelect?.(i)}>
          {st}
        </button>
      ))}
    </div>
  );
}
