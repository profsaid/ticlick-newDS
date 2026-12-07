import { Avatar } from '@/components/atoms/Avatar';
import { EditableField } from '@/components/molecules/EditableField';
import type { FieldCellProps } from './fieldCellProps';

export interface AssigneeCellProps extends FieldCellProps {
  /** Assigned employee; empty shows "—" and "+ Add" on hover. */
  value?: string | null;
}

/** Assigned to (prototype `asgC` = `fc(r,'assigned')`): avatar + name, click opens the employee list (`AssigneeDropdown` has the menu). */
export function AssigneeCell({ value, ...rest }: AssigneeCellProps) {
  return <EditableField type="single" label="Assigned to" value={value} render={(v) => <><Avatar name={v} size={20} /><span className="cell">{v}</span></>} {...rest} />;
}
