import { EditableField } from '@/components/molecules/EditableField';
import { LABELS } from '@/components/molecules/EditableField/fieldSamples';
import type { FieldCellProps } from './fieldCellProps';

export interface LabelsCellProps extends FieldCellProps {
  /** Label names. One shows, "+n" for the rest. Empty shows "—". */
  value?: string[];
  /** Colour classes by label name. Default: the prototype's six labels. */
  colors?: Record<string, string>;
}

/** Labels column (prototype `lblC` = `fc(r,'labels')`): label chips in their own colours, one then "+n". */
export function LabelsCell({ value, colors, ...rest }: LabelsCellProps) {
  const map = colors ?? Object.fromEntries(LABELS);
  return <EditableField type="multi" label="Labels" value={value} pill={(l) => map[l] ?? 'bg-grey-100 text-grey-700'} oneTag {...rest} />;
}
