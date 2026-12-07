import type { ComponentProps } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { Avatar } from '@/components/atoms/Avatar';
import { PillTabs } from '@/components/molecules/PillTabs';
import { TaskRow } from '@/components/molecules/TaskRow';

/** A note as the profile tab draws it: author, date and text. */
export interface NotesTabNote { id: string; author: string; at: string; text: string }
export type NotesTabTask = ComponentProps<typeof TaskRow> & { id: string };
export interface NotesTasksTabProps {
  /** Selected pill. */
  tab: 'Notes' | 'Tasks';
  onTabChange?: (tab: 'Notes' | 'Tasks') => void;
  notes: NotesTabNote[];
  tasks: NotesTabTask[];
  onAdd?: () => void;
}

/** Notes and Tasks tab (`notesTasks`): Notes / Tasks pills, Add, then note cards or `TaskRow`s. */
export function NotesTasksTab({ tab, onTabChange, notes, tasks, onAdd }: NotesTasksTabProps) {
  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <PillTabs tabs={[{ label: 'Notes' }, { label: 'Tasks' }]} value={tab} onChange={(v) => onTabChange?.(v as 'Notes' | 'Tasks')} />
        <button type="button" className="btn btn-p h-10 px-4 ml-auto !text-sm" onClick={onAdd}><Icon name="v:plus" size={16} />Add</button>
      </div>
      <div className="flex flex-col gap-3">
        {tab === 'Notes' ? notes.map((n) => (
          <div key={n.id} className="card !rounded-xl p-4 fade-in">
            <div className="flex items-center gap-2 text-sm"><Avatar name={n.author} size={28} /><span className="font-medium text-grey-1000">{n.author}</span><span className="text-grey-500">·</span><span className="text-grey-600">{n.at}</span></div>
            <p className="text-sm text-grey-900 mt-2">{n.text}</p>
          </div>
        )) : tasks.map(({ id, ...t }) => <TaskRow key={id} {...t} />)}
      </div>
    </>
  );
}
