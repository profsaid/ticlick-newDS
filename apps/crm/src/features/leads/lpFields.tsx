import { useState } from 'react';
import { EditableField, type FieldType } from '@/components/molecules/EditableField';
import { FieldEditor } from '@/components/molecules/FieldEditor';
import { PhoneEditor } from '@/components/molecules/PhoneEditor';
import { toast } from '@crm/shared/toast/toast';

/** One field of the lead profile's Application sections in edit mode (prototype `lpSection` → `fc(R, key)`). */
export type LpKind = 'short' | 'email' | 'phone' | 'date' | 'dd' | 'country';
export interface LpFieldDef { k: string; label: string; kind: LpKind; options?: string[] }

/** Types that get the "<Field> updated" toast with Undo (prototype `fcSet`: single, multi, date, country, num, phone). */
const TOASTED: LpKind[] = ['phone', 'date', 'dd', 'country'];

/**
 * The field's editor cell: the same editors as the tables (short text, e-mail rule, phone, date of birth, dropdown, country).
 * `onSave` stores the value and returns its undo; the log line follows `lpFcLog`.
 */
export function LpField({ def, value, onSave, onLog }: { def: LpFieldDef; value: string; onSave: (v: string) => () => void; onLog: (line: string) => void }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const type: FieldType = def.kind === 'email' ? 'short' : def.kind;
  const save = (v: string) => {
    setAnchor(null);
    if (v === value) return;
    const undo = onSave(v);
    onLog(def.kind === 'phone' ? `updated ${def.label}` : v ? `changed ${def.label} to ${v}` : `cleared ${def.label}`);
    if (TOASTED.includes(def.kind)) toast(`${def.label} updated`, undo);
  };
  const shown = def.kind === 'date' && value ? fmt(value) : value;
  return (
    <>
      <EditableField type={type} label={def.label} value={shown} options={def.options} editing={!!anchor} onOpen={(el) => setAnchor(el)} />
      {anchor && def.kind === 'phone' ? <PhoneEditor label={def.label} value={value || null} anchor={anchor} onSave={(x) => save(x ? `${x[0] ?? ''} ${x[1]}`.trim() : '')} onCancel={() => setAnchor(null)} /> : null}
      {anchor && def.kind !== 'phone' ? (
        <FieldEditor anchor={anchor} label={def.label} value={value} onCancel={() => setAnchor(null)} onSave={(x) => save(String(x ?? ''))}
          {...(def.kind === 'email' ? { type: 'short' as const, required: true, validate: (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) || 'Enter a valid email, like name@mail.com' }
            : def.kind === 'short' ? { type: 'short' as const, required: def.k === 'lname', max: def.k === 'lname' ? 80 : 60 }
              : def.kind === 'date' ? { type: 'date' as const, age: true, hint: 'Date of birth' }
                : def.kind === 'dd' ? { type: 'dd' as const, options: def.options ?? [], search: false }
                  : { type: 'country' as const })} />
      ) : null}
    </>
  );
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = (v: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return v; const d = new Date(`${v}T00:00`); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
