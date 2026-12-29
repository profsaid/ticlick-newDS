import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { AddRow } from '@/components/molecules/AddRow';
import { CollapsiblePanel, usePanelAccordion } from '@/components/molecules/CollapsiblePanel';
import { HintBox } from '@/components/molecules/HintBox';
import { RichTextEditor } from '@/components/molecules/RichTextEditor';
import { RuleCard, type RuleCardProps } from '@/components/molecules/RuleCard';
import { SortableListItem } from '@/components/molecules/SortableListItem';

export { HintBox };

export interface BuilderStage {
  id: string;
  name: string;
  /** Description HTML. */
  desc?: string;
  /** Name of the attached document (shown in "Add documents"). */
  docName?: string;
  /** Name of the attached video. */
  videoName?: string;
  /** Hidden in this program (fixed stages). */
  hidden?: boolean;
}

export interface StagesBuilderProps {
  stages: BuilderStage[];
  /** Index of the stage being edited. */
  stageIdx?: number;
  /** Rules and reminders of the current stage. */
  rules?: RuleCardProps[];
  /** Open side panel (accordion). `undefined` = none chosen yet ("Content" is open, or "Stages" when there is no stage), `null` = all closed. Omit with `onPanelOpen` for an uncontrolled accordion. */
  panelOpen?: string | null;
  onPanelOpen?: (title: string | null) => void;
  onStageNav?: (delta: -1 | 1) => void;
  onSelectStage?: (index: number) => void;
  onDeleteStage?: (index: number) => void;
  onAddStage?: () => void;
  onAddRule?: () => void;
  onAddReminder?: () => void;
  onStageName?: (name: string) => void;
  onDesc?: (html: string) => void;
  /** "Add documents" / "Add onboarding video" pressed. */
  onPickFile?: (kind: 'docName' | 'videoName') => void;
  /** Study Abroad: the stages are fixed (no name, content or add / delete); some can be hidden. */
  fixed?: {
    /** Cards of the current stage (stage actions, rules, reminders). */
    cards: ReactNode[];
    /** The line above the Stages list. */
    note: string;
    /** Icon name of each stage. */
    icon: (s: BuilderStage) => string;
    /** Name as used in "hide" controls, or `null` when the stage is always shown. */
    hideName: (s: BuilderStage) => string | null;
    onToggleHidden: (index: number) => void;
  };
}

