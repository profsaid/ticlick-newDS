import { EditableField, NEU } from '@/components/molecules/EditableField';
import type { FieldCellProps } from './fieldCellProps';

export interface ProgramsCellProps extends FieldCellProps {
  /** Programs; the table shows one tag and "+n" (T-003), hover lists them all. Empty shows "—". */
  value?: string[];
}

/** Programs column (prototype `fc(r,'prog')` in a table): first program as a grey tag, "+n" for the rest, the tooltip lists every program. */
export function ProgramsCell({ value, ...rest }: ProgramsCellProps) {
  return <EditableField type="multi" label="Programs" value={value} pill={() => NEU} oneTag {...rest} />;
}
