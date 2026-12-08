import { useState } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { FieldEditor } from '@/components/molecules/FieldEditor';

/** The employees of the prototype's "Assigned to" list (`FC_DEF.assigned.opts`). */
export const ASSIGNEES = ['Mohamed Saeed', 'Ahmad Al-Mashaikh', 'Saad Mohamed', 'Aya Alaa', 'Ehab Mutaweaa'];

export interface AssigneeDropdownProps {
  /** Assigned employee. Empty shows "Unassigned" in grey. */
  value?: string | null;
  /** Employees to choose from. Default `ASSIGNEES`. */
  options?: string[];
  /** The menu is open. Uncontrolled when omitted (click toggles). */
  open?: boolean;
  /** Opened from the start (stories). */
  defaultOpen?: boolean;
  /** Draw the menu in the page flow under the trigger instead of floating (stories, docs). */
  inline?: boolean;
  /** Picked an employee, or `null` for "Unassigned". */
  onChange?: (value: string | null) => void;
  /** Menu opened or closed. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * Assigned to, as used in the side profile (prototype `.pv-asg` around `fc(r,'assigned')`): avatar + name + chevron, no border;
 * the menu has search, an "Unassigned" row first and a tick on the current person. One dropdown for every table cell and the side profile.
 */
export function AssigneeDropdown({ value, options = ASSIGNEES, open: openProp, defaultOpen = false, inline, onChange, onOpenChange, className }: AssigneeDropdownProps) {
  const [inner, setInner] = useState(defaultOpen);
  const [cell, setCell] = useState<HTMLDivElement | null>(null);
  const open = openProp ?? inner;
  const set = (o: boolean) => { setInner(o); onOpenChange?.(o); };
  return (
    <div data-v1="" style={{ display: 'contents' }}>
      <span className={clsx('pv-asg', className)}>
        <div
          ref={setCell}
          className={clsx('fc fc-single', open && 'fc-on')}
          data-fc="Assigned to"
          tabIndex={0}
          role="button"
          aria-label="Edit Assigned to"
          aria-haspopup="listbox"
          onClick={() => set(!open)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); set(!open); } }}
        >
          {value ? <span className="fc-v"><Avatar name={value} size={20} /><span className="cell">{value}</span></span> : <span className="fc-v text-grey-600 font-medium">Unassigned</span>}
          <span className="fc-aff"><Icon name="v:chevD" size={16} /></span>
        </div>
      </span>
      {open && (inline || cell) ? (
        <FieldEditor
          type="single"
          label="Assigned to"
          value={value ?? null}
          options={options}
          search
          noneLabel="Unassigned"
          searchPlaceholder="Search employees…"
          width={250}
          inline={inline}
          anchor={cell}
          renderOption={(o) => <><Avatar name={o} size={22} /><span className="flex-1 text-left truncate">{o}</span></>}
          onSave={(v) => { onChange?.(v === '' ? null : (v as string | null)); set(false); }}
          onCancel={() => set(false)}
        />
      ) : null}
    </div>
  );
}
