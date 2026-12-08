import { EditableField } from '@/components/molecules/EditableField';
import type { PhoneValue } from '@/components/molecules/PhoneEditor';
import type { FieldCellProps } from './fieldCellProps';

export interface PhoneCellProps extends FieldCellProps {
  /** `[dial code, number]`, or a string. Empty shows "—" and "+ Add" on hover. */
  value?: PhoneValue | string | null;
  /** Field name: "Phone Number" or "Whatsapp Number". */
  label?: string;
  /** Text copied when the cell is clicked (the host shows the toast). */
  onCopy?: (text: string) => void;
}

/** Phone column (prototype `fc(r,'phone')`): flag, code and number. Click copies, the pen edits (`PhoneEditor`). */
export function PhoneCell({ value, label = 'Phone Number', ...rest }: PhoneCellProps) {
  return <EditableField type="phone" label={label} value={value as PhoneValue | string | null} {...rest} />;
}
