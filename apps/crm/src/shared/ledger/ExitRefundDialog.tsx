import { useState } from 'react';
import { ExitDialog, type ExitDialogProps, type ExitDialogResult } from '@/components/organisms/ExitDialog';
import { ExitRefund, type ExitRefundChoice } from '@/components/molecules/ExitRefund';
import { allPayments, ledgerMoney, refunded } from '@/utils/ledger';
import { canRefund, ledgerOf, useLedger } from './store';

/** "Mark as exit" / "Accept withdrawal request" with the refund question, for a record that has payments (and an admin who may refund). */
export function ExitRefundDialog({ ledgerId, onConfirm, ...props }: Omit<ExitDialogProps, 'extra' | 'locked' | 'onConfirm'> & { ledgerId?: string; onConfirm: (r: ExitDialogResult, choice: ExitRefundChoice | null) => void }) {
  useLedger();
  const [choice, setChoice] = useState<ExitRefundChoice | null>(null);
  const l = ledgerId ? ledgerOf(ledgerId) : undefined;
  const pays = l ? allPayments(l.inv) : [];
  const ask = !!l && pays.length > 0 && canRefund(ledgerId!);
  return (
    <ExitDialog {...props} locked={ask && !choice} onConfirm={(r) => onConfirm(r, ask ? choice : null)}
      extra={ask ? <ExitRefund value={choice} onChange={setChoice} paid={ledgerMoney(Math.max(0, pays.reduce((t, p) => t + p.amt - refunded(p), 0)))}
        invoices={l!.inv.filter((i) => i.payments.length).map((i) => ({ no: i.no, paid: ledgerMoney(i.payments.reduce((t, p) => t + p.amt, 0)) }))} /> : undefined} />
  );
}
