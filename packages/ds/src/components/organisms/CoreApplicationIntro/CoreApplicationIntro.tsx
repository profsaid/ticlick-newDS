import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { CoreModuleTabs, WizardFrame } from '@/components/organisms/WizardFrame';

export interface CoreApplicationIntroProps {
  /** Core application already published: status card shows counts and edit buttons; otherwise the "No core application yet" card. */
  created?: boolean;
  /** Counts shown on the published status card. */
  stats?: { sections: number; questions: number; documents: number };
  /** Module of the tabs under the title. */
  module?: 'ex' | 'sa';
  /** Study Abroad is not in the plan: lock after its tab. */
  saLocked?: boolean;
  onModule?: (m: 'ex' | 'sa') => void;
  /** "Build Core Application" / "Edit Application" pressed. */
  onStart?: () => void;
  /** "Prototype only: fill with sample data" under the build button; left out when not given. */
  onSample?: () => void;
  onEditDocuments?: () => void;
  /** Play button of the explainer video slot. */
  onPlay?: () => void;
  /** Back arrow before the title. */
  onBack?: () => void;
  /** Draw only the body (no WizardFrame header and module tabs). */
  bare?: boolean;
  /** Height of the frame. */
  height?: number | string;
}

const Step = ({ n, t, d }: { n: number; t: string; d: string }) => (
  <li className="flex gap-3">
    <span className="w-8 h-8 rounded-full border border-primary-300 text-primary-1000 text-sm font-medium flex items-center justify-center shrink-0">{n}</span>
    <div className="leading-snug pt-0.5">
      <div className="text-sm font-medium text-grey-1000">{t}</div>
      <div className="text-sm text-grey-600 mt-0.5">{d}</div>
    </div>
  </li>
);
const Term = ({ t, d }: { t: string; d: string }) => (
  <div className="flex gap-3 py-3 border-t border-primary-100 first:border-t-0 first:pt-0 last:pb-0">
    <div className="w-[150px] shrink-0 text-sm font-medium text-grey-1000">{t}</div>
    <div className="text-sm text-grey-600 leading-snug">{d}</div>
  </div>
);
const Stat = ({ n, l }: { n: number; l: string }) => (
  <div className="rounded-xl bg-primary-50 px-3 py-3 text-center">
    <div className="text-2xl font-semibold text-grey-1000" data-stat>{n}</div>
    <div className="text-xs text-grey-600 mt-0.5">{l}</div>
  </div>
);

