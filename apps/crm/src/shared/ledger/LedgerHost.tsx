/** The ledger's drawers, dialogs and ⋮ menus, mounted once (prototype `openRefund`, `ledAddPay`, `ledVoid`, `payAct`, `ceInvM`, `refPayMenu`, `askDone`). */
import { useEffect, useState, type ReactNode } from 'react';
import { DropdownMenu, type DropdownOption } from '@/components/molecules/DropdownMenu';
import { RefundDrawer, type RefundResult } from '@/components/organisms/RefundDrawer';
import { InvoicesDoneDialog, LedgerPaymentDrawer, VoidInvoiceDialog } from '@/components/organisms/InvoiceDialogs';
import { invDue, ledgerMoney, payLeft } from '@/utils/ledger';
import { bigToast, dismissBigToast, removedToast, toast } from '@crm/shared/toast/toast';
import { markComplete, paxRecordNow } from '@crm/shared/status/paxStatus';
import {
  addPayment, allSettled, canRefund, editPayment, findInvoice, findPayment, ledgerOf, onRefundNow, refund, refundState, removePayment, restoreInvoice, useLedger, voidInvoice,
} from './store';

type Command =
  | { k: 'refund'; id: string; only?: string }
  | { k: 'add'; id: string; invoice?: string }
  | { k: 'edit'; id: string; payment: string }
  | { k: 'void'; id: string; invoice: string }
  | { k: 'done'; id: string; paid: number; voided: number }
  | { k: 'invMenu'; id: string; invoice: string; anchor: HTMLElement }
  | { k: 'payMenu'; id: string; payment: string; anchor: HTMLElement };

let send: ((c: Command | null) => void) | null = null;
const undone = (undo: () => void) => () => { undo(); toast('Undone'); };

export const openRefund = (id: string, only?: string) => { if (canRefund(id)) send?.({ k: 'refund', id, only }); };
export function openAddPayment(id: string, invoice?: string) {
  const l = ledgerOf(id);
  if (!l?.inv.some((i) => !i.void && invDue(i) > 0)) { toast('Nothing is left to pay on these invoices'); return; }
  send?.({ k: 'add', id, invoice });
}
export const openInvoiceMenu = (id: string, invoice: string, anchor: HTMLElement) => send?.({ k: 'invMenu', id, invoice, anchor });
export const openPaymentMenu = (id: string, payment: string, anchor: HTMLElement) => send?.({ k: 'payMenu', id, payment, anchor });

function askDone(id: string) {
  const s = allSettled(id);
  if (s) window.setTimeout(() => send?.({ k: 'done', id, ...s }), 350);
}

