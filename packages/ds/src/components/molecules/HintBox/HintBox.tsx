import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms/Icon';

/** Orange hint box of the builder panels and rule cards (`hintBox`). */
export function HintBox({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-secondary-100 text-secondary-1100 px-3 py-2 text-xs leading-snug" data-hint>
      <span className="shrink-0 mt-px"><Icon name="v:info" size={16} /></span>
      <span>{children}</span>
    </div>
  );
}
