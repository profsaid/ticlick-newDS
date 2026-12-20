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
}

/** Stages step of the program wizard (`stepStages`): stage navigator, content editor, optional document / video, rules and reminders (RuleCard), with the Content and Stages panels on the right. Body only, for the WizardFrame. */
export function StagesBuilder({ stages, stageIdx = 0, rules = [], panelOpen, onPanelOpen, onStageNav, onSelectStage, onDeleteStage, onAddStage, onAddRule, onAddReminder, onStageName, onDesc, onPickFile }: StagesBuilderProps) {
  const st = stages[stageIdx];
  const none = !stages.length;
  const acc = usePanelAccordion(none ? 'Stages' : 'Content', panelOpen, onPanelOpen);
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
            <button type="button" className="btn btn-p h-12 px-4 mt-2" onClick={onAddStage}><Icon name="v:plus" size={16} strokeWidth={2} />Add Stage</button>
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
