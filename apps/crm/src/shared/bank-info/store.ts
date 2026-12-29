import { useSyncExternalStore } from 'react';
import { MAX, autoLabel, cName, def, ident, shown, ADR, FIN, WAL, type BankKey, type BankRec } from './rules';

/** Who owns the accounts on screen: the organization, the signed-in member, or a partner / sub-agent id. */
export type Owner = string;
/** Name used in the activity log (prototype `ME`). */
export const ME = 'Saeed gamal';
/** Partners and sub-agents with a profile page (prototype `PARTNERS`). */
export const PARTNERS: Record<string, { n: string; t: 'Partner' | 'Sub-agent'; e: string }> = {
  'travel-gates': { n: 'Travel Gates', t: 'Partner', e: 'travel@partner.example' },
  microsoft: { n: 'Microsoft', t: 'Partner', e: 'microsoft@partner.example' },
  'nile-edu': { n: 'Nile Edu', t: 'Sub-agent', e: 'nile@partner.example' },
};
export const ownerName = (o: Owner) => (o === 'org' ? 'Fawry' : o === 'me' ? ME : PARTNERS[o]?.n ?? o);

/** The sample data (`bank-info` resource). */
export interface BankSeed { accounts: Record<Owner, BankRec[]>; wallets: Record<Owner, BankRec[]> }
export type LogChange = [label: string, before: string, after: string];
export interface LogEntry { by: string; at: string; txt: string; ch: LogChange[] }

export interface BankState {
  rows: Record<Owner, BankRec[]>;
  wal: Record<Owner, BankRec[]>;
  log: Record<Owner, LogEntry[]>;
  /** `?bank=error` (and a retry clears it). */
  err: boolean;
  /** `?bank=noaccess` · `view` · else `edit`. */
  perm: 'edit' | 'view' | 'none';
  /** 0 = not shown yet, 1 = loading (450 ms), 2 = loaded: once for the session. */
  load: 0 | 1 | 2;
  /** The card that is open, with the owner whose page it is on. */
  open: { owner: Owner; id: string } | null;
  /** The chosen chip per page: `true` = E-Wallets. */
  tab: Partial<Record<Owner, boolean>>;
}

let ST: BankState | null = null;
let version = 0;
const subs = new Set<() => void>();
const emit = () => { version += 1; subs.forEach((f) => f()); };
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** The `?bank=` review state of the address (before the `#`): empty · error · view · noaccess · full. */
const stateOfUrl = () => new URLSearchParams(typeof location === 'undefined' ? '' : location.search).get('bank') || '';

/** Sets the store up from the sample data, once (prototype `S.bk`). */
export function initBank(seed: BankSeed) {
  if (ST) return;
  const Q = stateOfUrl();
  const owners = Object.keys(seed.accounts);
  const rows: Record<Owner, BankRec[]> = {}, wal: Record<Owner, BankRec[]> = {};
  owners.forEach((o) => { rows[o] = Q === 'empty' ? [] : structuredClone(seed.accounts[o]); wal[o] = Q === 'empty' ? [] : structuredClone(seed.wallets[o] ?? []); });
  if (Q === 'full') {
    for (let i = 3; i <= MAX; i += 1) wal.org.push({ ...wal.org[1], id: `WL${i}`, wname: `Sample Wallet ${i}`, num: `FWR-2045${i}` });
    for (let i = 4; i <= MAX; i += 1) rows.org.push({ ...seed.accounts.org[2], id: `BK${i}`, acc: `4009750-2 17${i}`, label: `First Sample Bank ${i} – USD` });
  }
  ST = { rows, wal, log: {}, err: Q === 'error', perm: Q === 'noaccess' ? 'none' : Q === 'view' ? 'view' : 'edit', load: 0, open: null, tab: {} };
  emit();
}
export const bankReady = () => !!ST;
const S = () => ST as BankState;

/** The store as React state: re-renders when anything changes. */
export function useBank(): BankState | null {
  useSyncExternalStore(subscribe, () => version);
  return ST;
}