/** Stages step of the program wizard (`stepStages`): stage navigator, content editor, optional document / video, rules and reminders (RuleCard), with the Content and Stages panels on the right. Body only, for the WizardFrame. */
export function StagesBuilder({ stages, stageIdx = 0, rules = [], panelOpen, onPanelOpen, onStageNav, onSelectStage, onDeleteStage, onAddStage, onAddRule, onAddReminder, onStageName, onDesc, onPickFile, fixed }: StagesBuilderProps) {
  const st = stages[stageIdx];
  const none = !stages.length;
  const acc = usePanelAccordion(none || fixed ? 'Stages' : 'Content', panelOpen, onPanelOpen);
  const optional = (kind: 'docName' | 'videoName', icon: string, title: string, fallback: string) => (
    <label className="h-14 rounded-xl border border-primary-200 px-3 flex items-center gap-3 cursor-pointer hover:bg-primary-50 transition" onClick={(e) => { e.preventDefault(); onPickFile?.(kind); }}>
      <span className="w-9 h-9 rounded-lg bg-primary-100 flex items-center justify-center"><Icon name={icon} size={20} color="var(--c-grey-700)" /></span>
      <span className="flex-1 min-w-0 text-sm leading-tight">
        <span className="block font-medium text-grey-900">{title}</span>
        <span className="block text-grey-600 truncate">{st?.[kind] || fallback}</span>
      </span>
      {st?.[kind] ? <Icon name="v:check" size={18} color="var(--c-green-500)" strokeWidth={2} /> : <Icon name="v:plus" size={18} color="var(--c-primary-1000)" />}
    </label>
  );
  if (fixed && st) return <FixedStages stages={stages} stageIdx={stageIdx} fixed={fixed} acc={acc} onStageNav={onStageNav} onSelectStage={onSelectStage} onAddRule={onAddRule} onAddReminder={onAddReminder} />;
  return (
    <div className="p-4 pt-4 flex gap-4 items-start">
      <div className="flex-1 min-w-0">
        {st ? (
          <>
            <div className="h-12 rounded-xl bg-primary-100 flex items-center justify-between px-3 mb-3">
              <button type="button" className="p-1" aria-label="Previous stage" onClick={() => onStageNav?.(-1)}><Icon name="v:chevL" size={18} color="var(--c-primary-1000)" /></button>
              <span key={st.id} className="text-sm font-semibold text-grey-1000 outline-none px-2 rounded focus:bg-white" contentEditable suppressContentEditableWarning spellCheck={false} aria-label="Stage name" data-slidet onBlur={(e) => onStageName?.(e.currentTarget.textContent ?? '')}>{st.name}</span>
              <button type="button" className="p-1" aria-label="Next stage" onClick={() => onStageNav?.(1)}><Icon name="v:chevR" size={18} color="var(--c-primary-1000)" /></button>
            </div>
            <div className="wcard p-4 mb-4">
              <div className="text-sm text-grey-600 mb-3">Stage Content</div>
              <RichTextEditor key={st.id} label="Description" max={350} placeholder="e.g Up on the north Mediterranean coastline is Alexandria, with more pleasant temperatures and low r…" value={st.desc ?? ''} onChange={onDesc} />
              <div className="h-px bg-primary-200 my-4" />
              <div className="text-sm text-grey-600 mb-3">Optional Content</div>
              <div className="grid grid-cols-2 gap-3">
                {optional('docName', 'v:file', 'Add documents', 'PDF, DOCX, XLSX or CSV')}
                {optional('videoName', 'v:video', 'Add onboarding video', 'MP4 or MOV, max 50 MB')}
              </div>
            </div>
            {rules.map((r, k) => <RuleCard key={r['data-key'] ?? k} {...r} />)}
          </>
        ) : (
          <div className="wcard py-16 flex flex-col items-center gap-2 text-center">
            <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center"><Icon name="v:layers" size={24} color="var(--c-primary-1000)" /></div>
            <div className="font-semibold text-grey-1000">No stages yet</div>
            <div className="text-sm text-grey-600 max-w-[420px]">Stages are the steps your participants go through in this program. Add your first stage to start building the journey.</div>
            <button type="button" className="btn btn-p h-11 px-4 mt-2" onClick={onAddStage}><Icon name="v:plus" size={16} strokeWidth={2} />Add Stage</button>
          </div>
        )}
      </div>
      <div className="w-[400px] shrink-0">
        <CollapsiblePanel title="Content" {...acc.props('Content')}>
          {none ? <HintBox>Add a stage first. Rules and reminders belong to a stage.</HintBox> : null}
          <AddRow icon="v:ruleF" label="Add Rule" disabled={none} onClick={onAddRule} />
          <AddRow icon="v:remF" label="Add Reminder" disabled={none} onClick={onAddReminder} />
        </CollapsiblePanel>
        <CollapsiblePanel title="Stages" {...acc.props('Stages')}>
          <AddRow icon="v:stages" label="Add Stage" onClick={onAddStage} />
          <div className="flex flex-col gap-3">
            {stages.map((s, i) => (
              <SortableListItem key={s.id} kind="stage" index={i} label={s.name} selected={i === stageIdx} deleteLabel="Delete stage" onSelect={() => onSelectStage?.(i)} onDelete={() => onDeleteStage?.(i)} />
            ))}
          </div>
        </CollapsiblePanel>
      </div>
    </div>
  );
}

const Empty = ({ icon, title, text, children }: { icon: string; title: string; text: string; children?: ReactNode }) => (
  <div className="wcard py-12 flex flex-col items-center gap-2 text-center">
    <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center"><Icon name={icon} size={24} color="var(--c-primary-1000)" /></div>
    <div className="font-semibold text-grey-1000">{title}</div>
    <div className="text-sm text-grey-600 max-w-[420px]">{text}</div>
    {children}
  </div>
);
const FixedTag = () => (
  <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-primary-100 text-primary-1000 text-xs font-medium shrink-0" title="Fixed: type is locked" data-fixed-tag>
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>Fixed
  </span>
);

