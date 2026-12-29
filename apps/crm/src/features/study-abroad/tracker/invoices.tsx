/**
 * The commission invoice flow of the Tracker (prototype `saInvDlg` with "Send to", `saPayDlg`, "Edit payment", `saVoidInv`, `paidDlg`, `saAskDone`,
 * Restore / Remove payment): create the invoices of a plan, record payments, void and restore, move to Completed. Every change leaves an Undo toast.
 * Popups keep the side profile they were opened from (`saves: false`), so the log shows the change.
 */
import { useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { Modal } from '@/components/molecules/Modal';
import { MoneyInput } from '@/components/molecules/MoneyInput';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';
import { UaField, UaGrid, UaInput, UaNote, UaOptions } from '@/components/organisms/AddPaymentDrawer/UaForm';
import { toast } from '@crm/shared/toast/toast';
import { apply } from './apply';
import { allClosed, date, money, moneyR, payList, planOf, planText, today, type Invoice, type Plan, type SaRec } from './model';

const METHODS = ['Bank transfer', 'Card', 'Cash', 'Other'];
const VOID_WHY = ['Student left the university', 'University refused to pay', 'Other'];
const copy = <T,>(o: T): T => JSON.parse(JSON.stringify(o)) as T;
const Req = () => <> <span className="text-red-600" aria-hidden="true">*</span></>;
const field = 'flex flex-col gap-1.5 text-sm font-medium text-grey-900';
const Err = ({ children }: { children: string }) => (children ? <div className="text-xs text-red-600 -mt-2" role="alert">{children}</div> : null);

function Receipt({ value, onPick }: { value: string; onPick: (v: string) => void }) {
  return (
    <label className="h-11 w-full rounded-xl border border-dashed border-primary-300 bg-primary-30 px-3 text-sm text-grey-700 text-left inline-flex items-center gap-2 cursor-pointer">
      <Icon name="v:paperclip" size={16} /><span className="truncate">{value || 'Attach receipt'}</span>
      <input type="file" className="sr-only" onChange={(e) => onPick(e.target.files?.[0]?.name ?? '')} />
    </label>
  );
}

/* ---------- the changes */
/** After payments change: paid / unpaid again, and a Completed application with an open invoice goes back to Commission (`recalc`). */
function recalc(r: SaRec, x: Invoice) {
  const s = (x.pays ?? []).reduce((t, p) => t + (+p.a || 0), 0);
  x.paidAmt = s;
  if (s >= x.amt - 0.001) { x.paid = 1; x.paidOn = (x.pays ?? []).map((p) => p.on).sort().pop() || x.paidOn || today(); } else { x.paid = 0; x.paidOn = ''; }
  if (r.pst === 'Completed' && !allClosed(r)) Object.assign(r, { pst: 'Active', stg: 'Commission', comSt: 'Invoice sent' });
}
export function removePayment(program: string, r: SaRec, no: string, k: number) {
  const p = payList(r.invs!.find((i) => i.no === no)!)[k];
  if (!p) return;
  apply(program, r, (n) => {
    const x = n.invs!.find((i) => i.no === no)!;
    x.pays = copy(payList(x)); x.pays.splice(k, 1); recalc(n, x); n.upd = 'Just now';
  }, `Payment of ${money(r, p.a)} removed from ${no}`);
}
export function restoreInvoice(program: string, r: SaRec, no: string) {
  apply(program, r, (n) => {
    delete n.invs!.find((i) => i.no === no)!.void;
    if (n.pst === 'Completed') Object.assign(n, { pst: 'Active', stg: 'Commission', comSt: 'Invoice sent' });
    n.upd = 'Just now';
  }, `${no} restored`);
}

/* ---------- Create invoice */
type Contact = { name: string; pos: string; email: string };
const CT_N = [['Anna Weber', 'International Office Manager'], ['Lukas Schmidt', 'Admissions Officer'], ['Sofia Rossi', 'Finance & Partnerships'], ['James Carter', 'Agent Relations Coordinator'], ['Mia Fischer', 'Accounts Receivable'], ['Omar Haddad', 'Recruitment Manager'], ['Emma Laurent', 'International Admissions Lead']];
const CONTACTS = new Map<string, Contact[]>([['Technical University of Munich', [{ name: 'Saeed Gamal', pos: 'International Office Manager', email: 'saeed@tum.de' }]]]);
const domain = (n: string) => { const w = n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, '').split(' ').filter((x) => x && !['of', 'the', 'and', 'for', 'de', 'la'].includes(x)); return `${w.length > 2 ? w.map((x) => x[0]).join('') : w.join('-')}.edu`; };
/** 2–3 sample contacts per school, as if from the Schools & Programs catalog. */
function contactsOf(school: string): Contact[] {
  if (!CONTACTS.has(school)) {
    let h = 0; for (const c of school) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    CONTACTS.set(school, Array.from({ length: 2 + (h % 2) }, (_, i) => { const [name, pos] = CT_N[(h + i * 3) % CT_N.length]; return { name, pos, email: `${name.split(' ')[0].toLowerCase()}.${name.split(' ')[1].toLowerCase()}@${domain(school)}` }; }));
  }
  return CONTACTS.get(school)!;
}

