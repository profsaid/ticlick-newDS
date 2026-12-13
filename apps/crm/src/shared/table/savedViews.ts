import { useSyncExternalStore } from 'react';
import type { TableFilters } from '@/components/organisms/DataTable';

/** A view saved in this session: the filters and grouping of one table (prototype `S.views`). */
export interface StoredView { id: string; table: string; name: string; shared: boolean; filters: TableFilters; groupBy: string | null; isDefault: boolean }

/** Saved views survive a reload (the prototype keeps `S.views` in `localStorage`); the chosen view per table does not. */
const KEY = 'ticlick.views.v2';
const load = (): StoredView[] => {
  try { const a = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(a) ? a.filter((v) => v && typeof v.id === 'string' && typeof v.table === 'string' && typeof v.name === 'string') : []; } catch { return []; }
};
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(views)); } catch { /* storage blocked */ } };
let views: StoredView[] = typeof window === 'undefined' ? [] : load();
let on: Record<string, string | null> = {};
let snap = { views, on };
const listeners = new Set<() => void>();
const emit = () => { store(); snap = { views, on }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
let seq = views.reduce((m, v) => Math.max(m, Number(v.id.slice(1)) || 0), 0);

/** The table a page's views belong to: its route (the prototype keys them per page). */
export const tableKey = () => (typeof window === 'undefined' ? '' : window.location.hash.replace(/^#\/?/, '').split('?')[0]);

export const savedViews = {
  add: (v: Omit<StoredView, 'id'>) => {
    const id = `v${++seq}`;
    views = [...views.map((x) => (v.isDefault && x.table === v.table ? { ...x, isDefault: false } : x)), { ...v, id }];
    on = { ...on, [v.table]: id }; emit(); return id;
  },
  update: (id: string, patch: Partial<StoredView>) => { views = views.map((x) => (x.id === id ? { ...x, ...patch } : x)); emit(); },
  remove: (id: string) => { const t = views.find((x) => x.id === id)?.table; views = views.filter((x) => x.id !== id); if (t && on[t] === id) on = { ...on, [t]: null }; emit(); },
  use: (table: string, id: string | null) => { on = { ...on, [table]: id }; emit(); },
};

export const useSavedViews = (table: string) => {
  const s = useSyncExternalStore(subscribe, () => snap);
  return { views: s.views.filter((v) => v.table === table), currentId: s.on[table] ?? null };
};
