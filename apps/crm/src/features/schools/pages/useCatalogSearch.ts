import { useMemo, useState } from 'react';
import type { TableFixture } from '@crm/shared/table/cells';

type C = Record<string, unknown> | undefined;
const t = (v: unknown) => String(v ?? '').toLowerCase();

/** The prototype's `tRows(key, null, fields)` search on the catalog tables: a row stays when one of the picked cell texts contains the query. */
export function useCatalogSearch(fixture: TableFixture | undefined, pick: (cells: C[]) => unknown[], keep?: (cells: C[]) => boolean) {
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!fixture || (!q && !keep)) return fixture;
    return { ...fixture, rows: fixture.rows.filter((r) => (!keep || keep(r.cells as C[])) && (!q || pick(r.cells as C[]).some((v) => t(v).includes(q)))) } as unknown as TableFixture;
  }, [fixture, query, pick, keep]);
  return { query, setQuery, shown };
}
