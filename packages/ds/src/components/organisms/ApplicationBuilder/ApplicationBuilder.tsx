import { Fragment, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { AddRow } from '@/components/molecules/AddRow';
import { CollapsiblePanel, ListPanel, usePanelAccordion } from '@/components/molecules/CollapsiblePanel';
import { QTYPES, QuestionCard, type QuestionCardProps } from '@/components/molecules/QuestionCard';
import { SortableListItem } from '@/components/molecules/SortableListItem';
import { HintBox } from '@/components/molecules/HintBox';
import { LINKED_QUESTIONS, RECOMMENDED_SECTIONS } from './builderData';

export { LINKED_QUESTIONS, RECOMMENDED_SECTIONS } from './builderData';

export interface BuilderQuestion extends Omit<QuestionCardProps, 'followUps' | 'followUpCounts' | 'selected' | 'child'> {
  id: string;
  /** Id of the question this one is a follow-up of. */
  parent?: string;
  /** Index of the parent's answer that shows this follow-up. */
  when?: number;
}

export interface BuilderSection {
  id: string;
  name: string;
  /** `Core` (grey tag, always from the start) or another tag. */
  badge?: string;
  /** Stage the section appears at; empty = "From application start". */
  stage?: string;
  questions: BuilderQuestion[];
}

/** Tab text of the prototype's "Appears at" chip when a section has no stage. */
export const START_LABEL = 'From application start';

const PANEL_TIPS = {
  'Fixed Questions': "Ready-made questions linked to the student profile. Students answer them once. You can rename them and their options and switch options off, but not change their type or add options.",
  'Custom Questions': "Questions you write yourself. Pick any answer type. They're saved with this application only.",
  'Recommended Sections': 'Ready-made sections from Ticlick. Preview, adjust and add them in one click.',
};

/** The side panels of this step form one single-open group (prototype `PGROUP.app`); "Sections" is open first. */
export const APP_PANELS = ['Sections', 'Recommended Sections', 'Fixed Questions', 'Custom Questions'] as const;

export interface ApplicationBuilderProps {
  /** `program` = a program's application (sections show "Appears at"); `core` = the Core Application (explainer banner, no "Appears at"). */
  context?: 'program' | 'core';
  sections: BuilderSection[];
  /** Index of the open section. */
  sectionIdx?: number;
  /** Id of the question open for editing. */
  selectedQuestion?: string;
  /** Names of the recommended sections already added ("Added" pill). */
  addedTemplates?: string[];
  /** Fixed questions list `[name, icon, type, …]`. Default: the prototype's `LINKED`. */
  fixedQuestions?: ReadonlyArray<readonly [string, string, string, ...unknown[]]>;
  /** Show the "Set up your Core Application first" hint (program context, no core application yet). */
  showCoreHint?: boolean;
  /** Show the "One application, reused across all programs" banner (core context). */
  showCoreBanner?: boolean;
  onSectionNav?: (delta: -1 | 1) => void;
  onSelectSection?: (index: number) => void;
  onDeleteSection?: (index: number) => void;
  /** A section was renamed in the list (double-click). */
  onRenameSection?: (index: number, name: string) => void;
  onAddSection?: () => void;
  /** Open side panel (accordion). `undefined` = none chosen yet (the first, "Sections", is open), `null` = all closed. Omit with `onPanelOpen` for an uncontrolled accordion. */
  panelOpen?: string | null;
  onPanelOpen?: (title: string | null) => void;
  /** "Appears at" chip pressed. */
  onSectionWhen?: () => void;
  onSelectQuestion?: (id: string) => void;
  onAddFixed?: (name: string, type: string) => void;
  onAddCustom?: (type: string) => void;
  /** A recommended section pressed (opens the TemplateDialog). */
  onOpenTemplate?: (name: string) => void;
  onBuildCore?: () => void;
  onCloseCoreHint?: () => void;
  onCloseBanner?: () => void;
  /** Extra props for each question card (typing, delete, duplicate …); called with the question. */
  questionProps?: (q: BuilderQuestion) => Partial<QuestionCardProps>;
}

function CoreBanner({ onClose }: { onClose?: () => void }) {
  return (
    <div className="rounded-xl bg-primary-100 px-4 py-3 mb-4 flex items-start gap-3 relative fade-in">
      <span className="mt-0.5 text-grey-900"><Icon name="v:info" size={22} strokeWidth={1.6} /></span>
      <div className="leading-snug">
        <div className="text-base font-medium text-grey-1000">One application, reused across all programs</div>
        <div className="text-sm text-grey-700">Saved to every student's profile with the key questions all programs share. Edit or add questions anytime, and tailor it when you create a program.</div>
      </div>
      <button type="button" className="absolute top-3 right-3 text-grey-700 hover:text-grey-1000" aria-label="Dismiss" onClick={onClose}><Icon name="v:x" size={18} /></button>
    </div>
  );
}

function CoreHint({ onBuild, onClose }: { onBuild?: () => void; onClose?: () => void }) {
  return (
    <div className="rounded-xl bg-primary-100 px-4 py-3 mb-4 flex items-start gap-3 relative fade-in" data-core-hint>
      <span className="mt-0.5 text-primary-1000"><Icon name="v:layers" size={22} strokeWidth={1.6} /></span>
      <div className="leading-snug">
        <div className="text-base font-medium text-primary-1000">Set up your Core Application first</div>
        <div className="text-sm text-primary-1000">It holds the questions every program shares. Students answer them once in their profile, so here you only add what's specific to this program.</div>
        <button type="button" className="btn btn-p h-10 px-4 mt-3" onClick={onBuild}><Icon name="v:plus" size={16} strokeWidth={2} />Build Core Application</button>
      </div>
      <button type="button" className="absolute top-3 right-3 text-primary-1000" aria-label="Dismiss" onClick={onClose}><Icon name="v:x" size={18} /></button>
    </div>
  );
}

/** Application step of the program wizard and of the Core Application (`appBody`, `stepApp`, `coreApp`, `renderQs`): section navigator, questions with follow-ups (QuestionCard), empty states, and the Sections / Recommended Sections / Fixed Questions / Custom Questions panels. Body only, for the WizardFrame. */
export function ApplicationBuilder({
  context = 'program', sections, sectionIdx = 0, selectedQuestion, addedTemplates = [], fixedQuestions = LINKED_QUESTIONS, showCoreHint = false, showCoreBanner = false,
  onSectionNav, onSelectSection, onDeleteSection, onRenameSection, onAddSection, panelOpen, onPanelOpen, onSectionWhen, onSelectQuestion, onAddFixed, onAddCustom, onOpenTemplate, onBuildCore, onCloseCoreHint, onCloseBanner, questionProps,
}: ApplicationBuilderProps) {
  const acc = usePanelAccordion('Sections', panelOpen, onPanelOpen);
  const sec = sections[sectionIdx];
  const noSec = !sections.length;
  const hint: ReactNode = noSec ? <HintBox>Add a section first. Questions live inside sections.</HintBox> : null;
  const card = (q: BuilderQuestion, kids: BuilderQuestion[]) => {
    const counts = (q.answers ?? []).map((_, j) => kids.filter((k) => k.when === j).length);
    return (
      <QuestionCard
        key={q.id}
        {...q}
        child={!!q.parent}
        selected={q.id === selectedQuestion}
        followUps={q.parent ? 0 : kids.length}
        followUpCounts={counts}
        onSelect={() => onSelectQuestion?.(q.id)}
        {...questionProps?.(q)}
      />
    );
  };
  const renderQs = (s: BuilderSection) => {
    const ids = new Set(s.questions.map((q) => q.id));
    return s.questions.filter((q) => !q.parent || !ids.has(q.parent)).map((q) => {
      const kids = s.questions.filter((x) => x.parent === q.id);
      if (!kids.length) return card(q, kids);
      const groups = [...new Set(kids.map((k) => k.when ?? 0))].sort((a, b) => a - b);
      return (
        <Fragment key={q.id}>
          {card(q, kids)}
          <div className="ml-8 mb-3 -mt-1" data-fu-of={q.id}>
            {groups.map((g) => (
              <div key={g} className="pl-4 border-l-2 border-primary-200 pb-1">
                <div className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full bg-secondary-100 text-secondary-1100 text-xs font-medium mb-2" data-when>
                  <Icon name="v:chevR" size={12} />Shown when: {q.answers?.[g] || `Answer ${g + 1}`}{q.off?.[g] ? ' · hidden, option is off' : ''}
                </div>
                {kids.filter((k) => (k.when ?? 0) === g).map((k) => card(k, []))}
              </div>
            ))}
          </div>
        </Fragment>
      );
    });
  };
  const locked = sec?.badge === 'Core';
  const left = sec ? (
    <>
      <div className="h-12 rounded-xl bg-primary-100 flex items-center justify-between px-3 mb-3">
        <button type="button" className="p-1" aria-label="Previous section" onClick={() => onSectionNav?.(-1)}><Icon name="v:chevL" size={18} color="var(--c-primary-1000)" /></button>
        <span className="text-sm font-semibold text-grey-1000 flex items-center gap-2">
          <span className="px-1" data-slidet aria-label="Section name">{sec.name}</span>
          {sec.badge ? <span className="pill !h-6 !px-2 !text-[11px] bg-primary-50 text-grey-700">{sec.badge}</span> : null}
        </span>
        <button type="button" className="p-1" aria-label="Next section" onClick={() => onSectionNav?.(1)}><Icon name="v:chevR" size={18} color="var(--c-primary-1000)" /></button>
      </div>
      {context === 'program' && (
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mb-3 text-sm text-grey-700">
          <span className="inline-flex items-center gap-1.5"><Icon name="v:stages" size={18} color="var(--c-grey-700)" />Appears at</span>
          <button type="button" className={clsx('chip !h-9 !px-3', locked && 'opacity-60 cursor-not-allowed')} disabled={locked} title={locked ? 'Core sections always appear from the application start' : undefined} aria-haspopup={locked ? undefined : 'menu'} aria-expanded={locked ? undefined : false} onClick={onSectionWhen}>
            <span>{sec.stage || START_LABEL}</span>
            {locked ? null : <Icon name="v:chevD" size={16} />}
          </button>
          <span className="text-grey-600">{sec.stage ? 'Students see this section once they reach this stage.' : 'Students see this section from the start.'}</span>
        </div>
      )}
      {sec.questions.length ? renderQs(sec) : (
        <div className="wcard py-14 flex flex-col items-center gap-2 text-center fade-in">
          <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center"><Icon name="v:question" size={24} color="var(--c-primary-1000)" /></div>
          <div className="font-semibold text-grey-1000">No questions in this section</div>
          <div className="text-sm text-grey-600">Add a fixed or custom question from the panel on the right.</div>
        </div>
      )}
    </>
  ) : (
    <div className="wcard py-16 flex flex-col items-center gap-2 text-center fade-in">
      <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center"><Icon name="v:cardList" size={24} color="var(--c-primary-1000)" /></div>
      <div className="font-semibold text-lg text-grey-1000">No section of questions yet</div>
      <div className="text-sm text-grey-600 max-w-[420px]">{context === 'core' ? 'Add the questions every program shares.' : 'Add the questions students answer only for this program.'} Start with a section to group related questions.</div>
      <button type="button" className="btn btn-p h-11 px-4 mt-2" onClick={onAddSection}><Icon name="v:plus" size={16} strokeWidth={2} />Add Section</button>
      <div className="mt-5 text-xs text-grey-500">Or start from a recommended section</div>
      <div className="flex flex-wrap justify-center gap-2 mt-2 max-w-[560px]" data-tpl-chips>
        {RECOMMENDED_SECTIONS.map(([n]) => (
          <button key={n} type="button" className="chip !h-9 !px-3" onClick={() => onOpenTemplate?.(n)}><Icon name="v:plus" size={14} color="var(--c-primary-1000)" strokeWidth={2} />{n}</button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="p-4">
      {context === 'core' && showCoreBanner ? <CoreBanner onClose={onCloseBanner} /> : null}
      {context === 'program' && showCoreHint ? <CoreHint onBuild={onBuildCore} onClose={onCloseCoreHint} /> : null}
      <div className="flex gap-4 items-start">
        <div className="flex-1 min-w-0">{left}</div>
        <div className="w-[400px] shrink-0">
          <CollapsiblePanel title="Sections" {...acc.props('Sections')}>
            <AddRow icon="v:cardList" label="Add Section" onClick={onAddSection} />
            <div className="flex flex-col gap-3">
              {sections.map((s, i) => (
                <SortableListItem key={s.id} kind="sec" index={i} label={s.name} renamable badge={s.badge} stageTag={context === 'program' ? s.stage : undefined} selected={i === sectionIdx} deleteLabel="Delete section" onSelect={() => onSelectSection?.(i)} onDelete={() => onDeleteSection?.(i)} onRename={(n) => onRenameSection?.(i, n)} />
              ))}
            </div>
          </CollapsiblePanel>
          {/* searchable by section or question name */}
          <ListPanel
            title="Recommended Sections" tip={PANEL_TIPS['Recommended Sections']} {...acc.props('Recommended Sections')}
            items={RECOMMENDED_SECTIONS.map(([n, qs]) => ({
              label: `${n} · ${qs.join(' · ')}`,
              node: (
                <button type="button" className="w-full h-12 shrink-0 px-3 rounded-xl border border-primary-200 bg-white flex items-center gap-2 text-sm font-medium text-grey-900 hover:bg-primary-50 hover:border-primary-300 transition text-left" onClick={() => onOpenTemplate?.(n)}>
                  <span className="text-primary-1000"><Icon name="v:cardList" size={20} /></span>
                  <span className="flex-1 truncate">{n}</span>
                  <span className="text-xs text-grey-500 font-normal">{qs.length} questions</span>
                  {addedTemplates.includes(n) ? <span className="pill !h-5 !px-2 !text-[11px] bg-green-100 text-green-700">Added</span> : null}
                  <Icon name="v:chevR" size={16} color="var(--c-grey-600)" />
                </button>
              ),
            }))}
          />
          <ListPanel title="Fixed Questions" tip={PANEL_TIPS['Fixed Questions']} {...acc.props('Fixed Questions')} hint={hint} items={fixedQuestions.map(([l, i, t]) => ({ label: l, node: <AddRow icon={`v:${i}`} label={l} disabled={noSec} onClick={() => onAddFixed?.(l, t)} /> }))} />
          <ListPanel title="Custom Questions" tip={PANEL_TIPS['Custom Questions']} {...acc.props('Custom Questions')} hint={hint} items={QTYPES.map(([l, i]) => ({ label: l, node: <AddRow icon={`v:${i}`} label={l} disabled={noSec} onClick={() => onAddCustom?.(l)} /> }))} />
        </div>
      </div>
    </div>
  );
}
