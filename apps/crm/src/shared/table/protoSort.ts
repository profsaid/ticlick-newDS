import type { DataTableColumn } from '@/components/organisms/DataTable';
import { cellText, type FixtureTableRow } from './cells';

/* What each column sorts by, as the prototype has it (`applyRows`: `String(record[column key])`, ties keep the table's order). A column whose key the record does not carry
 * sorts nothing; a few sort the record's own value, not what the cell shows. */
const SAME_FOR_ALL: Record<string, string[]> = {
  'page:tracker': ['Applications Status', 'Participant status', 'Program Start & End Date', 'Destination flight', 'Return flight'],
  'page:all-participants': ['Date of Birth', 'Payments', 'Destination flight', 'Return flight'],
  'page:applications': ['Age', 'Applications Age', 'Destination flight', 'Return flight'],
  'page:placements': ['State', 'City', 'Country', 'Start date', 'End date', 'Destination flight', 'Return flight', 'Wage', 'Rent', 'Assigned placements'],
  'page:sa/tracker': ['Application deadline', 'Added', 'Status'],
};
type Raw = (r: FixtureTableRow, i: number) => string;
const days = (t: string) => (/^Today/.test(t) ? '0' : /^Yesterday/.test(t) ? '1' : (/^(\d+) days?/.exec(t)?.[1] ?? t));
const RECORD: Record<string, Record<string, Raw>> = {
  'page:tracker': { Invoice: (r) => (r as { pay?: string }).pay ?? 'null', 'Last update': (r, i) => days(cellText(r.cells[i])) },
  /* the record's invoice state follows its number (`CA<n>`, see the Invoices filter) */
  'page:all-participants': { Invoice: (r) => (Number(String(r.id).replace(/\D/g, '')) % 3 === 0 ? 'Open' : 'Partially Paid') },
};

export function protoSort(table: string, columns: DataTableColumn<FixtureTableRow>[]): DataTableColumn<FixtureTableRow>[] {
  const same = SAME_FOR_ALL[table], raw = RECORD[table];
  if (!same && !raw) return columns;
  return columns.map((c) => {
    const title = c.title ?? '';
    if (same?.includes(title)) return { ...c, sortValue: () => '' };
    const get = raw?.[title]; const i = Number(c.key.slice(1));
    return get ? { ...c, sortValue: (r: FixtureTableRow) => get(r, i) } : c;
  });
}