/* the prototype writes these dates in UTC (`uaIso`), so east of Greenwich they land a day earlier: copied */
const addYears = (iso: string, y: number) => { const d = new Date(`${iso}T00:00`); d.setFullYear(d.getFullYear() + y); return d.toISOString().slice(0, 10); };
const addDays = (iso: string, n: number) => { const d = new Date(`${iso || today()}T00:00`); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const yearAmount = (r: SaRec, p: Plan, v: number | string) => (p.type === 'fixed' ? +v || 0 : (+r.tuition || 0) * (+v || 0) / 100);

export function CreateInvoice({ program, r, onClose }: { program: string; r: SaRec; onClose: () => void }) {
  const [plan, setPlan] = useState<Plan>(() => copy(r.comPlan ?? planOf(r)));
  const [mail, setMail] = useState(true);
  const list = contactsOf(r.school);
  const [to, setTo] = useState(() => r.invTo ?? (list.length ? 0 : -1));
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', pos: '', email: '' });
  const [formErr, setFormErr] = useState('');
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const join = r.enr || today();
  const pmo = (n: number) => (plan.type === 'fixed' && plan.cur ? plan.cur + Math.round(+n || 0).toLocaleString('en-US') : moneyR(r, n));
  const setYear = (i: number, k: 'v' | 'd' | 'u', v: string) => setPlan({ ...plan, years: plan.years.map((y, j) => (j === i ? { ...y, [k]: v } : y)) });
  const contact = list[to];
  const n = plan.years.length;
  const addContact = () => {
    const name = form.name.trim(), email = form.email.trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) return setFormErr(!name ? 'Enter the contact name' : 'Enter a valid email');
    list.push({ name, pos: form.pos.trim(), email }); setTo(list.length - 1); setAdding(false); setForm({ name: '', pos: '', email: '' }); setFormErr('');
    toast(`Contact added to ${r.school}`);
  };
  const run = () => {
    if (plan.type === 'none') { apply(program, r, { comPlan: plan, plan, pst: 'Completed', ss: '', upd: 'Just now' }, `${r.name}: no commission — Completed`); onClose(); return; }
    const bad = plan.years.findIndex((y) => !(+y.v > 0) || (plan.type === 'percent' && +y.v > 100));
    if (bad > -1) { toast(plan.type === 'percent' && +plan.years[bad].v > 100 ? `Year ${bad + 1}: enter 0–100%` : `Enter the ${plan.type === 'fixed' ? 'amount' : 'percentage'} for year ${bad + 1}`); return; }
    const invs: Invoice[] = plan.years.map((y, i) => {
      const d = y.d || addYears(join, i);
      return { cur: plan.type === 'fixed' && plan.cur ? plan.cur : r.cur, no: `INV-${String(r.id).replace(/\D/g, '').slice(-4)}-${i + 1}`, y: i + 1, amt: Math.round(yearAmount(r, plan, y.v)), d, u: y.u || addDays(d, 30), paid: 0 };
    });
    apply(program, r, { comPlan: plan, plan, planTxt: planText({ ...r, plan }), invs, invTo: to, ss: 'Waiting payment', comSt: 'Invoice sent', com: invs.reduce((a, x) => a + x.amt, 0), upd: 'Just now' },
      `${invs.length} invoice${invs.length > 1 ? 's' : ''} created for ${r.school}${mail ? ' · email sent' : ''}`);
    onClose();
  };
  const types: Record<string, Plan['type']> = { '% of tuition fee': 'percent', 'Fixed amount': 'fixed', 'No commission': 'none' };
  const typeName = Object.keys(types).find((k) => types[k] === plan.type)!;
  return (
    <DrawerDialog title="Create Invoice" onClose={onClose}
      actions={[{ label: plan.type === 'none' ? 'Confirm and mark as completed' : `Create ${n} invoice${n > 1 ? 's' : ''}`, variant: 'primary', className: 'w-full justify-center', onClick: run }]}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-grey-900">Customer</span>
          <div className="rounded-xl border border-primary-200 p-3 flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-primary-50 border border-primary-100 grid place-items-center shrink-0"><Icon name="v:building" size={18} color="var(--c-primary-1000)" /></span>
            <div className="min-w-0"><div className="text-sm font-medium text-grey-1000 truncate">{r.school}</div><div className="text-xs text-grey-600 truncate">Commission for {r.name} · {r.major}</div></div>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-grey-900">Send to</span>
          {adding ? (
            <div className="rounded-xl bg-primary-50 p-3 flex flex-col gap-3">
              <span className="text-sm font-semibold text-grey-1000">New contact · {r.school}</span>
              <UaGrid>
                <UaField label="Name *"><UaInput value={form.name} placeholder="Enter the contact name" onChange={(e) => setForm({ ...form, name: e.target.value })} /></UaField>
                <UaField label="Position"><UaInput value={form.pos} placeholder="e.g. Finance Officer" onChange={(e) => setForm({ ...form, pos: e.target.value })} /></UaField>
              </UaGrid>
              <UaField label="Email *"><UaInput type="email" value={form.email} placeholder="name@university.edu" onChange={(e) => setForm({ ...form, email: e.target.value })} /></UaField>
              {formErr ? <span className="text-xs text-red-600" role="alert">{formErr}</span> : null}
              <div className="flex justify-end gap-2"><button type="button" className="btn btn-w h-9 px-4 !text-sm" onClick={() => setAdding(false)}>Cancel</button><button type="button" className="btn btn-p h-9 px-4 !text-sm" onClick={addContact}>Add contact</button></div>
            </div>
          ) : (
            <button type="button" className={clsx('w-full rounded-xl border p-3 flex items-center gap-3 text-left hover:border-primary-1000', contact ? 'border-primary-200' : 'border-red-200 bg-red-50')} aria-haspopup="listbox" aria-label="Send to" onClick={(e) => setMenu(e.currentTarget)}>
              <span className={clsx('w-10 h-10 rounded-lg border grid place-items-center shrink-0', contact ? 'bg-primary-50 border-primary-100' : 'bg-white border-red-100')}><Icon name="vx:sms" size={18} color={contact ? '#5B31AA' : '#E02424'} /></span>
              <span className="min-w-0 flex-1">{contact ? <><span className="block text-sm font-medium text-grey-1000 truncate">{contact.name || contact.email}</span><span className="block text-xs text-grey-600 truncate">{contact.email}</span></>
                : <><span className="block text-sm font-medium text-red-600">{list.length ? 'Choose a contact' : 'No contact for this school'}</span><span className="block text-xs text-grey-600">{list.length ? 'Pick who receives the invoice' : 'Create a contact to send the invoice'}</span></>}</span>
              <Icon name="v:chevD" size={16} color="var(--c-grey-800)" />
            </button>
          )}
          {menu ? <DropdownMenu anchor={menu} open fit search field="contacts" items={[...list.map((c) => ({ label: c.name || c.email, sub: c.email })), { label: '+ Create new contact' }]} current={contact?.name} onClose={() => setMenu(null)}
            onPick={(_l, i) => { setMenu(null); if (i === list.length) setAdding(true); else setTo(i); }} /> : null}
        </div>
        <div className="flex flex-col gap-3">
          <div className={field}><span>Commission type</span><UaOptions values={Object.keys(types)} value={typeName} onPick={(v) => setPlan({ ...plan, type: types[v], years: types[v] !== 'none' && !plan.years.length ? [{ v: '' }] : plan.years })} /></div>
          {plan.type === 'none' ? null : (
            <>
              <div className="flex flex-col gap-1 mt-1"><span className="text-sm font-semibold text-grey-1000">Commission per year</span><span className="text-xs text-grey-600">The school pays you one invoice for each year the student studies. Set how much each year and when it is invoiced.</span></div>
              <div className="flex flex-col gap-2">
                {plan.years.map((y, i) => {
                  const d = y.d || addYears(join, i), over = plan.type === 'percent' && +y.v > 100;
                  return (
                    <div key={i} className="rounded-xl bg-primary-50 p-3.5 flex flex-col gap-3">
                      <div className="flex items-center justify-between"><span className="text-sm font-semibold text-grey-1000">Year {i + 1}</span><button type="button" className="iconbtn !w-8 !h-8 !rounded-lg" disabled={n < 2} aria-label={`Remove year ${i + 1}`} onClick={() => setPlan({ ...plan, years: plan.years.filter((_, j) => j !== i) })}><Icon name="v:trash" size={14} /></button></div>
                      <div className="grid grid-cols-2 gap-3 items-start">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-sm font-medium text-grey-900">{plan.type === 'percent' ? '% of tuition fee' : 'Commission amount'}</span>
                          {plan.type === 'percent' ? (
                            <span className={clsx('flex items-stretch h-11 rounded-xl border border-primary-200 bg-white overflow-hidden focus-within:border-primary-1000', over && '!border-red-600')}>
                              <input type="number" min="0" max="100" step="any" value={y.v} className="flex-1 min-w-0 border-0 px-3 text-sm tnum focus:ring-0 focus:outline-none" aria-label={`Year ${i + 1} percentage of tuition fee`} onChange={(e) => setYear(i, 'v', e.target.value)} />
                              <span className="px-3 grid place-items-center text-sm font-medium text-grey-700 bg-primary-50 border-l border-primary-200">%</span>
                            </span>
                          ) : <MoneyInput value={String(y.v)} label={`Year ${i + 1} commission amount`} placeholder="" currency={plan.cur || r.cur} onCurrency={(c) => setPlan({ ...plan, cur: c })} onChange={(v) => setYear(i, 'v', v)} />}
                          {over ? <span className="text-xs text-red-600" role="alert">Enter 0–100%</span> : null}
                          {plan.type === 'percent' && +r.tuition ? <span className="text-xs text-grey-600">of the yearly tuition {money(r, +r.tuition)}</span> : null}
                        </div>
                        <div className="flex flex-col gap-1.5"><span className="text-sm font-medium text-grey-900">Invoice amount</span><span className="h-11 px-3 rounded-xl bg-white border border-primary-100 flex items-center text-sm font-semibold tnum text-grey-1000">{pmo(yearAmount(r, plan, y.v))}</span></div>
                      </div>
                      <UaGrid>
                        <UaField label="Invoice date"><UaInput type="date" value={d} aria-label={`Year ${i + 1} invoice date`} onChange={(e) => setYear(i, 'd', e.target.value)} /></UaField>
                        <div className="flex flex-col gap-1.5"><UaField label="Due date"><UaInput type="date" value={y.u || addDays(d, 30)} aria-label={`Year ${i + 1} due date`} onChange={(e) => setYear(i, 'u', e.target.value)} /></UaField><span className="text-xs text-grey-600">30 days after the invoice date</span></div>
                      </UaGrid>
                    </div>
                  );
                })}
              </div>
              <button type="button" className="h-10 self-start px-1 inline-flex items-center gap-2 text-sm font-medium text-primary-1000 hover:underline" onClick={() => setPlan({ ...plan, years: [...plan.years, { v: plan.years[n - 1]?.v || '' }] })}><Icon name="v:plus" size={16} color="var(--c-primary-1000)" />Add year</button>
              <div className="flex items-center justify-between text-sm border-t border-primary-100 pt-3"><span className="text-grey-700">Total commission ({n} year{n > 1 ? 's' : ''})</span><b className="tnum text-grey-1000">{pmo(plan.years.reduce((a, y) => a + yearAmount(r, plan, y.v), 0))}</b></div>
            </>
          )}
        </div>
        <UaNote>{plan.type === 'none' ? <>No commission: the application becomes <b>Completed</b>.</> : n > 1 ? `One invoice is created for each year, with its own dates. The application becomes Completed when all ${n} are paid.` : 'The application becomes Completed when the invoice is paid.'}</UaNote>
        {plan.type === 'none' ? null : <label className="inline-flex items-center gap-2 text-sm text-grey-900 cursor-pointer"><input type="checkbox" className="ck" checked={mail} onChange={(e) => setMail(e.target.checked)} />Send an email to the customer</label>}
      </div>
    </DrawerDialog>
  );
}

