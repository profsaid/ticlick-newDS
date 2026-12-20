import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import type { DropdownItem } from '@/components/molecules/DropdownMenu';
import { BankAddButton, BankCard, BankCountry, BankList, BankMessage, BankSkeleton, type BankCell, type BankDetailSection } from '@/components/organisms/BankInfo';
import { useResource } from '@crm/data';
import { bigToast, removedToast, toast } from '@crm/shared/toast/toast';
import { ADR, BASE, FIN, MAX, cName, def, ident, shown, type BankKey, type BankRec } from './rules';
import { BankForm } from './BankForm';
import { can, initBank, live, log, nm, ownerName, relabel, retry, setOpen, snap, startLoad, touch, useBank, bankReady, type BankSeed, type Owner } from './store';

const permOfUrl = () => { const q = new URLSearchParams(location.search).get('bank'); return q === 'noaccess' ? 'none' : q === 'view' ? 'view' : 'edit'; };

/** The cells of a card, from the rules (prototype `card`). */
function cardCells(a: BankRec): { brief: BankCell[]; details: BankDetailSection[] } {
  const i = ident(a), last4 = i.v.slice(-4);
  const end = <span aria-label={`ending in ${last4}`}>•••• {last4}</span>;
  if (a.w) {
    return {
      brief: [{ label: BASE.rec!.label, value: a.rec, className: 'truncate' }, { label: BASE.num!.label, value: end, className: 'tnum truncate' }],
      details: [{ cells: (['rec', 'num'] as BankKey[]).map((k) => ({ label: BASE[k]!.label, value: a[k] as string, className: `bk-wrap${k === 'num' ? ' tnum' : ''}` })) }],
    };
  }
  const land = <BankCountry code={a.cc ?? ''} name={cName(a.cc)} />;
  const sec = (title: string, ks: BankKey[]): BankDetailSection[] => {
    const x = ks.filter((k) => shown(k, a));
    return x.length ? [{ title, cells: x.map((k) => ({ label: def(k, a.cc)!.label, value: k === 'cc' ? land : shown(k, a), className: `bk-wrap${/acc|nat|tax|zip|num/.test(k) ? ' tnum' : ''}` })) }] : [];
  };
  return {
    brief: [{ label: 'Currency', value: a.cur }, { label: 'Bank country', value: land }, { label: i.l, value: end, className: 'tnum truncate' }],
    details: [...sec('Financial Details', FIN), ...sec('Bank Address', ADR)],
  };
}

export interface BankInfoPanelProps {
  /** Whose accounts: the organization (`org`), the signed-in member (`me`) or a partner / sub-agent id. */
  owner: Owner;
}

