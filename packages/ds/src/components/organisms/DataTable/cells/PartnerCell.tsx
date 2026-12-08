import { EditableField } from '@/components/molecules/EditableField';
import type { FieldCellProps } from './fieldCellProps';

export interface PartnerCellProps extends FieldCellProps {
  /** Partner company; empty shows "—" and "+ Add" on hover. */
  value?: string | null;
}

/** Initials tile of a partner (prototype `fcPrt`). */
export const PartnerTile = ({ name }: { name: string }) => (
  <span className="w-5 h-5 rounded-md bg-secondary-1000 text-grey-1000 text-[9px] font-semibold inline-flex items-center justify-center shrink-0">
    {name.split(' ').map((x) => x[0]).slice(0, 2).join('')}
  </span>
);

/** Partner column (prototype `prtC` = `fc(r,'partner')`): a 20 px initials tile and the company name. */
export function PartnerCell({ value, ...rest }: PartnerCellProps) {
  return <EditableField type="single" label="Partner" value={value} render={(v) => <><PartnerTile name={v} /><span className="cell">{v}</span></>} {...rest} />;
}
