import { Icon } from '@/components/atoms/Icon';
import { EmptyState } from '@/components/molecules/EmptyState';
import { PillTabs } from '@/components/molecules/PillTabs';
import { DataTable } from '@/components/organisms/DataTable';
import type { DataTableColumn, TableRow } from '@/components/organisms/DataTable';
import { StatusCell } from '@/components/organisms/DataTable/cells';

export interface InvoiceRow extends TableRow {
  invoice: string;
  created: string;
  product: string;
  amount: string;
  balance: string;
  status: string;
}
const dash = <span className="text-grey-400">—</span>;
const txt = (v: string) => <span className="cell">{v}</span>;
const COLUMNS: DataTableColumn<InvoiceRow>[] = [
  { key: 'invoice', width: 220, icon: 'vx:note-text', label: 'Invoice', render: (r) => txt(r.invoice) },
  { key: 'created', width: 170, icon: 'vx:note-text', label: 'Created', render: (r) => txt(r.created) },
  { key: 'product', width: 188, icon: 'vx:note-text', label: 'Product Name', render: (r) => txt(r.product) },
  { key: 'amount', width: 172, icon: 'vx:note-text', label: 'Amount ($)', render: (r) => txt(r.amount) },
  { key: 'balance', width: 210, icon: 'vx:note-text', label: 'Balance Due ($)', render: (r) => txt(r.balance) },
  { key: 'labels', width: 170, icon: 'vx:note-text', label: 'Labels', render: () => dash },
  { key: 'status', width: 170, icon: 'vx:note-text', label: 'Status', render: (r) => <StatusCell value={r.status} />, text: (r) => r.status },
  { key: 'act', label: 'Actions', render: () => <button type="button" className="p-1 rounded hover:bg-primary-100" aria-label="View"><Icon name="v:eye" size={20} color="var(--c-grey-800)" /></button> },
];
export interface PaymentsTabProps {
  tab: 'Invoices' | 'Payments';
  onTabChange?: (tab: 'Invoices' | 'Payments') => void;
  invoices: InvoiceRow[];
  onAdd?: () => void;
}
const T = DataTable as unknown as <R extends TableRow>(p: React.ComponentProps<typeof DataTable<R>>) => JSX.Element;

/** Payments tab: Invoices / Payments pills; a card with Filter, Saved Views, Add and the bare invoice table, or the empty Payments state. */
export function PaymentsTab({ tab, onTabChange, invoices, onAdd }: PaymentsTabProps) {
  return (
    <>
      <PillTabs className="mb-4" tabs={[{ label: 'Invoices' }, { label: 'Payments' }]} value={tab} onChange={(v) => onTabChange?.(v as 'Invoices' | 'Payments')} />
      <div className="card !rounded-xl overflow-hidden">
        <div className="p-4 flex items-center gap-3">
          <button type="button" className="btn btn-w h-10 px-4"><Icon name="v:filterQ" size={18} color="var(--c-secondary-1000)" />Filter</button>
          <button type="button" className="btn btn-w h-10 px-4 !bg-primary-50"><Icon name="v:note" size={18} color="var(--c-primary-1000)" />Saved Views<Icon name="v:chevD" size={16} /></button>
          <button type="button" className="btn btn-p h-10 px-4 ml-auto" onClick={onAdd}><Icon name="v:plus" size={18} />Add</button>
        </div>
        {tab === 'Invoices' ? <T<InvoiceRow> variant="bare" columns={COLUMNS} rows={invoices} /> : <EmptyState title="No payments yet" description="Payments recorded against the invoices appear here." />}
      </div>
    </>
  );
}
