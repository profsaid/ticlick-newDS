import type { ReactNode } from 'react';
import { PageFrame, type PageFrameProps } from '../PageFrame';
import { WizardFrame, type WizardFrameProps } from '@/components/organisms/WizardFrame';

export interface WizardPageProps extends Omit<PageFrameProps, 'children'> {
  /** `WizardFrame` props: title, back, core tabs, step bar and footer. */
  wizard: Omit<WizardFrameProps, 'children'>;
  /** Scrolling body of the step (`#wiz-scroll`). */
  children?: ReactNode;
}

/** Wizard page (`wizFrame`): new program (`create/*`) and core application (`core/*`) — header, step bar, body and footer inside the shell. */
export function WizardPage({ wizard, children, ...frame }: WizardPageProps) {
  return (
    <PageFrame noStatusBar {...frame}>
      <WizardFrame {...wizard}>{children}</WizardFrame>
    </PageFrame>
  );
}
