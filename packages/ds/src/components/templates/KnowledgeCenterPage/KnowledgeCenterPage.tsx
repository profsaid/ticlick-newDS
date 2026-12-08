import type { ReactNode } from 'react';
import { PageFrame } from '../PageFrame';

export interface KnowledgeCenterPageProps {
  route?: string;
  menuCollapsed?: boolean;
  /** Search card and article grid. */
  children?: ReactNode;
}

/** Knowledge Center page (`pgKnowledge`): "How can we help?" search card and the article grid. */
export function KnowledgeCenterPage({ route = 'knowledge-center', menuCollapsed, children }: KnowledgeCenterPageProps) {
  return (
    <PageFrame route={route} menuCollapsed={menuCollapsed}>
      <div className="p-6 pb-8">{children}</div>
    </PageFrame>
  );
}
