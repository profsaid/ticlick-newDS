import { useEffect, useSyncExternalStore } from 'react';
import type { RowId, TableFilters } from '@/components/organisms/DataTable';

/**
 * State of the Leads table that Ask Tia reads and sets: which rows are chosen (for the "Ask Tia about these" pill and "Summarize these / Assign them")
 * and the column filters (Tia's "Open in Leads with this filter"). A feature never imports another feature, so the Leads page and Ask Tia meet here.
 * Filters stay when you leave Leads and come back (the prototype's `S.colF` did the same); the selection is cleared when the page unmounts.
 */
interface LeadsTableState { selection: RowId[]; filters: TableFilters }
let state: LeadsTableState = { selection: [], filters: {} };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const getLeadsTable = () => state;
export function setLeadsTable(patch: Partial<LeadsTableState>) { state = { ...state, ...patch }; emit(); }
/** Read-only view for Ask Tia. */
export const useLeadsTableState = () => useSyncExternalStore(subscribe, getLeadsTable);

/** For the Leads page: controlled selection and filters for its DataTable. */
export function useLeadsTable() {
  const s = useSyncExternalStore(subscribe, getLeadsTable);
  useEffect(() => () => setLeadsTable({ selection: [] }), []);
  return {
    selection: s.selection,
    filters: s.filters,
    onSelectionChange: (selection: RowId[]) => setLeadsTable({ selection }),
    onFiltersChange: (filters: TableFilters) => setLeadsTable({ filters }),
  };
}
