import { EditableField, NEU } from '@/components/molecules/EditableField';
import { LEAD_ST } from '@/components/molecules/EditableField/fieldSamples';
import { STATUS_TONES, Tag } from '@/components/atoms/Tag';
import type { FieldCellProps } from './fieldCellProps';

export interface StatusCellProps extends FieldCellProps {
  /** Status wording. */
  value?: string;
  /** `tag` = the coloured status tag of a table (`stC`: Active, Draft, Closed, Pending, Approved, Paid, Overdue …) · `editable` = the lead Status dropdown cell (`fc(r,'status')`, grey tag). */
  variant?: 'tag' | 'editable';
}

/** Status column cell. `tag` uses the prototype's status palette (`SST`), unknown wording is grey. */
export function StatusCell({ value, variant = 'tag', ...rest }: StatusCellProps) {
  if (variant === 'editable') {
    return <EditableField type="single" label="Status" value={value} options={LEAD_ST} cls={Object.fromEntries(LEAD_ST.map((s) => [s, NEU]))} {...rest} />;
  }
  return <Tag tone={STATUS_TONES[value ?? ''] ?? 'grey'} className={rest.className}>{value}</Tag>;
}