/* ---------- reads (prototype `rows`, `live`, `byId`, `can`, `nm`) */
export const nm = (a: BankRec) => (a.w ? a.wname : a.label) ?? '';
export const list = (o: Owner, w?: boolean) => (w ? S().wal : S().rows)[o] ?? [];
export const live = (o: Owner, w?: boolean) => list(o, w).filter((a) => !a.arch).sort((a, b) => Number(!!b.def) - Number(!!a.def));
export const byId = (o: Owner, id: string) => [...list(o), ...list(o, true)].find((a) => a.id === id);
export const can = () => S().perm === 'edit';
/** An active record with the same identifier (and, for a wallet, the same wallet name): the "Already saved as …" warning. */
export const dupOf = (o: Owner, f: BankRec) => { const i = ident(f).v; return i ? live(o, !!f.w).find((a) => a.id !== f.id && ident(a).v === i && (!f.w || (a.wname ?? '').trim().toLowerCase() === (f.wname ?? '').trim().toLowerCase())) : undefined; };

/* ---------- writes */
/** Takes a copy of the owner's accounts, wallets and log; calling the result puts them back (the Undo of a change). */
export const snap = (o: Owner) => {
  const b = S().rows[o].map((a) => ({ ...a })), w = S().wal[o].map((a) => ({ ...a })), l = [...(S().log[o] ?? [])];
  return () => { S().rows[o] = b; S().wal[o] = w; S().log[o] = l; emit(); };
};
export const touch = () => emit();
export const setTab = (o: Owner, wallet: boolean) => { S().tab[o] = wallet; S().open = null; emit(); };
export const setOpen = (o: Owner, id: string | null) => { S().open = id ? { owner: o, id } : null; emit(); };
export const retry = () => { S().err = false; S().load = 0; emit(); };
export const startLoad = () => { if (!S().load) { S().load = 1; emit(); setTimeout(() => { S().load = 2; emit(); }, 450); } };
export const rowsOf = (o: Owner, w?: boolean) => list(o, w);

/** Two or more active accounts of the same bank and currency are numbered: "National Bank of Egypt – EGP 1", "… 2" (20 Dec, Saeed: no Rename). */
export const relabel = (o: Owner) => {
  const L = S().rows[o].filter((a) => !a.arch), g: Record<string, BankRec[]> = {};
  L.forEach((a) => { const k = `${(a.bank || '').trim().toLowerCase()}|${a.cur}`; (g[k] = g[k] || []).push(a); });
  Object.values(g).forEach((G) => { const base = autoLabel({ bank: G[0].bank || '', cur: G[0].cur }); G.forEach((a, i) => { a.label = G.length > 1 ? `${base} ${i + 1}` : base; }); });
};

/* ---------- activity log: user, time and before / after per field for every change (spec: required) */
const lname = (k: BankKey | 'logoN', cc?: string) => (k === 'cc' ? 'Bank country' : (def(k as BankKey, cc) || { label: ({ alias: 'Alias', acc: 'Account Number', logoN: 'Logo' } as Record<string, string>)[k] || k }).label);
const lval = (k: BankKey | 'logoN', a: BankRec) => (k === 'cc' ? cName(a.cc) : k === 'portal' ? (a.portal ? 'On' : 'Off') : (shown(k as BankKey, a) || (a[k as BankKey] as string | undefined) || ''));
export const log = (o: Owner, txt: string, ch: LogChange[] = []) => {
  (S().log[o] ??= []).unshift({ by: ME, at: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), txt, ch });
};
/** Per field, the value before and after (only the fields that changed). */
export const diff = (a: BankRec, b: BankRec): LogChange[] =>
  ((b.w ? [...WAL, 'logoN', 'portal'] : [...FIN, ...ADR, 'label', 'portal']) as Array<BankKey | 'logoN'>)
    .filter((k) => (k === 'portal' ? !!a[k] !== !!b[k] : String(a[k as BankKey] ?? '') !== String(b[k as BankKey] ?? '')))
    .map((k) => [k === 'portal' ? 'Show in Student Portal' : lname(k, b.cc), lval(k, a), lval(k, b)] as LogChange);