/** Core Application creation page (`coreCreation`, `coreModTabs`): explainer (banner, what it is, steps, key terms, video slot) and the status card that starts the build. */
export function CoreApplicationIntro({ created = false, stats = { sections: 0, questions: 0, documents: 0 }, module = 'ex', saLocked = false, onModule, onStart, onSample, onEditDocuments, onPlay, onBack, bare, height }: CoreApplicationIntroProps) {
  const left: ReactNode = (
    <>
      <div className="rounded-xl bg-primary-100 px-4 py-3 flex items-start gap-3">
        <span className="mt-0.5 text-grey-900"><Icon name="v:info" size={22} strokeWidth={1.6} /></span>
        <div className="leading-snug">
          <div className="text-base font-medium text-grey-1000">One application, reused across all programs</div>
          <div className="text-sm text-grey-700">Saved to every student's profile with the key questions all programs share. Edit or add questions anytime, and tailor it when you create a program.</div>
        </div>
      </div>
      <div className="wcard p-5 mt-4">
        <div className="text-base font-semibold text-grey-1000">What is the core application?</div>
        <div className="text-sm text-grey-600 mt-1.5 leading-relaxed">It is the one application every student fills once. It is saved to the student's profile and holds the key questions all programs share, so students don't answer the same questions for each program. When you create a program, you start from it and add that program's own questions.</div>
      </div>
      <div className="wcard p-5 mt-4">
        <div className="text-base font-semibold text-grey-1000 mb-4">Steps</div>
        <ol className="flex flex-col gap-4">
          <Step n={1} t="Creation" d="Read how it works, then start. You create the core application once." />
          <Step n={2} t="Application" d="Add sections, then add questions inside each section: fixed questions and custom questions." />
          <Step n={3} t="Documents" d="Add the documents students upload: fixed documents and custom documents. Then publish." />
        </ol>
      </div>
      <div className="wcard p-5 mt-4">
        <div className="text-base font-semibold text-grey-1000 mb-3">Key terms</div>
        <Term t="Section" d="Groups questions together. Add a section before adding any question." />
        <Term t="Fixed question" d="A ready-made question linked to the student profile. You can rename it. The system name stays visible under it." />
        <Term t="Custom question" d="A question you write yourself, with the answer type you choose." />
        <Term t="Fixed / Custom document" d="Fixed documents are ready-made. Custom documents are ones you name yourself." />
      </div>
    </>
  );
  const video = (
    <div className="wcard p-4 mt-4 flex flex-col gap-4">
      <div className="w-full aspect-video rounded-xl bg-primary-50 border border-dashed border-primary-300 flex flex-col items-center justify-center gap-2 text-center" data-video-slot>
        <button type="button" className="w-14 h-14 rounded-full bg-primary-1000 text-white flex items-center justify-center hover:bg-primary-900 transition" aria-label="Play video" onClick={onPlay}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        </button>
        <div className="text-xs text-grey-600">Video not added yet</div>
      </div>
      <div className="min-w-0 px-1 pb-1">
        <div className="text-base font-semibold text-grey-1000">How the core application works</div>
        <div className="text-sm text-grey-600 mt-1">A short walkthrough of the steps above.</div>
      </div>
    </div>
  );
  const status = created ? (
    <div className="wcard p-4" data-core-status="created">
      <div className="flex items-center justify-between">
        <div className="text-base font-semibold text-grey-1000">Core application</div>
        <span className="pill !h-7 !text-[12px] bg-green-100 text-green-800"><Icon name="v:check" size={14} color="var(--raw-046c4e)" strokeWidth={2} />Published</span>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-3"><Stat n={stats.sections} l="Sections" /><Stat n={stats.questions} l="Questions" /><Stat n={stats.documents} l="Documents" /></div>
      <div className="flex flex-col gap-2 mt-3">
        <button type="button" className="btn btn-p h-12" onClick={onStart}>Edit Application</button>
        <button type="button" className="btn btn-w h-12" onClick={onEditDocuments}>Edit Documents</button>
      </div>
    </div>
  ) : (
    <div className="rounded-2xl border border-primary-300 bg-primary-50 p-6 shadow-sm" data-core-status="empty">
      <div className="flex flex-col items-center text-center gap-2">
        <div className="w-16 h-16 rounded-full bg-white border border-primary-200 flex items-center justify-center mb-1"><Icon name="v:layers" size={30} color="var(--c-primary-1000)" /></div>
        <div className="text-lg font-semibold text-grey-1000">No core application yet</div>
        <div className="text-sm text-grey-700 max-w-[300px]">Build it once. Every program application starts from it.</div>
        <button type="button" className="btn btn-p h-12 w-full mt-3" onClick={onStart}><Icon name="v:plus" size={18} strokeWidth={2} />Build Core Application</button>
        {onSample ? <button type="button" className="text-xs text-grey-500 hover:text-primary-1000 underline mt-1" onClick={onSample}>Prototype only: fill with sample data</button> : null}
      </div>
    </div>
  );
  const body = (
    <div className="p-4 flex gap-4 items-start">
      <div className="flex-1 min-w-0">{left}{video}</div>
      <div className="w-[400px] shrink-0 sticky top-4 self-start flex flex-col gap-4">{status}</div>
    </div>
  );
  if (bare) return body;
  return (
    <WizardFrame title="Core Application" onBack={onBack} height={height} coreTabs={<CoreModuleTabs module={module} saLocked={saLocked} onModule={onModule} />}>
      {body}
    </WizardFrame>
  );
}
