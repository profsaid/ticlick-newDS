/** The stage actions of an application, its ⋮ and application-status menus and their dialogs: shared by the Tracker and the student's full profile. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DropdownMenu, type DropdownOption } from '@/components/molecules/DropdownMenu';
import { ledgerOf } from '@crm/shared/ledger/store';
import { openRefund } from '@crm/shared/ledger/LedgerHost';
import { toast, undoToast } from '@crm/shared/toast/toast';
import { change, moveBack, prevStage, stageToast } from './store';
import { STAGE_TABS, type Acts } from './columns';
import { AP_FLOW, AP_HELP, AP_HEX, apStatus, nextOf, prepReady, stageName, stagesOf, step, type SaRec, type TrackerFile } from './model';
import { TrackerDialog, type DialogState } from './dialogs';
import { archive, canArchive } from './bulk';
import { approveApplications, waitingOf } from './shortlist';

/** A student won a place: another application of theirs can't come back (`UA_WON`). */
const WON = ['Offer accepted', 'Confirmed', 'Enrolled'];
/** The icons of the application status menu (`apIco`). */
const AP_PATHS: Record<string, string[]> = {
  tick: ['M12 22C17.5 22 22 17.5 22 12C22 6.5 17.5 2 12 2C6.5 2 2 6.5 2 12C2 17.5 6.5 22 12 22Z', 'M7.75 12L10.58 14.83L16.25 9.17'],
};
const AP_ICON: Record<string, string> = { 'In progress': 'vx:clock', 'Under review': 'vx:clock', Returned: 'vx:rotate-left', 'Returned to partner': 'vx:rotate-left' };
const AP_VERB: Record<string, string> = { Returned: 'Return', Approved: 'Approve', 'Returned to partner': 'Return to partner' };

interface Options {
  program: string;
  data: TrackerFile | undefined;
  /** A status or commission cell: the side profile on the card of its stage. */
  card: (r: SaRec, section?: string) => void;
  /** The Review Application page. */
  review: (r: SaRec) => void;
  /** The "Review" next action. */
  stepReview: (r: SaRec) => void;
}