/** `stepStagesSA`: the Study Abroad stages. */
function FixedStages({ stages, stageIdx = 0, fixed, acc, onStageNav, onSelectStage, onAddRule, onAddReminder }: Pick<StagesBuilderProps, 'stages' | 'stageIdx' | 'onStageNav' | 'onSelectStage' | 'onAddRule' | 'onAddReminder'> & { fixed: NonNullable<StagesBuilderProps['fixed']>; acc: ReturnType<typeof usePanelAccordion> }) {
  const st = stages[stageIdx];
  const content = acc.props('Content');
  return (
    <div className="p-4 pt-4 flex gap-4 items-start">
      <div className="flex-1 min-w-0">
        <div className="h-12 rounded-xl bg-primary-100 flex items-center justify-between px-3 mb-3">
          <button type="button" className="p-1" aria-label="Previous stage" onClick={() => onStageNav?.(-1)}><Icon name="v:chevL" size={18} color="var(--c-primary-1000)" /></button>
          <span className="text-sm font-semibold text-grey-1000 px-2 flex items-center gap-2" data-slidet aria-label="Stage name">{st.name}{st.hidden ? <span className="pill !h-6 !px-2 !text-[11px] bg-grey-100 text-grey-700">Hidden</span> : null}</span>
          <button type="button" className="p-1" aria-label="Next stage" onClick={() => onStageNav?.(1)}><Icon name="v:chevR" size={18} color="var(--c-primary-1000)" /></button>
        </div>
        {st.hidden ? (
          <Empty icon="v:eyeOff" title={`${fixed.hideName(st) ?? st.name} is hidden in this program`} text="Students and admins will not see this stage. Show it again to edit its rules and reminders.">
            <button type="button" className="btn btn-w h-10 px-4 mt-2" onClick={() => fixed.onToggleHidden(stageIdx)}><Icon name="v:eye" size={16} />Show stage</button>
          </Empty>
        ) : fixed.cards.length ? fixed.cards : <Empty icon="v:layers" title={`No rules or reminders in ${st.name}`} text="Add a rule or a reminder from the panel on the right." />}
      </div>
      <div className="w-[400px] shrink-0">
        <CollapsiblePanel title="Content" {...content} {...(st.hidden ? { open: false } : null)}>
          <AddRow icon="v:ruleF" label="Add Rule" disabled={!!st.hidden} onClick={onAddRule} />
          <AddRow icon="v:remF" label="Add Reminder" disabled={!!st.hidden} onClick={onAddReminder} />
        </CollapsiblePanel>
        <CollapsiblePanel title="Stages" {...acc.props('Stages')}>
          <div className="rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-grey-700 mb-3">{fixed.note}</div>
          <div className="flex flex-col gap-3">
            {stages.map((s, i) => {
              const hide = fixed.hideName(s);
              return (
                <div key={s.id} className={clsx('h-11 rounded-xl border bg-white flex items-center px-3 gap-2 text-sm cursor-pointer transition', i === stageIdx ? 'border-secondary-1000 ring-1 ring-secondary-1000/20' : 'border-primary-200 hover:bg-primary-50', s.hidden && 'opacity-60')} onClick={() => onSelectStage?.(i)}>
                  <span className="w-5 text-xs text-grey-500 tnum">{i + 1}</span>
                  <span className="shrink-0 inline-flex" aria-hidden="true"><Icon name={fixed.icon(s)} size={18} color="var(--c-grey-800)" /></span>
                  <span className="flex-1 truncate text-grey-800">{s.name}</span>
                  {hide ? (
                    <button type="button" className={clsx('inline-flex items-center gap-1 h-8 px-2 rounded-lg text-xs font-medium', s.hidden ? 'bg-grey-100 text-grey-700' : 'text-primary-1000 hover:bg-primary-100')} aria-pressed={!!s.hidden} aria-label={`${s.hidden ? 'Show' : 'Hide'} ${hide}`} onClick={(e) => { e.stopPropagation(); fixed.onToggleHidden(i); }}>
                      <Icon name={s.hidden ? 'v:eyeOff' : 'v:eye'} size={16} />{s.hidden ? 'Hidden' : 'Hide'}
                    </button>
                  ) : <FixedTag />}
                </div>
              );
            })}
          </div>
        </CollapsiblePanel>
      </div>
    </div>
  );
}
