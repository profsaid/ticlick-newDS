// Page `CoreCreation` — one component per state; ../routes.ts says which one each route renders.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageFrame } from '@/components/templates';
import { CoreApplicationIntro } from '@/components/organisms/CoreApplicationIntro';
import { playSfx } from '@crm/shared/sfx/sfx';
import { toast } from '@crm/shared/toast/toast';
import { useCore } from '@crm/shared/wizard/wizardStore';

/** `#core/creation` — `coreCreation`: title, Exchange / Study Abroad tabs and the "No core application yet" intro (the organism draws the whole frame; the status bar is hidden on wizard pages). */
export const Default = () => {
  const go = useNavigate();
  const c = useCore();
  const [mod, setMod] = useState<'ex' | 'sa'>('ex') /* prototype `coreMod`: the Study Abroad tab (module paused: the tab switches, the SA core page is not ported) */;
  return (
    <PageFrame route="core/creation" noStatusBar>
      <CoreApplicationIntro
        height="100%"
        created={c.created}
        module={mod}
        onModule={setMod}
        stats={{ sections: c.sections.length, questions: c.sections.reduce((a, s) => a + s.questions.length, 0), documents: c.docs.length }}
        onBack={() => go('/programs')}
        onStart={() => { if (!c.created) setTimeout(() => playSfx('success'), 380); go('/core/application'); }}
        onEditDocuments={() => go('/core/documents')}
        onPlay={() => toast('Video slot: the explainer video is not provided yet')}
      />
    </PageFrame>
  );
};
