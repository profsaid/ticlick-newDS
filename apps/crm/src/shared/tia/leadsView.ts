import { useSyncExternalStore } from 'react';

/**
 * What the Leads page shows that Ask Tia reads and changes: the selected rows and the column filters.
 * The prototype keeps these in `S.sel.leads` and `S.colF.leads`; the app's table holds them inside the page, so this small store is the bridge
 * until the table state moves into the data layer (gap, step 3 of the v1.2.0 port).
 */
export interface LeadsView {
  selection: string[];
  filters: Record<string, string[]>;
}
let view: LeadsView = { selection: [], filters: {} };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const leadsView = {
  get: () => view,
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  setSelection(ids: (string | number)[]) { view = { ...view, selection: ids.map(String) }; emit(); },
  clearSelection() { if (view.selection.length) { view = { ...view, selection: [] }; emit(); } },
  setFilters(filters: Record<string, string[]>) { view = { ...view, filters }; emit(); },
  /** "Open in Leads with this filter": Status = `s` (or no status filter). */
  setStatusFilter(s: string | null) {
    const { status: _gone, ...rest } = view.filters;
    view = { ...view, filters: s ? { ...rest, status: [s] } : rest };
    emit();
  },
};
/** The Leads page's selection and filters (re-renders when Tia changes them). */
export const useLeadsView = (): LeadsView => useSyncExternalStore(leadsView.subscribe, leadsView.get);