/* ---------- payments */
const lab = (r: SaRec, x: Invoice) => `Year ${x.y} · ${x.no} · ${money(r, x.amt)} · due ${date(x.u)}`;

/** Add payment (`saPayDlg`). `onDone` = every invoice is now paid or voided. */
export function AddPayment({ program, r, invoice, onClose, onDone }: { program: string; r: SaRec; invoice?: string; onClose: () => void; onDone: () => void }) {
  const open = (r.invs ?? []).filter((x) => !x.paid && !x.void);
  const [sel, setSel] = useState(() => (invoice && open.some((x) => x.no === invoice) ? invoice : open[0].no));
  const x = open.find((i) => i.no === sel)!;
  const paid = x.paidAmt ?? 0, left = x.amt - paid;
  const [amount, setAmount] = useState(() => String(left));
  const [cur, setCur] = useState(r.cur || '$');
  const [on, setOn] = useState(today()), [method, setMethod] = useState('Bank transfer'), [note, setNote] = useState(''), [file, setFile] = useState(''), [error, setError] = useState('');
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const save = () => {
    const a = +amount;
    if (!(a > 0)) return setError('Enter an amount above 0');
    if (a > left + 0.001) return setError(`The amount is more than the ${money(r, left)} remaining`);
    let done = false;
    apply(program, r, (n) => {
      const y = n.invs!.find((i) => i.no === sel)!;
      y.pays = [...(y.pays ?? []), { a, on, pm: method, note, file, cur }];
      y.paidAmt = (y.paidAmt ?? 0) + a;
      if (y.paidAmt >= y.amt - 0.001) Object.assign(y, { paid: 1, paidOn: on });
      done = allClosed(n); n.upd = 'Just now';
    }, `${money(r, a)} recorded for ${sel}`);
    if (done) onDone(); else onClose();
  };
  return (
    <>
      <DrawerDialog title="Add payment" onClose={onClose} actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Save payment', variant: 'primary', onClick: save }]}>
        <div className="flex flex-col gap-4">
          <UaNote>{r.school} · commission for {r.name} · paid {paid ? money(r, paid) : `${r.cur}0`} of {money(r, x.amt)} · <b>{money(r, left)} remaining</b></UaNote>
          {open.length > 1 ? (
            <div className={field}><span>Invoice<Req /></span>
              <button type="button" className="w-full h-11 px-3 rounded-xl border border-primary-200 bg-white text-left text-sm text-grey-1000 inline-flex items-center justify-between gap-2" aria-haspopup="listbox" onClick={(e) => setMenu(e.currentTarget)}><span className="truncate">{lab(r, x)}</span><Icon name="v:chevD" size={16} color="var(--c-grey-800)" /></button>
            </div>
          ) : <div className="text-sm text-grey-700">{lab(r, x)}</div>}
          <UaGrid>
            <div className={field}><span>Amount<Req /></span><MoneyInput value={amount} label="Amount" currency={cur} onCurrency={setCur} onChange={setAmount} required /></div>
            <label className={field}><span>Paid on</span><UaInput type="date" value={on} onChange={(e) => setOn(e.target.value)} /></label>
          </UaGrid>
          <Err>{error}</Err>
          <div className={field}><span>Method</span><UaOptions values={METHODS} value={method} onPick={setMethod} /></div>
          <div className={field}><span>Receipt (optional)</span><Receipt value={file} onPick={setFile} /></div>
          <label className={field}><span>Note (optional)</span><textarea className="w-full rounded-xl border border-primary-200 px-3 py-2 text-sm font-normal" rows={2} value={note} placeholder="e.g. paid by the school's finance office" onChange={(e) => setNote(e.target.value)} /></label>
          <p className="text-xs text-grey-600">Payments recorded in Accounting count too.</p>
        </div>
      </DrawerDialog>
      {menu ? <DropdownMenu anchor={menu} open fit items={open.map((i) => lab(r, i))} current={lab(r, x)} onClose={() => setMenu(null)} onPick={(_l, i) => { setMenu(null); setSel(open[i].no); setAmount(String(open[i].amt - (open[i].paidAmt ?? 0))); setError(''); }} /> : null}
    </>
  );
}

