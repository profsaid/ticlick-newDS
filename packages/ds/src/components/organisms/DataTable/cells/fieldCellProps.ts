import type { EditableFieldProps } from '@/components/molecules/EditableField';

/** What every editable cell passes through to `EditableField`. */
export type FieldCellProps = Pick<EditableFieldProps, 'onOpen' | 'editing' | 'saved' | 'className'>;
