import { ledgerPillClass } from './ledger';

/** The ledger's status pill; `—` when there is no status. */
export function LedgerPill({ status, small = true }: { status: string; small?: boolean }) {
  return status ? <span className={ledgerPillClass(status, small)}>{status}</span> : <span className="text-grey-500">—</span>;
}
