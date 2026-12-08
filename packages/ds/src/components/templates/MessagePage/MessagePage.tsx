import type { ReactNode } from 'react';
import { PageFrame, type PageFrameProps } from '../PageFrame';

export interface MessagePageProps extends Omit<PageFrameProps, 'children'> {
  /** Message body: `EmptyState`, a card, or the plan notice. */
  children?: ReactNode;
  /** `centered` fills the page and centres the content (`pgNotFound`); `padded` is the plain `p-6` page (`pgBrand`). */
  layout?: 'centered' | 'padded';
}

/** Message page (`pgNotFound`, `pgNoSub`, `pgBrand`): a full-page notice — not found, plan locked, not designed yet. */
export function MessagePage({ children, layout = 'padded', ...frame }: MessagePageProps) {
  return <PageFrame {...frame}>{layout === 'centered' ? <div className="flex-1 flex flex-col items-center justify-center gap-3 p-10 text-center h-full">{children}</div> : children}</PageFrame>;
}