export function EditPayment({ program, r, invoice, index, onClose, onDone }: { program: string; r: SaRec; invoice: string; index: number; onClose: () => void; onDone: () => void }) {
  const x = r.invs!.find((i) => i.no === invoice)!;
  const p = payList(x)[index];
  const max = x.amt - ((x.paidAmt ?? 0) - (+p.a || 0));
  const [amount, setAmount] = useState(String(p.a));
  const [cur, setCur] = useState(p.cur || r.cur || '$');
  const [on, setOn] = useState(p.on || today()), [method, setMethod] = useState(p.pm || 'Bank transfer'), [note, setNote] = useState(p.note || ''), [error, setError] = useState('');
  const save = () => {
    const a = +amount;
    if (!(a > 0)) return setError('Enter an amount above 0');
    if (a > max + 0.001) return setError(`The amount is more than the ${money(r, max)} this invoice allows`);
    let done = false;
    apply(program, r, (n) => {
      const y = n.invs!.find((i) => i.no === invoice)!;
      y.pays = copy(payList(y));
      Object.assign(y.pays[index], { a, on: on || p.on, pm: method, note: note.trim(), cur });
      recalc(n, y); n.upd = 'Just now'; done = allClosed(n) && n.pst === 'Active';
    }, `Payment updated on ${invoice}`);
    if (done) onDone(); else onClose();
  };
  return (
    <DrawerDialog title="Edit payment" onClose={onClose} actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Save changes', variant: 'primary', onClick: save }]}>
      <div className="flex flex-col gap-4">
        <UaNote>{x.no} · Year {x.y} · {money(r, x.amt)}</UaNote>
        <UaGrid>
          <div className={field}><span>Amount<Req /></span><MoneyInput value={amount} label="Amount" currency={cur} onCurrency={setCur} onChange={setAmount} required /></div>
          <label className={field}><span>Paid on</span><UaInput type="date" value={on} onChange={(e) => setOn(e.target.value)} /></label>
        </UaGrid>
        <Err>{error}</Err>
        <div className={field}><span>Method</span><UaOptions values={METHODS} value={method} onPick={setMethod} /></div>
        <label className={field}><span>Note (optional)</span><textarea className="inp w-full" rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      </div>
    </DrawerDialog>
  );
}

