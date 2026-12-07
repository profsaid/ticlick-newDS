import { useState } from 'react';
import { Avatar } from '@/components/atoms/Avatar';
import { Checkbox } from '@/components/atoms/Checkbox';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';
import { UaInput } from '@/components/organisms/AddPaymentDrawer';

export interface InvoiceItem {
  /** Item name. */
  n: string;
  /** Quantity, as typed. */
  q: string;
  /** Amount in USD, as typed. */
  a: string;
}

export type DiscountType = '%' | '$';

export interface InvoiceValues {
  /** Invoice date `yyyy-mm-dd`. */
  invoiceDate: string;
  /** Due date `yyyy-mm-dd`. */
  dueDate: string;
  items: InvoiceItem[];
  /** Discount as typed. */
  discount: string;
  discountType: DiscountType;
  /** "Send an email to the customer". */
  email: boolean;
}

/** Field errors: `idate`, `due`, `items` (the message under the table) and per row `n0`, `q0`, `a0` … (red outline). */
export type InvoiceErrors = Record<string, string | number | undefined>;

export interface CreateInvoiceDrawerProps {
  /** Customer: name and e-mail ("No email" when empty). */
  customer: { name: string; email?: string };
  /** Values at the start. Default: today, due in 30 days, no products. */
  values?: Partial<InvoiceValues>;
  /** Today and today + 30 days as `yyyy-mm-dd` (the default dates). */
  today?: string;
  due?: string;
  /** Errors at the start (stories: a failed Confirm). */
  errors?: InvoiceErrors;
  /** Confirm pressed and the form is valid. `total` is the rounded total in USD. */
  onConfirm?: (v: InvoiceValues & { total: number }) => void;
  /** Cancel, close (x), Esc, backdrop. */
  onClose?: () => void;
  open?: boolean;
  motion?: 'auto' | 'none';
  inline?: boolean;
  inlineHeight?: number;
}

const num = (v: string) => { const n = parseFloat(v); return Number.isFinite(n) && n > 0 ? n : 0; };
const usd = (n: number) => `${(Math.round(n * 100) / 100).toLocaleString('en-US')} USD`;

