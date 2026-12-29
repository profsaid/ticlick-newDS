import { VisaStatusCell } from '@/components/molecules/VisaStatusCell';
import { visaAction, visaStatus, visaSubLine, type VisaRecord } from '@/utils/visa';
import { visaCommand } from './VisaHost';

/** The Visa status cell of a Cultural Exchange table: a locked stage unlocks from here, anything else opens the side profile on its Visa Info card. */
export function CeVisaCell({ program, id, name, record, onOpen }: { program: string; id: string; name: string; record: VisaRecord; onOpen: () => void }) {
  return <VisaStatusCell status={visaStatus(record)} name={name} sub={visaSubLine(record) || undefined} subLabel={visaAction(record)?.label} onUnlock={() => visaCommand(program, id, 'unlock')} onOpen={onOpen} />;
}

type Cell = { k: string; [key: string]: unknown };
/** Replaces the extracted "Visa status" cells with the live record: `t` = status (cell text, Filter panel, Group by), `date` = the header filter's date. */
export function withVisa<T extends { cols: ReadonlyArray<{ label: string }>; rows: ReadonlyArray<{ id: string; cells: Cell[] }> }>(fx: T, records: Record<string, VisaRecord> | undefined): T {
  const i = fx.cols.findIndex((c) => c.label === 'Visa status');
  if (i < 0 || !records) return fx;
  return { ...fx, rows: fx.rows.map((r) => {
    const rec = records[r.id];
    if (!rec) return r;
    const cells = r.cells.slice();
    cells[i] = { k: 'visa', t: visaStatus(rec), date: visaAction(rec)?.date ?? '', record: rec };
    return { ...r, cells };
  }) };
}