export function useTrackerActs({ program, data, card, review, stepReview }: Options) {
  const nav = useNavigate();
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const [apMenu, setApMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const byId = (id: string) => data!.rows.find((r) => r.id === id)!;

  const act = (r: SaRec, key: string) => {
    const d = (kind: DialogState['kind'], o: Partial<DialogState> = {}) => setDialog({ kind, id: r.id, ...o });
    const quick = (patch: Partial<SaRec>, message: string) => { const before = { ...r }; const undo = change(program, r.id, { ...patch, upd: 'Just now' }); stageToast(program, message, undo, [before]); };
    const next = nextOf(r, data!.hidden);
    switch (key) {
      case 'review': stepReview(r); break;
      case 'apU': {
        const list = waitingOf(data!, r);
        if (list.length > 1) d('apU'); else if (list.length) approveApplications(program, list);
        break;
      }
      case 'accept': quick({ stg: 'Preparing', status: 'Preparing', detail: 'Collecting documents', ss: 'In progress' }, `${r.name}: moved to Preparing stage`); break;
      case 'next': quick({ stg: next!, ss: '' }, `${r.name}: moved to ${stageName(next!)} stage`); break;
      case 'rejoin': {
        const other = data!.rows.find((y) => y.id !== r.id && y.name === r.name && (y.pst === 'Completed' || (y.pst === 'Active' && (WON.includes(y.status) || STAGE_TABS.indexOf(y.stg) >= STAGE_TABS.indexOf('Deposit')))));
        if (other) { toast(`Can't rejoin: ${r.name} has already accepted ${other.school}. Exit that application first.`); break; }
        const back = r.xs || r.stg;
        quick({ pst: 'Active', status: r.was && r.was !== 'Closed' ? r.was : 'Submitted', stg: back, xr: '', closedOn: '' }, `${r.name}: back in ${stageName(back)}`);
        break;
      }
      case 'wAccept': d('exit', { reason: 'Withdrawn by student' }); break;
      case 'visaNew': d('visa', { reason: 'new' }); break;
      default: d(key as DialogState['kind']);
    }
  };

  const acts: Acts = {
    step: act,
    menu: (r, anchor) => setMenu({ id: r.id, anchor }),
    card,
    review,
    appMenu: (r, anchor) => setApMenu({ id: r.id, anchor }),
    assign: (r, v) => { const undo = change(program, r.id, { assigned: v, upd: 'Just now' }); undoToast(v ? `Assigned to ${v}` : 'Unassigned', undo); },
    flight: (r) => setDialog({ kind: 'flight', id: r.id }),
    setDoc: (r, doc, nv, message) => {
      const undos = data!.rows.filter((x) => x.studentId === r.studentId).map((x) => change(program, x.id, (y) => { y.docs = { ...y.docs, [doc]: { ...y.docs?.[doc], s: nv.s, why: nv.why, at: nv.s === 'Approved' ? 'Today' : undefined } }; }));
      toast(message, () => undos.reverse().forEach((u) => u()));
    },
  };

  /* the ⋮ menu of a row, in the prototype's order */
  const menuItems = (r: SaRec): Array<DropdownOption & { run: () => void }> => {
    const f = data!;
    const out: Array<DropdownOption & { run: () => void }> = [];
    const add = (label: string, icon: string, run: () => void, danger?: boolean) => out.push({ label, icon, run, danger });
    const s = step(r, f.docs, f.hidden), next = nextOf(r, f.hidden), prev = prevStage(program, r, stagesOf(r, f.hidden));
    if (r.pst === 'Active' && r.stg === 'Commission' && r.invs?.length && r.invs.every((x) => x.paid || x.void)) add('Move to Completed', 'v:chevR', () => act(r, 'done'));
    if (r.pst === 'Active' && r.stg === 'Preparing' && !prepReady(r, f.docs).ok) add('Move anyway', 'v:chevR', () => setDialog({ kind: 'anyway', id: r.id }));
    if (r.pst === 'Active' && s?.more && r.stg !== 'Preparing' && next) add(`Move to ${stageName(next)}`, 'v:chevR', () => act(r, 'next'));
    if (prev) add(`Undo move to ${r.pst === 'Completed' ? 'Completed' : stageName(r.stg)}`, 'v:chevL', () => setDialog({ kind: 'undo', id: r.id, to: prev }));
    if (r.pst === 'Exited') {
      add('Rejoin', 'vx:rotate-left', () => act(r, 'rejoin'));
      const lastActive = !f.rows.some((x) => x.name === r.name && x.pst === 'Active');
      if (lastActive && ledgerOf(r.id)) add('Refund', 'vx:rotate-left', () => openRefund(r.id));
      if (canArchive(f, r)) add(r.arch ? 'Unarchive' : 'Archive', 'vx:archive', () => { archive(program, f, [r], !!r.arch); });
    }
    if (r.of > 1) add('Change priority', 'v:sort', () => setDialog({ kind: 'priority', id: r.id }));
    add('Edit details', 'v:edit', () => toast('Edit details opens the full application page — not in this prototype'));
    add('Send reminder', 'v:bell', () => toast(`Reminder sent to ${r.name} on WhatsApp`));
    add('Open documents', 'v:note', () => nav('/sa/documents'));
    if (r.pst === 'Active') add('Exit', 'vx:logout', () => setDialog({ kind: 'exit', id: r.id }), true);
    return out;
  };
  const menuRec = menu && data ? byId(menu.id) : null;
  const items = menuRec ? menuItems(menuRec) : [];
  const apRec = apMenu && data ? byId(apMenu.id) : null;
  const layer = (
    <>
      {menu && menuRec ? <DropdownMenu anchor={menu.anchor} open search={false} items={items} onClose={() => setMenu(null)} onPick={(label) => { setMenu(null); items.find((x) => x.label === label)?.run(); }} /> : null}
      {apMenu && apRec ? (
        <DropdownMenu anchor={apMenu.anchor} open search={false} className="app-st" current={apStatus(apRec)}
          items={AP_FLOW.map((v) => ({ label: AP_VERB[v] ?? v, help: AP_HELP[v], svg: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={AP_HEX[v]} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">
              {AP_ICON[v] ? <ApPaths name={AP_ICON[v]} /> : AP_PATHS.tick.map((d) => <path key={d} d={d} />)}
            </svg>) }))}
          onClose={() => setApMenu(null)}
          onPick={(_l, i) => {
            const v = AP_FLOW[i], r = apRec;
            setApMenu(null);
            if (!v || v === apStatus(r)) return;
            const before = { ...r };
            const undo = change(program, r.id, { apS: v, appOk: v === 'Approved' ? 1 : 0, ss: v === 'Returned' ? 'Fixing' : v === 'In progress' ? 'In progress' : 'Pending review', ...(v === 'Returned' && !r.fixNote ? { fixNote: 'Sent back to fix' } : null), upd: 'Just now' });
            stageToast(program, `${r.name}: application ${v.toLowerCase()}`, undo, [before]);
          }} />
      ) : null}
      {dialog && data ? <TrackerDialog key={`${dialog.kind}:${dialog.id}`} program={program} file={data} state={dialog} onClose={() => setDialog(null)} onState={setDialog}
        onUndoMove={(r, to) => { const before = { ...r }; const from = r.pst === 'Completed' ? 'Completed' : r.stg; const undo = moveBack(program, r, to); stageToast(program, `${r.name}: move to ${stageName(from)} stage undone · back in ${stageName(to)} stage`, undo, [before]); }} /> : null}
    </>
  );
  const close = () => { setDialog(null); setMenu(null); setApMenu(null); };
  return { acts, setDialog, close, layer };
}

const PATHS: Record<string, string[]> = {
  'vx:clock': ['M22 12C22 17.52 17.52 22 12 22C6.48 22 2 17.52 2 12C2 6.48 6.48 2 12 2C17.52 2 22 6.48 22 12Z', 'M15.71 15.18L12.61 13.33C12.07 13.01 11.63 12.24 11.63 11.61V7.51'],
  'vx:rotate-left': ['M9.11 5.08C9.98 4.82 10.94 4.65 12 4.65C16.79 4.65 20.67 8.53 20.67 13.32C20.67 18.11 16.79 21.99 12 21.99C7.21 21.99 3.33 18.11 3.33 13.32C3.33 11.54 3.87 9.88 4.79 8.5', 'M7.87 5.32L10.76 2', 'M7.87 5.32L11.24 7.78'],
};
const ApPaths = ({ name }: { name: string }) => <>{PATHS[name].map((d) => <path key={d} d={d} />)}</>;