/** Prototype `invDlg(r)` (6 Dec) — "Create Invoice" drawer, same fields as the live system: customer, invoice / due date, products (item, quantity, amount), discount (% or $), sub total / discount / total, "Send an email to the customer". Built on `DrawerDialog`. */
export function CreateInvoiceDrawer({ customer, values, today = '', due = '', errors, onConfirm, onClose, open, motion, inline, inlineHeight }: CreateInvoiceDrawerProps) {
  const [st, setSt] = useState<InvoiceValues>({ invoiceDate: today, dueDate: due, items: [], discount: '', discountType: '%', email: false, ...values });
  const [err, setErr] = useState<InvoiceErrors>(errors ?? {});
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const sub = st.items.reduce((t, x) => t + num(x.q) * num(x.a), 0);
  const off = (() => { const d = num(st.discount); return Math.min(sub, st.discountType === '%' ? (sub * Math.min(d, 100)) / 100 : d); })();
  const tot = Math.max(0, sub - off);
  const setItem = (j: number, f: keyof InvoiceItem, v: string) => setSt((s) => ({ ...s, items: s.items.map((x, k) => (k === j ? { ...x, [f]: v } : x)) }));

  const confirm = () => {
    const e: InvoiceErrors = {};
    if (!st.invoiceDate) e.idate = 'Pick the invoice date.';
    if (!st.dueDate) e.due = 'Pick the due date.'; else if (st.invoiceDate && st.dueDate < st.invoiceDate) e.due = 'The due date is before the invoice date.';
    if (!st.items.length) e.items = 'Add at least one product.';
    st.items.forEach((x, j) => { if (!x.n.trim()) e[`n${j}`] = 1; if (!(num(x.q) >= 1)) e[`q${j}`] = 1; if (!(num(x.a) > 0)) e[`a${j}`] = 1; });
    if (st.items.length && Object.keys(e).some((k) => /^[nqa]\d/.test(k))) e.items = 'Fill the item name, a quantity of 1 or more and an amount for every product.';
    setErr(e);
    if (Object.keys(e).length) return;
    onConfirm?.({ ...st, total: Math.round(tot) });
  };

  const dateF = (k: 'invoiceDate' | 'dueDate', ek: 'idate' | 'due', label: string) => (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-grey-900">{label}</span>
      <div className="relative">
        <UaInput type="date" className="!pr-10" value={st[k]} aria-label={label} aria-invalid={err[ek] ? true : undefined} onChange={(e) => { setSt({ ...st, [k]: e.target.value }); setErr({ ...err, [ek]: undefined }); }} />
        {st[k] ? <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 iconbtn !w-6 !h-6 !rounded-full" aria-label={`Clear ${label}`} onClick={() => setSt({ ...st, [k]: '' })}><Icon name="v:x" size={12} /></button> : null}
      </div>
      {err[ek] ? <span className="text-xs text-red-600" role="alert">{err[ek]}</span> : null}
    </div>
  );

  return (
    <>
      <DrawerDialog
        title="Create Invoice"
        open={open}
        motion={motion}
        inline={inline}
        inlineHeight={inlineHeight}
        onClose={onClose}
        actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Confirm', variant: 'primary', onClick: confirm }]}
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-grey-900">Customer</span>
            <div className="rounded-xl border border-primary-200 p-3 flex items-center gap-3">
              <Avatar name={customer.name} size={40} />
              <div className="min-w-0">
                <div className="text-sm font-medium text-grey-1000 truncate">{customer.name}</div>
                <div className="text-xs text-grey-600 truncate inline-flex items-center gap-1"><Icon name="v:mail" size={14} color="var(--c-grey-600)" />{customer.email || 'No email'}</div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">{dateF('invoiceDate', 'idate', 'Invoice Date')}{dateF('dueDate', 'due', 'Due Date')}</div>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-grey-900">Products <span className="text-red-600">*</span></span>
            <div className="inv-tbl" style={err.items ? { borderColor: 'var(--c-red-600)' } : undefined}>
              <div className="ih"><span>Items</span><span>Quantity</span><span>Amount</span><span /></div>
              {st.items.map((x, j) => (
                <div className="ir" key={j}>
                  <input value={x.n} placeholder="Item name" aria-label={`Item ${j + 1} name`} aria-invalid={err[`n${j}`] ? true : undefined} onChange={(e) => setItem(j, 'n', e.target.value)} />
                  <input type="number" min={1} step={1} value={x.q} className="tnum border-l border-primary-200" aria-label={`Item ${j + 1} quantity`} aria-invalid={err[`q${j}`] ? true : undefined} onChange={(e) => setItem(j, 'q', e.target.value)} />
                  <input type="number" min={0} step={1} value={x.a} placeholder="0" className="tnum border-l border-primary-200" aria-label={`Item ${j + 1} amount in USD`} aria-invalid={err[`a${j}`] ? true : undefined} onChange={(e) => setItem(j, 'a', e.target.value)} />
                  <button type="button" className="iconbtn !w-7 !h-7 !rounded-md mx-auto" aria-label={`Remove item ${j + 1}`} onClick={() => setSt({ ...st, items: st.items.filter((_, k) => k !== j) })}><Icon name="v:trash" size={14} /></button>
                </div>
              ))}
              <div className="border-t border-primary-200 bg-primary-50/40">
                <button type="button" className="h-11 px-3 inline-flex items-center gap-2 text-sm font-medium text-primary-1000 hover:underline" onClick={() => { setSt({ ...st, items: [...st.items, { n: '', q: '1', a: '' }] }); setErr({ ...err, items: undefined }); }}>
                  <Icon name="v:plus" size={16} color="var(--c-primary-1000)" />Add product
                </button>
              </div>
            </div>
            {err.items ? <span className="text-xs text-red-600" role="alert">{err.items}</span> : null}
          </div>
          <div className="inv-sum">
            <div><span className="text-grey-800">Sub Total</span><span className="tnum text-grey-1000">{usd(sub)}</span></div>
            <div>
              <span className="text-grey-800">Discount</span>
              <span className="flex items-center gap-3">
                <span className="flex items-stretch h-10 rounded-xl border border-primary-200 overflow-hidden">
                  <input type="number" min={0} value={st.discount} className="w-20 border-0 px-3 text-sm tnum focus:ring-0" aria-label="Discount" onChange={(e) => setSt({ ...st, discount: e.target.value })} />
                  <button type="button" className="px-3 border-l border-primary-200 text-sm inline-flex items-center gap-1 hover:bg-primary-50" aria-haspopup="menu" aria-label={`Discount type: ${st.discountType === '%' ? 'percent' : 'amount'}`} onClick={(e) => setMenu(e.currentTarget)}>
                    {st.discountType}<Icon name="v:chevD" size={14} />
                  </button>
                </span>
                <span className="tnum text-grey-800 w-24 text-right">-{usd(off)}</span>
              </span>
            </div>
            <div className="bg-primary-50"><span className="text-base font-semibold text-grey-1000">Total</span><span className="tnum text-base font-semibold text-grey-1000">{usd(tot)}</span></div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-grey-900 cursor-pointer"><Checkbox checked={st.email} onChange={(e) => setSt({ ...st, email: e.target.checked })} />Send an email to the customer</label>
        </div>
      </DrawerDialog>
      {menu ? <DropdownMenu anchor={menu} items={['%', '$']} current={st.discountType} field="discount type" onClose={() => setMenu(null)} onPick={(v) => setSt({ ...st, discountType: v as DiscountType })} /> : null}
    </>
  );
}
