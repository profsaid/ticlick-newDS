import { useMemo, useState } from 'react';
import type { TableFixture } from '@crm/shared/table/cells';

type C = Record<string, unknown> | undefined;
const t = (v: unknown) => String(v ?? '').toLowerCase();

/** The prototype's `tRows(key, null, fields)` search on the catalog tables: a row stays when one of the picked cell texts contains the query. */
export function useCatalogSearch(fixture: TableFixture | undefined, pick: (cells: C[]) => unknown[]) {
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!fixture || !q) return fixture;
    return { ...fixture, rows: fixture.rows.filter((r) => pick(r.cells as C[]).some((v) => t(v).includes(q))) } as unknown as TableFixture;
  }, [fixture, query, pick]);
  return { query, setQuery, shown };
}
