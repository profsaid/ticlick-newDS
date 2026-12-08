// Page `CoreCreation` — one component per state; ../routes.tsx says which one each route renders.
import { PageFrame } from '@/components/templates';
import { CoreApplicationIntro } from '@/components/organisms/CoreApplicationIntro';

/** `#core/creation` — `coreCreation`: title, Exchange / Study Abroad tabs and the "No core application yet" intro (the organism draws the whole frame; the status bar is hidden on wizard pages). */
export const Default = () => (
    <PageFrame route="core/creation" noStatusBar>
      <CoreApplicationIntro height="100%" />
    </PageFrame>
  );
