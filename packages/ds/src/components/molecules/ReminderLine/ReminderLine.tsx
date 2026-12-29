import { Icon } from '@/components/atoms/Icon';
import { REM_ICONS, remColors, remNice, remWhen, type Reminder } from '@/utils/reminders';

export interface ReminderLineProps {
  reminder: Reminder;
  /** Type of the rule the reminder belongs to; none for a stage reminder. */
  ruleType?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

/** One reminder, in its channel's colour (prototype `remLine`): name · channel · when · rule type, Edit and Delete. */
export function ReminderLine({ reminder: r, ruleType, onEdit, onDelete }: ReminderLineProps) {
  const [bg, border, ink] = remColors(r.ch);
  return (
    <div className="h-11 rounded-xl border pl-3 pr-1 flex items-center gap-2 text-sm" style={{ background: bg, borderColor: border }} data-rem-line data-ch={r.ch}>
      <span style={{ color: ink }}><Icon name={REM_ICONS[r.ch] ?? 'vx:sms'} size={18} /></span>
      <span className="flex-1 min-w-0 truncate text-grey-900">
        <b className="font-medium">{remNice(r.name || r.tpl) || 'Reminder'}</b>{' '}
        <span className="text-grey-600">· {r.ch} · {remWhen(r, ruleType)}{ruleType ? ` · ${ruleType}` : ''}</span>
      </span>
      <button type="button" className="iconbtn !w-9 !h-9 !border-0" aria-label="Edit reminder" data-tip="Edit" onClick={(e) => { e.stopPropagation(); onEdit?.(); }}><Icon name="v:edit" size={16} /></button>
      <button type="button" className="iconbtn !w-9 !h-9 !border-0" aria-label="Delete reminder" data-tip="Delete" onClick={(e) => { e.stopPropagation(); onDelete?.(); }}><Icon name="v:trash" size={16} /></button>
    </div>
  );
}
