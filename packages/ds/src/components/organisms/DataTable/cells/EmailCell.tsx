import { EditableField } from '@/components/molecules/EditableField';
import type { FieldCellProps } from './fieldCellProps';

export interface EmailCellProps extends FieldCellProps {
  /** E-mail address. Empty shows "—" and "+ Add" on hover. */
  value?: string;
  /** Text copied when the cell is clicked (the host shows the toast). */
  onCopy?: (text: string) => void;
}

/** E-mail column (prototype `fc(r,'email')`): click copies the address, the pen edits it. */
export function EmailCell({ value, ...rest }: EmailCellProps) {
  return <EditableField type="short" label="Email" value={value} copy {...rest} />;
}
