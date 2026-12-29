import { useMemo } from 'react';
import { useResource, type ResourceKey } from '@crm/data';
import { useRecEdits } from '@crm/shared/table/fc';
import type { TableFixture } from '@crm/shared/table/cells';

type Row = TableFixture['rows'][number];
const cell = (r: Row, i: number) => r.cells[i] as unknown as { t?: string };

/** The tab counts and the three stat cards of Schools / Majors, counted over the rows that are left (prototype `S.T.schools`, `S.T.majors`: a deleted row leaves both pages). */
export function useCatalogCounts() {
  const schools = useResource('sa_schools' satisfies ResourceKey).data as unknown as TableFixture | undefined;
  const majors = useResource('sa_majors' satisfies ResourceKey).data as unknown as TableFixture | undefined;
  const goneS = useRecEdits('rm:#sa/schools');
  const goneM = useRecEdits('rm:#sa/majors');
  return useMemo(() => {
    const left = (schools?.rows ?? []).filter((r) => !goneS[String(r.id)]?.gone);
    const m = (majors?.rows ?? []).filter((r) => !goneM[String(r.id)]?.gone).length;
    const at = (label: string) => schools?.cols.findIndex((c) => c.label === label) ?? -1;
    const stats = [left.filter((r) => cell(r, at('Status'))?.t === 'Connected').length, new Set(left.map((r) => cell(r, at('Country'))?.t)).size, m];
    return { schools: left.length, majors: m, stats };
  }, [schools, majors, goneS, goneM]);
}