export function LedgerHost() {
  const [cmd, setCmd] = useState<Command | null>(null);
  const [seq, setSeq] = useState(0);
  useLedger(!!cmd);
  useEffect(() => {
    send = (c) => { setSeq((n) => n + 1); setCmd(c); };
    onRefundNow((id) => openRefund(id));
    return () => { send = null; onRefundNow(undefined); };
  }, []);
  const close = () => setCmd(null);
  if (!cmd) return null;
  const l = ledgerOf(cmd.id);
  if (!l) return null;
  const { name, program } = l.rec;
  let ui: ReactNode = null;

  if (cmd.k === 'refund') {
    const confirm = (r: RefundResult) => {
      const undo = refund(cmd.id, r);
      const msg = [r.refunds.length ? `Refunded ${ledgerMoney(r.refundTotal)}` : '', r.cancelTotal > 0 ? `${ledgerMoney(r.cancelTotal)} due cancelled` : ''].filter(Boolean).join(' · ');
      close();
      window.setTimeout(() => { const s = refundState(cmd.id); bigToast(msg, undone(undo), { sub: `${name}${s ? ` · ${s}` : ''}` }); }, 50);
    };
    ui = <RefundDrawer key={seq} name={name} program={program} invoices={l.inv} only={cmd.only} canRefund={canRefund(cmd.id)} onClose={close} onConfirm={confirm}
      onError={(m) => toast(m)} onFileRemoved={(undo) => removedToast('File removed', undone(undo))} />;
  } else if (cmd.k === 'add') {
    const open = l.inv.filter((i) => !i.void && invDue(i) > 0);
    ui = <LedgerPaymentDrawer key={seq} name={name} invoices={open} invoice={cmd.invoice} onClose={close}
      onSave={(v) => { const undo = addPayment(cmd.id, v); close(); bigToast(`${ledgerMoney(v.amount)} recorded for ${v.invoice}`, undone(undo)); askDone(cmd.id); }} />;
  } else if (cmd.k === 'edit') {
    const p = findPayment(cmd.id, cmd.payment);
    ui = p ? <LedgerPaymentDrawer key={seq} name={name} invoices={[p.inv]} payment={p} onClose={close}
      onSave={(v) => { const undo = editPayment(cmd.id, cmd.payment, v); close(); bigToast(`Payment updated on ${p.inv.no}`, undone(undo)); askDone(cmd.id); }} /> : null;
  } else if (cmd.k === 'void') {
    const i = findInvoice(cmd.id, cmd.invoice);
    ui = i ? <VoidInvoiceDialog key={seq} name={name} invoice={i} onClose={close}
      onVoid={(v) => { const undo = voidInvoice(cmd.id, i.no, v); close(); bigToast(`${i.no} voided`, undone(undo)); askDone(cmd.id); }} /> : null;
  } else if (cmd.k === 'done') {
    ui = <InvoicesDoneDialog key={seq} name={name} program={program} paid={cmd.paid} voided={cmd.voided} onStay={close}
      onComplete={() => { close(); dismissBigToast(); markComplete(paxRecordNow(program, cmd.id) ?? { id: cmd.id, name, program, stage: l.rec.stage, status: 'Active' }); }} />;
  } else if (cmd.k === 'invMenu') {
    const i = findInvoice(cmd.id, cmd.invoice);
    if (!i) return null;
    const items: DropdownOption[] = i.void ? [{ label: 'Restore invoice', icon: 'v:chevL' }] : [
      ...(invDue(i) > 0 ? [{ label: 'Add payment', icon: 'v:plus' }] : []),
      { label: 'Void invoice', danger: true, disabled: !!i.payments.length, sub: i.payments.length ? 'Remove its payments first' : undefined },
    ];
    ui = <DropdownMenu anchor={cmd.anchor} open right search={false} items={items} onClose={close}
      onPick={(v) => {
        if (v === 'Add payment') openAddPayment(cmd.id, i.no);
        else if (v === 'Void invoice' && !i.payments.length) send?.({ k: 'void', id: cmd.id, invoice: i.no });
        else { close(); if (v === 'Restore invoice') { const undo = restoreInvoice(cmd.id, i.no); if (undo) bigToast(`${i.no} restored`, undone(undo)); } }
      }} />;
  } else {
    const p = findPayment(cmd.id, cmd.payment);
    if (!p) return null;
    const full = payLeft(p) <= 0, has = p.refunds.length > 0;
    const items: DropdownOption[] = [
      ...(canRefund(cmd.id) ? [{ label: 'Refund', disabled: full, sub: full ? 'Fully refunded' : undefined }] : []),
      { label: 'Edit payment', icon: 'v:edit', disabled: has, sub: has ? 'Has refunds' : undefined },
      { label: 'Remove payment', icon: 'v:trash', danger: true, disabled: has, sub: has ? 'Has refunds' : undefined },
    ];
    ui = <DropdownMenu anchor={cmd.anchor} open right search={false} items={items} onClose={close}
      onPick={(v) => {
        if (v === 'Refund') { if (!full) openRefund(cmd.id, p.no); }
        else if (v === 'Edit payment') { if (!has) send?.({ k: 'edit', id: cmd.id, payment: p.no }); }
        else { close(); const x = removePayment(cmd.id, p.no); if (x) removedToast(x.message, undone(x.undo)); }
      }} />;
  }
  return <>{ui}</>;
}