/** Bank accounts and E-Wallets of one owner: list of cards that open in place, add / edit drawer, menu, default, delete with Undo. Settings › Bank Info, My Profile › Bank Info, Partner / Sub-agent › Financial Details. */
export function BankInfoPanel({ owner }: BankInfoPanelProps) {
  const q = useResource('bank-info');
  useEffect(() => { if (q.data) initBank(q.data as unknown as BankSeed); }, [q.data]);
  const st = useBank();
  const perm = st?.perm ?? permOfUrl();
  const [form, setForm] = useState<{ rec?: BankRec; wallet?: boolean; key: number } | null>(null);
  const [menu, setMenu] = useState<{ anchor: HTMLElement; rec: BankRec } | null>(null);
  const [del, setDel] = useState<BankRec | null>(null);
  useEffect(() => { if (st && perm !== 'none' && !st.load) startLoad(); });
  useEffect(() => { setMenu(null); }, [owner]);

  const wrap = (children: ReactNode) => <div data-bkroot>{children}</div>;
  if (perm === 'none') return wrap(<BankMessage icon="v:info" title="You don’t have access to bank info">Ask an admin to change your role permissions.</BankMessage>);
  if (q.isError && !st) return wrap(<BankMessage icon="v:info" error title="Couldn’t load bank accounts" action={<button type="button" className="btn btn-p h-10 px-4 mt-2" onClick={() => q.refetch()}>Try again</button>}>Check your connection and try again.</BankMessage>);
  if (!st || !bankReady() || st.load !== 2) return wrap(<BankSkeleton />);
  if (st.err) return wrap(<BankMessage icon="v:info" error title="Couldn’t load bank accounts" action={<button type="button" className="btn btn-p h-10 px-4 mt-2" onClick={retry}>Try again</button>}>Check your connection and try again.</BankMessage>);

  const canEdit = can();
  const org = owner === 'org';
  const L = live(owner), W = live(owner, true);
  const open = st.open?.owner === owner ? st.open.id : null;

  const add = (w: boolean) => {
    if (live(owner, w).length >= MAX) { toast(`You can have up to ${MAX} ${w ? 'e-wallets' : 'bank accounts'}. Delete one to add another.`); return; }
    setForm({ wallet: w, key: Date.now() });
  };
  const card = (a: BankRec) => {
    const { brief, details } = cardCells(a);
    return <BankCard key={a.id} id={a.id} wallet={!!a.w} name={nm(a)} bank={a.bank} logo={a.logo} isDefault={!!a.def} open={open === a.id} brief={brief} details={details}
      portal={org ? !!a.portal : undefined} canEdit={canEdit}
      onToggle={() => setOpen(owner, open === a.id ? null : a.id)} onMenu={(b) => setMenu({ anchor: b, rec: a })} onEdit={() => setForm({ rec: a, key: Date.now() })} />;
  };

  /* menu of a card (prototype `bkMenu`) */
  const menuItems = (a: BankRec) => {
    const only = live(owner, !!a.w).length === 1, lock = !!a.def && !only, kind = a.w ? 'e-wallet' : 'account';
    const I: Array<DropdownItem & { go: () => void }> = [
      { label: 'Edit', icon: 'v:edit', go: () => setForm({ rec: a, key: Date.now() }) },
      ...(a.def ? [] : [{
        label: 'Set as default', icon: 'v:tickCircle', go: () => {
          const u = snap(owner), p = live(owner, !!a.w).find((x) => x.def);
          (a.w ? st.wal : st.rows)[owner].forEach((x) => { x.def = x === a; });
          log(owner, `changed the default ${kind}`, [[a.w ? 'Default e-wallet' : 'Default account', p ? nm(p) : '', nm(a)]]);
          touch();
          bigToast(`${nm(a)} is now the default ${kind}`, () => { u(); toast('Undone'); });
        },
      }]),
      ...(!org ? [] : [{
        label: a.portal ? 'Hide from Student Portal' : 'Show in Student Portal', icon: a.portal ? 'v:closeC' : 'v:eye', go: () => {
          const u = snap(owner);
          a.portal = !a.portal;
          log(owner, `changed ${nm(a)}`, [['Show in Student Portal', a.portal ? 'Off' : 'On', a.portal ? 'On' : 'Off']]);
          touch();
          toast(`${nm(a)} ${a.portal ? 'shown in' : 'hidden from'} Student Portal`, () => { u(); toast('Undone'); });
        },
      }]),
      { label: 'Delete', icon: 'v:trash', danger: !lock, disabled: lock, tip: `Set another ${kind} as default first`, go: () => setDel(a) },
    ];
    return I;
  };
  const mItems = menu ? menuItems(menu.rec) : [];

  const walSec = (
    <section className="mt-8" data-bkw>
      {W.length ? (
        <BankList title="E-Wallets" count={W.length} max={MAX} hint={org ? 'Students can pay to the wallets shown in the Student Portal. The default comes first.' : 'The default wallet comes first.'} addLabel={canEdit ? 'Add e-wallet' : undefined} onAdd={() => add(true)}>
          {W.map(card)}
        </BankList>
      ) : (
        <>
          <h2 className="text-base font-medium text-grey-1000 mb-4">E-Wallets</h2>
          <BankMessage icon="vx:wallet-money" title="No e-wallets yet" action={canEdit ? <BankAddButton className="mt-2" onClick={() => add(true)}>Add e-wallet</BankAddButton> : undefined}>
            {canEdit ? `${org || owner === 'me' ? 'Add the wallet you want to be paid into.' : `Add the wallet ${ownerName(owner)} is paid into.`} The first one becomes the default.` : 'E-wallets appear here once an admin adds one.'}
          </BankMessage>
        </>
      )}
    </section>
  );

  return wrap(
    <>
      {L.length ? (
        <BankList title="Bank accounts" count={L.length} max={MAX} hint={org ? 'Invoices, payment requests and exports use the default account.' : 'The default account is used wherever one account is needed.'} addLabel={canEdit ? 'Add bank account' : undefined} onAdd={() => add(false)}>
          {L.map(card)}
        </BankList>
      ) : (
        <BankMessage icon="vx:bank" title="No bank accounts yet" action={canEdit ? <BankAddButton className="mt-2" onClick={() => add(false)}>Add bank account</BankAddButton> : undefined}>
          {canEdit ? `${org || owner === 'me' ? 'Add the account you want to be paid into.' : `Add the account ${ownerName(owner)} is paid into.`} The first one becomes the default.` : 'Bank accounts appear here once an admin adds one.'}
        </BankMessage>
      )}
      {walSec}
      {menu ? <DropdownMenu open anchor={menu.anchor} right items={mItems} onClose={() => setMenu(null)} onPick={(_v, i) => mItems[i].go()} /> : null}
      {form ? <BankForm key={form.key} owner={owner} rec={form.rec} wallet={form.wallet} onDone={() => setForm(null)} /> : null}
      {del ? (
        <Modal title={del.w ? 'Delete e-wallet?' : 'Delete bank account?'} focusIndex={0} onClose={() => setDel(null)}
          actions={[
            { label: 'Cancel', onClick: () => setDel(null) },
            { label: del.w ? 'Delete e-wallet' : 'Delete account', variant: 'danger', onClick: () => {
              const a = del, u = snap(owner);
              setDel(null);
              a.arch = true; a.def = false;
              if (!a.w) relabel(owner);
              log(owner, `deleted ${nm(a)}`, [['Status', 'Active', 'Archived']]);
              touch();
              removedToast(`${nm(a)} deleted`, () => { u(); toast('Undone'); });
            } },
          ]}>
          <b className="font-medium text-grey-1000">{nm(del)}</b> will be removed from Bank Info{del.portal ? ' and the Student Portal' : ''}. Past payments still show which {del.w ? 'wallet' : 'account'} they used.
        </Modal>
      ) : null}
    </>,
  );
}