export function VoidInvoice({ program, r, invoice, onClose, onDone }: { program: string; r: SaRec; invoice: string; onClose: () => void; onDone: () => void }) {
  const x = r.invs!.find((i) => i.no === invoice)!;
  const [why, setWhy] = useState(VOID_WHY[0]), [other, setOther] = useState(''), [note, setNote] = useState(''), [error, setError] = useState('');
  const save = () => {
    if (why === 'Other' && !other.trim()) return setError('Write the reason');
    let done = false;
    apply(program, r, (n) => {
      n.invs!.find((i) => i.no === invoice)!.void = { reason: why === 'Other' ? other.trim() : why, note: note.trim(), on: today(), by: 'Saeed Gamal' };
      n.upd = 'Just now'; done = allClosed(n);
    }, `${invoice} voided`);
    if (done) onDone(); else onClose();
  };
  return (
    <Modal title="Void invoice?" onClose={onClose} actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Void invoice', variant: 'danger', onClick: save, saves: false }]}>
      <div className="flex flex-col gap-4">
        <UaNote>{x.no} · Year {x.y} · {money(r, x.amt)} · {r.school} · {r.name}</UaNote>
        <div className={field}><span>Reason<Req /></span><UaOptions values={VOID_WHY} value={why} onPick={setWhy} /></div>
        {why === 'Other' ? (
          <div><label className={field}><span>Other reason<Req /></span><input className="inp w-full" maxLength={120} value={other} autoFocus placeholder="Why this invoice won't be paid" onChange={(e) => setOther(e.target.value)} /></label>{error ? <p className="text-xs text-red-600 mt-1" role="alert">{error}</p> : null}</div>
        ) : null}
        <label className={field}><span>Note (optional)</span><textarea className="inp w-full" maxLength={500} value={note} placeholder="Anything the team should know" onChange={(e) => setNote(e.target.value)} /></label>
        <p className="text-sm text-grey-600">The invoice stays in the record as Voided and no longer counts as due. You can restore it later.</p>
      </div>
    </Modal>
  );
}

/** "Mark as paid" of an invoice that was created without a list (`paidDlg`). */
export function MarkPaid({ program, r, onClose }: { program: string; r: SaRec; onClose: () => void }) {
  const [on, setOn] = useState(today());
  return (
    <Modal title="Mark commission as paid" wide onClose={onClose} actions={[{ label: 'Cancel', onClick: onClose }, { label: 'Mark as paid', variant: 'primary', onClick: () => {
      if (!on) { toast('Enter the payment date'); return; }
      apply(program, r, { comSt: 'Received', comPaidOn: on, upd: 'Just now' }, `${r.name}: commission paid`); onClose();
    } }]}>
      <div className="flex flex-col gap-4">
        <UaNote>{r.school} paid <b>{money(r, r.com)}</b> for {r.name}.</UaNote>
        <UaField label="Paid on *"><UaInput type="date" value={on} onChange={(e) => setOn(e.target.value)} /></UaField>
      </div>
    </Modal>
  );
}
