import { visaCommand } from '@crm/shared/visa/VisaHost';
import { useVisaRecords } from '@crm/shared/visa/store';
import { createPortal } from 'react-dom';
import { useLeadNameByEmail } from '@crm/shared/profile/leadNames';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Tag, TAG_TONES, type TagTone } from '@/components/atoms/Tag';
import { NameAvatar } from '@/components/atoms/Avatar';
import { IconButton } from '@/components/atoms/IconButton';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { EditableField, type FieldType } from '@/components/molecules/EditableField';
import { InvoiceCell, type InvoiceState } from '@/components/molecules/InvoiceCell';
import { PlacementCell, PLACEMENTS, type PlacementState } from '@/components/molecules/PlacementCell';
import { PlacementStatusCell } from '@crm/shared/placements/PlacementStatusCell';
import { PL_STATES, hostsOf, type PlView } from '@crm/shared/placements/status';
import { Tooltip } from '@/components/atoms/Tooltip';
import { openCeReview } from '@crm/shared/review/ceStore';
import { ApplicationStatusCell, APPLICATION_STATUS_ITEMS, APPLICATION_STATUSES, applicationStatusLabel, applicationStatusOfLabel, applicationStatusTip, type ApplicationStatus } from '@/components/molecules/ApplicationStatusCell';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { ProgramDatesCell, type DatesState } from '@/components/molecules/ProgramDatesCell';
import { DatesLogPopover, type DatesLogEntry } from '@/components/molecules/DatesLogPopover';
import { FlightCell, FLIGHT_DEF, type Flight, type FlightKind } from '@/components/molecules/FlightCell';
import { AppointmentCell, type AppointmentState } from '@/components/organisms/DataTable/cells/AppointmentCell';
import { NameCell, EmailCell, PhoneCell, AssigneeCell, PartnerCell, LabelsCell, NotesCell, StageCell, ActionsCell, CountryCell, SchoolCell } from '@/components/organisms/DataTable/cells';
import { ScreeningInterviewCell } from '@/components/organisms/DataTable/cells/ScreeningInterviewCell';
import { DocumentCell, type DocumentStatus } from '@/components/organisms/DataTable/cells/DocumentCell';
import { ParticipantStatusCell } from '@/components/organisms/DataTable/cells/ParticipantStatusCell';
import { ParticipantActionsCell } from '@/components/organisms/DataTable/cells/ParticipantActionsCell';
import { EXIT_REASONS, type ExitRecord, type ProgramStatus, type WithdrawalRequest } from '@/components/molecules/ParticipantStatusTag';
import { SaTogCell } from './SaTogCell';
import { usePaxRecord, requestStatus, slugOf } from '@crm/shared/status/paxStatus';
import { createContext, useContext, useState } from 'react';
import { Avatar } from '@/components/atoms/Avatar';
import { Toast } from '@/components/molecules/Toast';
import { editPax, restorePax, usePaxEdits, EMPLOYEES, DD_FIELDS } from '@crm/shared/status/paxEdits';
import { useProgram } from '@crm/shared/program/useProgram';
import { FieldEditor, type FieldEditorProps } from '@/components/molecules/FieldEditor';
import { editRec, useRecEdits } from './fc';
import { deletedToast, toast, undoToast } from '@crm/shared/toast/toast';
import { LiveNotesCell } from './notes';
import { CeVisaCell } from '@crm/shared/visa/CeVisaCell';
import { LedgerPill } from '@/utils/ledgerPill';
import { InvoiceLedgerCell } from '@crm/shared/ledger/InvoiceLedgerCell';
import { openInvoiceMenu, openPaymentMenu, openRefund } from '@crm/shared/ledger/LedgerHost';
import { canRefund, ceOn, createInvoice, refundPill, useLedger } from '@crm/shared/ledger/store';
import { VISA_STATUSES, type VisaRecord } from '@/utils/visa';
import { DocumentInfoPopover } from '@/components/molecules/DocumentInfoPopover';
import { DocumentViewer } from '@/components/organisms/DocumentViewer';
import { UploadDialog } from '@/components/organisms/UploadDialog';
import { SaDocViewer, saPendingAge, SA_DOC_TODAY, type SaDocBase } from '@crm/shared/profile/SaDocViewer';
import { FlightDrawer } from '@/components/organisms/FlightDrawer';
import { CreateInvoiceDrawer } from '@/components/organisms/CreateInvoiceDrawer';
import { AddPaymentDrawer } from '@/components/organisms/AddPaymentDrawer';
import { PhoneEditor } from '@/components/molecules/PhoneEditor';
import { useResource, type ResourceKey } from '@crm/data';
import { FitList } from '@/components/organisms/DataTable/FitList';
import type { DataTableColumn, TableRow } from '@/components/organisms/DataTable';
/** Visa status of a Cultural Exchange row: the live record of `shared/visa`. */
function LiveVisaCell({ id, name, record }: { id: string; name: string; record: VisaRecord }) {
  const { program } = useProgram('ce');
  const ops = useContext(RowOpsContext);
  return <CeVisaCell program={program} id={id} name={name} record={record} onOpen={() => ops.visa?.(id)} />;
}
/** Admin name in logs (prototype `ADMIN_NAME`). */
const ADMIN = 'Saeed Gamal';

/** One cell of a page table, as extracted from the prototype page by `fixtures/extract.py`. */
/** Dialogs and drawers opened from a cell live on `body`, as the prototype's `#layer`: a table cell would give them its font, its icon colour and (sticky cells) its stacking order. */
const inBody = (node: ReactNode) => createPortal(<div style={{ display: 'contents' }} onClick={(e) => e.stopPropagation()}>{node}</div>, document.body);

export type CellDesc = { k: string; [key: string]: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
export interface FixtureCol { label: string; w: number; sort: boolean; ico: string; dot?: string }
export interface FixtureRow { id: string; cls: string; cells: CellDesc[] }
export interface TableFixture { route: string; tab: string; cols: FixtureCol[]; rows: FixtureRow[]; pager: string; btns: string[] }

const dash = (t = '—') => <span className="text-grey-500">{t}</span>;
export const COUNTRY: Record<string, string> = { France: 'FR', Germany: 'DE', Hungary: 'HU', Ireland: 'IE', Italy: 'IT', Netherlands: 'NL', Spain: 'ES', 'United Kingdom': 'UK' };

/** Tone of a Tag from the prototype's classes (`pill bg-green-100 text-green-500 …`) and the leftovers (`!h-7` …). */
export function tagFrom(cls: string, text: ReactNode, ico?: string): ReactNode {
  const toks = cls.split(/\s+/).filter(Boolean);
  const tone = (Object.keys(TAG_TONES) as TagTone[]).find((t) => TAG_TONES[t].split(' ').every((x) => toks.includes(x)));
  const used = new Set(['pill', ...(tone ? TAG_TONES[tone].split(' ') : [])]);
  return <Tag tone={tone ?? 'grey'} className={toks.filter((x) => !used.has(x)).join(' ') || undefined}>{text}{ico ? <> <Icon name={`v:${ico}`} size={ico === 'chevron' ? 12 : 16} className={ico === 'chevron' ? 'rotate-180' : undefined} /></> : null}</Tag>;
}

/** Pill colours of the single-select fields that carry their own (`FC_DEF[k].cls` in the prototype). */
const FC_CLS: Record<string, Record<string, string>> = {
  ustatus: { Active: 'bg-green-100 text-green-700', Partner: 'bg-primary-100 text-primary-1000', Inactive: 'bg-grey-100 text-grey-700' },
  astatus: { Scheduled: 'bg-blue-100 text-blue-700', Active: 'bg-green-100 text-green-700', Expired: 'bg-grey-100 text-grey-700' },
};
/** Short-text fields that copy on click (`copy:1`); the extractor recorded them as phone cells because the cell class is `fc-phone`. */
const COPY_SHORT = new Set(['website', 'alink']);

/** Assigned to as the bulk bar's "Assign" left it (`useBulkActions`). */
function BulkAssigned({ id, value }: { id: string; value: string }) {
  const e = useRecEdits(`as:${location.hash.split('?')[0]}`)[id];
  return <AssigneeCell value={(e ? String(e.assigned ?? '') : value) || null} />;
}

const PARTNERS = ['Elif Campus German', 'Travel Gates', 'Global Bridge', 'CIEE'];
/** Assigned to / Partner cell of a Cultural Exchange table: click opens the picker (prototype `cellPick`), the change is kept in the shared edits store with an Undo toast. */
function PickCell({ kind, value, id }: { kind: 'assigned' | 'partner'; value: string; id: string }) {
  const { program } = useProgram('ce');
  const e = usePaxEdits(program)[id]?.[kind];
  const cur = e !== undefined ? e : value;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [msg, setMsg] = useState<{ text: string; undo: () => void } | null>(null);
  const opts = kind === 'assigned' ? EMPLOYEES : PARTNERS;
  const onOpen = (el: HTMLElement) => setAnchor(el);
  return (
    <>
      {kind === 'assigned' ? <AssigneeCell value={cur || null} onOpen={onOpen} /> : <PartnerCell value={cur || null} onOpen={onOpen} />}
      {anchor ? (
        <FieldEditor type="single" anchor={anchor} label={kind === 'assigned' ? 'Assigned to' : 'Partner'} options={opts} value={cur || null} search searchPlaceholder={kind === 'assigned' ? 'Search employees…' : 'Search partners…'}
          noneLabel={kind === 'assigned' ? 'Unassigned' : undefined}
          renderOption={(o) => <>{kind === 'assigned' ? <Avatar name={o} size={22} /> : <span className="w-5 h-5 rounded-md bg-secondary-1000 text-grey-1000 text-[9px] font-semibold inline-flex items-center justify-center">{o.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span>}<span className="flex-1 text-left truncate">{o}</span></>}
          onCancel={() => setAnchor(null)}
          onSave={(x) => { setAnchor(null); const v = String(x ?? ''); if (v === (cur || '')) return; const prev = editPax(program, id, { [kind]: v }); setMsg({ text: v ? (kind === 'assigned' ? `Assigned to ${v}` : `Partner set to ${v}`) : (kind === 'assigned' ? 'Unassigned' : 'Partner removed'), undo: () => restorePax(program, id, prev) }); }} />
      ) : null}
      {msg ? <Toast message={msg.text} open autoClose onUndo={() => { msg.undo(); setMsg(null); }} onClose={() => setMsg(null)} /> : null}
    </>
  );
}
/** Application cell of a Cultural Exchange table: the prototype's `appSt` menu of the 6 statuses, saved in the shared edits store with an Undo toast. */
function AppStCell({ id, status, percent, name, partner }: { id: string; status: ApplicationStatus; percent: number; name: string; partner?: string }) {
  const { program } = useProgram('ce');
  const edit = usePaxEdits(program)[id];
  const e = edit?.appStatus;
  const cur = (e ?? status) as ApplicationStatus;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [msg, setMsg] = useState<{ text: string; undo: () => void } | null>(null);
  return (
    <>
      <div className="flex items-center gap-1 min-w-0 w-full">
        <ApplicationStatusCell tip={applicationStatusTip(cur, { id, partner: edit?.partner ?? partner, at: edit?.appAt })} status={cur} percent={percent} open={!!anchor} onClick={(ev) => { ev.stopPropagation(); setAnchor(anchor ? null : ev.currentTarget); }} />
        <Tooltip content="Open the application"><button type="button" className="ce-rv iconbtn !w-8 !h-8 !rounded-lg shrink-0 ml-auto" aria-label={`Open ${name}'s application`} onClick={(ev) => { ev.stopPropagation(); openCeReview(program, id); }}><Icon name="v:chevR" size={16} color="#5B31AA" /></button></Tooltip>
      </div>
      {anchor ? (
        <DropdownMenu anchor={anchor} open items={APPLICATION_STATUS_ITEMS} className="app-st" search={false} current={applicationStatusLabel(cur)} field="application status" onClose={() => setAnchor(null)}
          onPick={(label) => { setAnchor(null); const v = applicationStatusOfLabel(label); if (v === cur) return; const prev = editPax(program, id, { appStatus: v, appAt: 'Just now' }); setMsg({ text: `${name}: application ${v.toLowerCase()}`, undo: () => restorePax(program, id, prev) }); }} />
      ) : null}
      {msg ? <Toast message={msg.text} open autoClose onUndo={() => { msg.undo(); setMsg(null); }} onClose={() => setMsg(null)} /> : null}
    </>
  );
}
/** Gender / English level cell of a Cultural Exchange table: the drop-down of the prototype's `fcEdit` (`nos`: no search), saved in the shared edits store with an Undo toast. */
function DdCell({ f, id, value, render, cls }: { f: 'gender' | 'eng'; id: string; value: string; render?: () => ReactNode; cls?: Record<string, string> }) {
  const d = DD_FIELDS[f];
  const { program } = useProgram('ce');
  const e = usePaxEdits(program)[id]?.[d.key];
  const cur = e !== undefined ? e : value;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [msg, setMsg] = useState<{ text: string; undo: () => void } | null>(null);
  return (
    <>
      <EditableField type="dd" label={d.label} value={cur} render={e === undefined ? render : undefined} cls={cls} editing={!!anchor} onOpen={(el) => setAnchor(el)} />
      {anchor ? (
        <FieldEditor type="single" anchor={anchor} label={d.label} options={d.opts} value={cur || null} optionClass={cls} onCancel={() => setAnchor(null)}
          onSave={(x) => { setAnchor(null); const v = String(x ?? ''); if (v === (cur || '')) return; const prev = editPax(program, id, { [d.key]: v }); setMsg({ text: `${d.label} updated`, undo: () => restorePax(program, id, prev) }); }} />
      ) : null}
      {msg ? <Toast message={msg.text} open autoClose onUndo={() => { msg.undo(); setMsg(null); }} onClose={() => setMsg(null)} /> : null}
    </>
  );
}
/** Email / Phone / Whatsapp cell of a Cultural Exchange table: the pen opens the prototype's editor (`fcOpen`: short text with the e-mail rule, or the one-field phone editor), saved in the shared edits store with an Undo toast. */
function ContactCell({ f, id, value }: { f: 'email' | 'phone' | 'wa'; id: string; value: string }) {
  const { program } = useProgram('ce');
  const e = usePaxEdits(program)[id]?.[f];
  const cur = e !== undefined ? e : value;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [msg, setMsg] = useState<{ text: string; undo: () => void } | null>(null);
  const label = f === 'email' ? 'Email' : f === 'phone' ? 'Phone Number' : 'Whatsapp Number';
  const save = (v: string) => { const prev = editPax(program, id, { [f]: v }); setMsg({ text: `${label} updated`, undo: () => restorePax(program, id, prev) }); setAnchor(null); };
  return (
    <>
      {f === 'email' ? <EmailCell value={cur} onOpen={(el) => setAnchor(el)} /> : <PhoneCell value={cur || null} label={label} onOpen={(el) => setAnchor(el)} />}
      {anchor && f === 'email' ? (
        <FieldEditor type="short" label={label} value={cur} anchor={anchor} required validate={(x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) || 'Enter a valid email, like name@mail.com'} onSave={(x) => save(String(x ?? ''))} onCancel={() => setAnchor(null)} />
      ) : null}
      {anchor && f !== 'email' ? (
        <PhoneEditor label={label} value={cur || null} anchor={anchor} onSave={(x) => save(x ? `${x[0] ?? ''} ${x[1]}`.trim() : '')} onCancel={() => setAnchor(null)} />
      ) : null}
      {msg ? <Toast message={msg.text} open autoClose onUndo={() => { msg.undo(); setMsg(null); }} onClose={() => setMsg(null)} /> : null}
    </>
  );
}
/** Age cell of a Cultural Exchange table: the pen opens the date-of-birth calendar of the prototype's `fcOpen` (opens on the years, future dates off, Clear Selection); the cell shows the age worked out from the date, saved in the shared edits store with an Undo toast. */
const ageOf = (iso: string) => { const b = new Date(`${iso}T00:00`), t = new Date(); let a = t.getFullYear() - b.getFullYear(); if (t < new Date(t.getFullYear(), b.getMonth(), b.getDate())) a -= 1; return a; };
function AgeCell({ id, value }: { id: string; value: string }) {
  const { program } = useProgram('ce');
  const dob = usePaxEdits(program)[id]?.dob;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [msg, setMsg] = useState<{ text: string; undo: () => void } | null>(null);
  const shown = dob !== undefined ? (dob ? String(ageOf(dob)) : '') : value;
  const save = (x: string) => { const prev = editPax(program, id, { dob: x }); setMsg({ text: 'Age updated', undo: () => restorePax(program, id, prev) }); setAnchor(null); };
  return (
    <>
      <EditableField type="date" label="Age" value={shown} render={shown ? () => <span className="tnum">{shown}</span> : undefined} editing={!!anchor} onOpen={(el) => setAnchor(el)} />
      {anchor ? <FieldEditor type="date" label="Age" value={dob ?? (/^\d+$/.test(value) ? `${new Date().getFullYear() - Number(value)}-01-01` : '')} age hint="Date of birth" anchor={anchor} onSave={(x) => save(String(x ?? ''))} onCancel={() => setAnchor(null)} /> : null}
      {msg ? <Toast message={msg.text} open autoClose onUndo={() => { msg.undo(); setMsg(null); }} onClose={() => setMsg(null)} /> : null}
    </>
  );
}
/** Email / Phone / Whatsapp cell of the other tables: copy on click, the pen edits; kept for the session per page. */
function FxContactCell({ f, id, value }: { f: 'email' | 'phone' | 'wa'; id: string; value: string }) {
  const scope = `fx:${location.hash.split('?')[0]}`;
  const e = useRecEdits(scope)[id];
  const cur = e && f in e ? String(e[f] ?? '') : value;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const label = f === 'email' ? 'Email' : f === 'phone' ? 'Phone Number' : 'Whatsapp Number';
  const save = (x: string) => { setAnchor(null); if (x === cur) return; const undo = editRec(scope, id, f, x); if (f !== 'email') toast(`${label} updated`, undo); };
  return (
    <>
      {f === 'email' ? <EmailCell value={cur} onOpen={(el) => setAnchor(el)} /> : <PhoneCell value={cur || null} label={label} onOpen={(el) => setAnchor(el)} />}
      {anchor && f === 'email' ? <FieldEditor type="short" label={label} value={cur} anchor={anchor} required validate={(x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) || 'Enter a valid email, like name@mail.com'} onSave={(x) => save(String(x ?? ''))} onCancel={() => setAnchor(null)} /> : null}
      {anchor && f !== 'email' ? <PhoneEditor label={label} value={cur || null} anchor={anchor} onSave={(x) => save(x ? `${x[0] ?? ''} ${x[1]}`.trim() : '')} onCancel={() => setAnchor(null)} /> : null}
    </>
  );
}
/** Study Abroad Documents: the date the table file does not carry, and the review dialog over all the student's documents. */
function saDocProps(id: string, doc: string, status: DocumentStatus, cells: CellDesc[]) {
  if (!id.startsWith('SA') || !location.hash.startsWith('#sa/documents')) return {};
  const docs: SaDocBase[] = cells.flatMap((c) => {
    if (c.k !== 'doc') return [];
    const m = /^(.+?): (.+?)\. Show/.exec(String(c.a));
    const [, extra] = String(c.tip).split(' · ');
    return m ? [{ name: m[1], status: m[2], at: m[2] === 'Approved' ? extra : undefined }] : [];
  });
  const at = status === 'Pending' ? `${24 - saPendingAge(id, doc)} Nov 2026` : status === 'Rejected' ? '22 Nov 2026' : undefined;
  return { at, renderViewer: (reject: boolean, close: () => void) => <SaDocViewer id={id} doc={doc} docs={docs} reject={reject} onClose={close} /> };
}

/** A document cell of a table (prototype `docInfo`): the details pop-up with Approve / Reject / Remind / View / Upload; the status is kept for the session. */
export function LiveDocCell({ id, name, doc, status, why, onSet, className, tip, at: onDate, renderViewer }: { /** A page's own review dialog, instead of the one-document default. */ renderViewer?: (reject: boolean, close: () => void) => ReactNode; at?: string; className?: string; tip?: string; id: string; name: string; doc: string; status: DocumentStatus; why?: string; /** The record the cell belongs to keeps the status itself. */ onSet?: (nv: { s: DocumentStatus; why?: string }, msg: string) => void }) {
  const scope = `doc:${location.hash.split('?')[0]}`;
  const e = useRecEdits(scope)[id]?.[doc] as { s: DocumentStatus; why?: string } | undefined;
  const cur = (onSet ? undefined : e) ?? { s: status, why };
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const [viewer, setViewer] = useState<false | 'view' | 'reject'>(false);
  const [up, setUp] = useState(false);
  const first = name.split(' ')[0];
  const set = (nv: { s: DocumentStatus; why?: string }, msg: string) => { if (onSet) { onSet(nv, msg); return; } const undo = editRec(scope, id, doc, nv); toast(msg, undo); };
  return (
    <>
      <DocumentCell className={className} data-tip={tip} document={doc} status={cur.s} reason={cur.s === 'Rejected' ? cur.why : undefined} approvedAt={cur.s === 'Approved' ? cur.why : undefined} open={!!at}
        onClick={(ev) => { ev.stopPropagation(); if (at) { setAt(null); return; } const r = ev.currentTarget.getBoundingClientRect(); setAt({ left: Math.min(r.left, window.innerWidth - 310), top: r.bottom + 6 }); }} />
      {at ? (
        <>
          <div className="fixed inset-0 z-[359]" onClick={() => setAt(null)} />
          <DocumentInfoPopover doc={doc} status={cur.s} first={first} at={e && !onSet ? SA_DOC_TODAY : cur.s === 'Approved' ? cur.why ?? onDate : onDate} why={cur.why} style={{ position: 'fixed', left: at.left, top: at.top, zIndex: 360 }}
            onAction={(a) => {
              setAt(null);
              if (a === 'ok') set({ s: 'Approved' }, `${doc} approved for ${first}`);
              else if (a === 'remind') toast(`Reminder sent to ${first} for ${doc}`);
              else if (a === 'up') setUp(true);
              else setViewer(a === 'no' ? 'reject' : 'view');
            }}
            onPrivacy={(v) => toast(v === 'Visible' ? `${doc} is now visible to ${first}` : `${doc} is now internal — ${first} can’t see it`)} />
        </>
      ) : null}
      {viewer && renderViewer ? inBody(renderViewer(viewer === 'reject', () => setViewer(false))) : viewer ? inBody(
        <DocumentViewer participant={{ id, name, code: '', program: '', stage: '' }} documents={[{ name: doc, status: cur.s, why: cur.why }]} current={doc} reject={viewer === 'reject'}
          onClose={() => setViewer(false)}
          onApprove={() => { setViewer(false); set({ s: 'Approved' }, `${doc} approved`); }}
          onReject={(_d, reason, notify) => { setViewer(false); set({ s: 'Rejected', why: reason }, `${doc} ${cur.s === 'Approved' ? 'approval revoked' : 'rejected'}${notify ? ` — ${first} was notified` : ''}`); }}
          onRemind={() => toast(`Reminder sent to ${first}`)} onUpload={() => { setViewer(false); setUp(true); }} onDownload={() => toast(`Downloading ${doc}`)} />
      ) : null}
      {up ? inBody(<UploadDialog participant={name} doc={doc} documents={[{ name: doc, status: cur.s }]} onClose={() => setUp(false)}
        onUpload={() => { setUp(false); set({ s: 'Pending' }, `${doc} uploaded for ${first}`); }} />) : null}
    </>
  );
}
/** Arrival / Return flight cell (prototype `flEdit` → `flDlg`): the flight drawer; "<Flight> saved / removed for <name>" + Undo. */
function FlightLive({ kind, flight, id, name }: { kind: FlightKind; flight?: Flight; id: string; name: string }) {
  const scope = `fl:${location.hash.split('?')[0]}`;
  const e = useRecEdits(scope)[id];
  const cur = e && kind in e ? (e[kind] as Flight | null) ?? undefined : flight;
  const [open, setOpen] = useState(false);
  const label = FLIGHT_DEF[kind].label;
  return (
    <span onClick={(ev) => ev.stopPropagation()}>
      <FlightCell kind={kind} flight={cur} rowId={id} onEdit={() => setOpen(true)} />
      {open ? inBody(<FlightDrawer open kind={kind} name={name} values={cur} onClose={() => setOpen(false)}
        onSave={(f) => { setOpen(false); const undo = editRec(scope, id, kind, f); undoToast(f?.date ? `${label} saved for ${name}` : `${label} removed for ${name}`, undo); }} />) : null}
    </span>
  );
}
/** Invoice cell (prototype `invCell` + `payAdd` / `invNew`): "+" opens Add payment when a balance is left, or Create Invoice when there is no invoice yet. */
const isoDay = (d: number) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };
const usd$ = (n: number) => `$${n.toLocaleString('en-US')}`;
function InvoiceLive(props: { invoice: InvoiceState; total: number; paid: number; id: string; name: string; email: string }) {
  const { id, name, email } = props;
  const ce = isCe();
  const { ready } = useLedger(ce);
  const ops = useContext(RowOpsContext);
  /* a Cultural Exchange record with an invoice reads the ledger (one source with the side profile and Accounting) */
  if (ce && ready && ceOn(id)) return <InvoiceLedgerCell id={id} name={name} onOpen={() => ops.payments?.(id)} />;
  if (ce && ready && !props.invoice) return <InvoiceNew id={id} name={name} email={email} />;
  return <InvoiceOwn {...props} />;
}
/** "Create Invoice" for a Cultural Exchange record with none yet: the new invoice goes into the ledger. */
function InvoiceNew({ id, name, email }: { id: string; name: string; email: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span onClick={(ev) => ev.stopPropagation()}>
      <InvoiceCell invoice="" name={name} onAdd={() => setOpen(true)} />
      {open ? inBody(<CreateInvoiceDrawer open customer={{ name, email }} today={isoDay(0)} due={isoDay(30)} onClose={() => setOpen(false)}
        onConfirm={(v) => { setOpen(false); const undo = createInvoice(id, v.total); undoToast(`Invoice created for ${name} · ${usd$(v.total)}${v.email ? ' · emailed' : ''}`, undo); }} />) : null}
    </span>
  );
}
function InvoiceOwn({ invoice, total, paid, id, name, email }: { invoice: InvoiceState; total: number; paid: number; id: string; name: string; email: string }) {
  const scope = `inv:${location.hash.split('?')[0]}`;
  const e = useRecEdits(scope)[id] as { invoice?: InvoiceState; total?: number; paid?: number } | undefined;
  const cur = { invoice: e?.invoice ?? invoice, total: e?.total ?? total, paid: e?.paid ?? paid };
  const [open, setOpen] = useState(false);
  const set = (v: { invoice: InvoiceState; total: number; paid: number }) => { const u = [editRec(scope, id, 'invoice', v.invoice), editRec(scope, id, 'total', v.total), editRec(scope, id, 'paid', v.paid)]; return () => u.reverse().forEach((f) => f()); };
  return (
    <span onClick={(ev) => ev.stopPropagation()}>
      <InvoiceCell {...cur} name={name} onAdd={() => setOpen(true)} />
      {open && !cur.invoice ? inBody(<CreateInvoiceDrawer open customer={{ name, email }} today={isoDay(0)} due={isoDay(30)} onClose={() => setOpen(false)}
        onConfirm={(v) => { setOpen(false); const undo = set({ invoice: 'Unpaid', total: v.total, paid: 0 }); undoToast(`Invoice created for ${name} · ${usd$(v.total)}${v.email ? ' · emailed' : ''}`, undo); }} />) : null}
      {open && cur.invoice ? inBody(<AddPaymentDrawer open name={name} total={cur.total} paid={cur.paid} today={isoDay(0)} onClose={() => setOpen(false)}
        onSave={(v) => { const a = v.amountNumber; setOpen(false); const p = cur.paid + a; const undo = set({ invoice: p >= cur.total ? 'Paid' : 'Partially Paid', total: cur.total, paid: p }); undoToast(`${usd$(a)} recorded for ${name}`, undo); }} />) : null}
    </span>
  );
}
/** Program Start & End Date cell (prototype `dateAct` → `datePop`): view the dates with Approve / Reject, or enter / change them (admin dates are approved); toast with Undo. */
const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dtFmt = (iso: string) => { const d = new Date(`${iso}T00:00`); return `${String(d.getDate()).padStart(2, '0')} ${MON3[d.getMonth()]} ${d.getFullYear()}`; };
function DatesLive({ id, name, start, end, state, why }: { id: string; name: string; start?: string; end?: string; state: DatesState; why?: string }) {
  const { program } = useProgram('ce');
  const scope = `dt:${location.hash.split('?')[0]}`;
  const e = useRecEdits(scope)[id] as { start?: string; end?: string; state?: DatesState; why?: string } | undefined;
  const cur = { start: e?.start ?? start, end: e?.end ?? end, state: e?.state ?? state, why: e && 'why' in e ? e.why : why };
  const [el, setEl] = useState<HTMLElement | null>(null);
  /* history (prototype `dlogOf`): the participant set the dates, the admin approved / rejected them */
  const n = Number(id.replace(/\D/g, '')) || 0;
  const day = (k: number) => { const d = new Date(); d.setDate(d.getDate() + k); return d.toISOString().slice(0, 10); };
  const has = !!start && start !== '—';
  const log0: DatesLogEntry[] = !has ? [] : [{ who: name, act: 'set the dates', det: `${start} – ${end}`, at: day(-((n % 20) + 10)) },
    ...(state === 'Approved' ? [{ who: ADMIN, adm: true, act: 'approved the dates', at: day(-((n % 10) + 2)) }] : state === 'Rejected' ? [{ who: ADMIN, adm: true, act: 'rejected the dates', det: `Reason: ${why || '—'}`, at: day(-((n % 10) + 2)) }] : [])];
  const log = (e as { log?: DatesLogEntry[] } | undefined)?.log ?? log0;
  const set = (v: Partial<typeof cur>, msg: string, line: DatesLogEntry) => {
    setEl(null);
    const was = editPax(program, id, { updWhat: msg });
    const u = [...Object.entries(v).map(([k, x]) => editRec(scope, id, k, x)), editRec(scope, id, 'log', [...log, line]), () => restorePax(program, id, was)];
    undoToast(`${msg} · ${name}`, () => u.reverse().forEach((f) => f()));
  };
  return (
    <span onClick={(ev) => ev.stopPropagation()}>
      <ProgramDatesCell start={cur.start} end={cur.end} state={cur.state} why={cur.why} open={!!el} onClick={(ev) => setEl(el ? null : ev.currentTarget)} />
      {el ? <DatesLogPopover anchor={el} name={name} start={cur.start} end={cur.end} state={cur.state} log={log} onClose={() => setEl(null)}
        onApprove={() => set({ state: 'Approved', why: undefined }, 'Dates approved', { who: ADMIN, adm: true, act: 'approved the dates', at: day(0) })}
        onReject={(reason) => set({ state: 'Rejected', why: reason }, 'Dates rejected', { who: ADMIN, adm: true, act: 'rejected the dates', det: `Reason: ${reason}`, at: day(0) })}
        onSave={(s1, e1) => { const had = !!cur.start && cur.start !== '—'; const nw = `${dtFmt(s1)} – ${dtFmt(e1)}`; set({ start: dtFmt(s1), end: dtFmt(e1), state: 'Approved', why: undefined }, had ? 'Dates changed' : 'Dates added', had ? { who: ADMIN, adm: true, act: 'edited the dates', det: `${cur.start} – ${cur.end}  →  ${nw}`, at: day(0) } : { who: ADMIN, adm: true, act: 'added the dates', det: nw, at: day(0) }); }} /> : null}
    </span>
  );
}
/** Placement status cell (prototype `plCell`, 29 Dec): see `shared/placements/PlacementStatusCell`. Approved opens the side profile on its Placements card. */
function PlacementLive({ pv, id, name }: { pv: PlView; id: string; name: string }) {
  const { program } = useProgram('ce');
  const ops = useContext(RowOpsContext);
  return <PlacementStatusCell program={program} id={id} name={name} base={pv} onOpenProfile={() => ops.placement?.(id)} />;
}
/** Labels cell of a Cultural Exchange table: the multi-select editor of the prototype's `fcEdit` (search, tick several), saved in the shared edits store with an Undo toast. */
const LABEL_OPTS = ['Design', 'VIP', 'Urgent', 'Scholarship', 'Returning', 'Docs missing'];
function LabelsEditCell({ id, value }: { id: string; value: string[] }) {
  const { program } = useProgram('ce');
  const e = usePaxEdits(program)[id]?.labels;
  const cur = e ?? value;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [msg, setMsg] = useState<{ text: string; undo: () => void } | null>(null);
  return (
    <>
      <LabelsCell value={cur} onOpen={(el) => setAnchor(el)} />
      {anchor ? (
        <FieldEditor type="multi" label="Labels" value={cur} options={LABEL_OPTS} anchor={anchor} searchPlaceholder="Search labels…"
          onSave={(v) => { const next = Array.isArray(v) ? v : []; const prev = editPax(program, id, { labels: next }); setMsg({ text: 'Labels updated', undo: () => restorePax(program, id, prev) }); setAnchor(null); }}
          onCancel={() => setAnchor(null)} />
      ) : null}
      {msg ? <Toast message={msg.text} open autoClose onUndo={() => { msg.undo(); setMsg(null); }} onClose={() => setMsg(null)} /> : null}
    </>
  );
}
const isCe = () => typeof window !== 'undefined' && !/^#\/?sa\//.test(window.location.hash);

/** The editors of the other tables' cells (prototype `FC_DEF`), by the cell's field key. */
const FX_DEF: Record<string, Omit<FieldEditorProps, 'value' | 'onSave' | 'onCancel' | 'anchor'>> = {
  tstatus: { type: 'single', label: 'Status', options: ['Open', 'In progress', 'Overdue', 'Closed'] },
  tpri: { type: 'single', label: 'Priority', options: ['Low', 'Medium', 'High', 'Urgent'] },
  uname: { type: 'short', label: 'University Name', required: true, max: 120 },
  ustatus: { type: 'single', label: 'Status', options: ['Active', 'Partner', 'Inactive'] },
  website: { type: 'short', label: 'Website', max: 120 },
  city: { type: 'short', label: 'City', max: 60 },
  country: { type: 'country', label: 'Country' },
  nat: { type: 'country', label: 'Nationality' },
  contact: { type: 'short', label: 'Contact Name', max: 80 },
  aname: { type: 'short', label: 'Name', required: true, max: 80 },
  atype: { type: 'dd', label: 'Type', options: ['Image', 'Video'] },
  abtn: { type: 'short', label: 'Button Name', max: 30 },
  alink: { type: 'short', label: 'Link', max: 200, validate: (v) => /^https?:\/\/\S+\.\S+/.test(v) || 'Enter a full link, like https://site.com' },
  ashare: { type: 'date', label: 'Share at' },
  aexp: { type: 'date', label: 'Expire at' },
  astatus: { type: 'single', label: 'Status', options: ['Scheduled', 'Active', 'Expired'] },
  lname: { type: 'short', label: 'Full Name', required: true, max: 80 },
  mn: { type: 'long', label: 'Meetings Note', max: 500 },
  stage: { type: 'single', label: 'Stage', options: ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'], noneLabel: undefined },
};
const fmtIso = (v: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return v; const d = new Date(`${v}T00:00`); return `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
/** A cell of the other tables with its editor: the value is kept for the session (per page), toast + Undo for pickers and dates. */
function FxEdit({ fc, id, value, children, msg }: { fc: string; id: string; value: string; children: (v: string) => ReactNode; msg?: (v: string) => string }) {
  const d = FX_DEF[fc];
  const scope = `fx:${location.hash.split('?')[0]}`;
  const e = useRecEdits(scope)[id];
  const cur = e && fc in e ? String(e[fc] ?? '') : value;
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const toastOn = ['single', 'multi', 'date', 'country', 'dd'].includes(d.type);
  return (
    <>
      <span className="contents" onClickCapture={(ev) => {
        const t = ev.target as HTMLElement; const cell = t.closest<HTMLElement>('.fc');
        if (!cell || cell.classList.contains('fc-lock')) return;
        if (cell.classList.contains('fc-copy') && !t.closest('button')) return;
        ev.stopPropagation(); ev.preventDefault(); setAnchor(cell);
      }}>{children(cur)}</span>
      {anchor ? <FieldEditor {...d} value={d.type === 'date' ? isoOfText(cur) : cur} anchor={anchor} onCancel={() => setAnchor(null)}
        onSave={(x) => {
          setAnchor(null);
          const nv = d.type === 'date' ? fmtIso(String(x ?? '')) : String(x ?? '');
          if (nv === cur) return;
          const undo = editRec(scope, id, fc, nv);
          if (msg) toast(msg(nv), undo); else if (toastOn) toast(`${d.label} updated`, undo);
        }} /> : null}
    </>
  );
}
function fieldCell(c: CellDesc, rowId?: string | number, name = ''): ReactNode {
  const v: string = c.v === '—' ? '' : c.v;
  switch (c.fc) {
    case 'email': return rowId != null ? (isCe() ? <ContactCell f="email" id={String(rowId)} value={v} /> : <FxContactCell f="email" id={String(rowId)} value={v} />) : <EmailCell value={v} />;
    case 'phone': return rowId != null ? (isCe() ? <ContactCell f="phone" id={String(rowId)} value={v} /> : <FxContactCell f="phone" id={String(rowId)} value={v} />) : <PhoneCell value={v || null} />;
    case 'wa': return rowId != null ? (isCe() ? <ContactCell f="wa" id={String(rowId)} value={v} /> : <FxContactCell f="wa" id={String(rowId)} value={v} />) : <PhoneCell value={v || null} label="Whatsapp Number" />;
    case 'assigned': return rowId != null && isCe() ? <PickCell kind="assigned" id={String(rowId)} value={v.replace(/^[A-Z]{1,2}\s/, '')} /> : rowId != null ? <BulkAssigned id={String(rowId)} value={v.replace(/^[A-Z]{1,2}\s/, '')} /> : <AssigneeCell value={v.replace(/^[A-Z]{1,2}\s/, '') || null} />;
    case 'partner': return rowId != null && isCe() ? <PickCell kind="partner" id={String(rowId)} value={v.replace(/^[A-Z]{1,2}\s/, '')} /> : <PartnerCell value={v.replace(/^[A-Z]{1,2}\s/, '') || null} />;
    case 'stage': return rowId != null ? <FxEdit fc="stage" id={String(rowId)} value={v} msg={(x) => `${name} moved to ${x} stage`}>{(x) => <StageCell stage={x} variant="editable" ready={!!c.ready && x === v} />}</FxEdit> : <StageCell stage={v} variant="editable" ready={!!c.ready} />;
    case 'labels': return rowId != null && isCe() ? <LabelsEditCell id={String(rowId)} value={v ? v.split(/\s*,\s*/) : []} /> : <LabelsCell value={v ? v.split(/\s*,\s*/) : []} />;
    default: {
      const label = (() => { const l = String(c.lab || '').replace(/^(Edit|Copy) /, ''); return v && l.endsWith(` ${v}`) ? l.slice(0, -v.length - 1) : l; })();
      const render = c.pcls ? () => tagFrom(c.pcls, v) : undefined;
      if (c.fc === 'screen' && v) {
        const m = /^(\d{1,2}) (\w{3}) (\d{4})(?: · (\d{1,2}):(\d{2}) (AM|PM))?$/.exec(v);
        const mon = m ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(m[2]) + 1 : 0;
        if (m && mon) {
          const hh = m[4] ? String((Number(m[4]) % 12) + (m[6] === 'PM' ? 12 : 0)).padStart(2, '0') : '';
          return <ScreeningInterviewCell value={`${m[3]}-${String(mon).padStart(2, '0')}-${m[1].padStart(2, '0')}`} time={hh ? `${hh}:${m[5]}` : undefined} />;
        }
      }
      if (c.fc === 'age' && rowId != null && isCe()) return <AgeCell id={String(rowId)} value={v} />;
      if (c.fc === 'age' && v) return <EditableField type="date" label={label} value={v} render={() => <span className="tnum">{v}</span>} />;
      const fx = (draw: (x: string) => ReactNode) => (rowId != null && FX_DEF[c.fc] ? <FxEdit fc={c.fc} id={String(rowId)} value={v}>{draw}</FxEdit> : draw(v));
      if (COPY_SHORT.has(c.fc)) return fx((x) => <EditableField type="short" label={label} value={x} copy />);
      if (c.ty === 'country') return fx((x) => <EditableField type="country" label={label} value={x.replace(/^\p{Regional_Indicator}{2}\s*/u, '')} />);
      if ((c.fc === 'gender' || c.fc === 'eng') && rowId != null && isCe()) return <DdCell f={c.fc} id={String(rowId)} value={v} render={render} cls={FC_CLS[c.fc]} />;
      return fx((x) => <EditableField type={c.ty as FieldType} label={label} value={c.ty === 'date' ? isoOfText(x) : x} render={x === v ? render : undefined} cls={FC_CLS[c.fc]} />);
    }
  }
}

/** What a page does for its rows' action buttons (Preview opens the side panel, View the full profile). */
export const RowOpsContext = createContext<{ /** Where the row trash removes from, when it is not this page (prototype fault on `#sa/documents`: the row leaves Applications and stays here). */ delScope?: string; preview?: (id: string) => void; view?: (id: string) => void; /** Opens the side profile on its Visa Info card. */ visa?: (id: string) => void; /** Opens the side profile on its Payments card. */ payments?: (id: string) => void; /** Same for the Placements card. */ placement?: (id: string) => void }>({});
/** Rows deleted on this page (prototype `rowDel`: at once, big toast with Undo). */
export const removedScope = () => `rm:${location.hash.split('?')[0]}`;
function RowActs({ c, id, name, row }: { c: CellDesc; id?: string; name: string; row?: { id: string | number; cells: CellDesc[] } }) {
  const ops = useContext(RowOpsContext);
  const [up, setUp] = useState(false);
  const a: string[] = c.a;
  const key = a.join('|');
  const first = name.split(' ')[0];
  const preview = () => { if (id) ops.preview?.(id); };
  const view = () => { if (id) { if (ops.view) ops.view(id); else window.location.hash = `#profile/${encodeURIComponent(id)}`; } };
  const del = () => { if (id) deletedToast(name, editRec(ops.delScope ?? removedScope(), id, 'gone', true)); };
  const extra = (
    <>
      {up ? inBody(<UploadDialog participant={name} onClose={() => setUp(false)} onUpload={(r) => { setUp(false); toast(`${r.document} uploaded for ${first}`); }} />) : null}
    </>
  );
  const wrap = (n: ReactNode) => <span onClick={(e) => e.stopPropagation()}>{n}{extra}</span>;
  if (key === '|Delete|View' || key === 'null|Delete|View') return <ActionsCell variant="delete-view" review onReview={() => window.dispatchEvent(new CustomEvent('sa-review', { detail: { id: String(id) } }))} />;
  if (key === 'Preview|More actions') return wrap(row?.cells.some((x) => isPstCell(x) || x.k === 'pax') ? <PaxRowActs row={row} onPreview={preview} /> : <ParticipantActionsCell onPreview={preview} />);
  if (key === 'Upload a document|Preview|More actions') return wrap(row?.cells.some((x) => x.k === 'pax') ? <PaxRowActs row={row} onPreview={preview} onUpload={() => setUp(true)} /> : <ParticipantActionsCell upload onPreview={preview} onUpload={() => setUp(true)} />);
  if (key === 'Preview|Delete') return wrap(<ActionsCell variant="preview" onView={preview} onDelete={del} />);
  if (key === 'Upload a document|Preview|Delete') return wrap(<ActionsCell variant="preview" upload onView={preview} onUpload={() => setUp(true)} onDelete={del} />);
  if (key === 'Duplicate|Edit|Delete') return <ActionsCell variant="program" />;
  if (key === 'Edit|Delete|View') return <ActionsCell variant="full" />;
  if (key === 'Delete|View') return wrap(<ActionsCell variant="delete-view" onDelete={del} onView={view} />);
  const ICON: Record<string, string> = { eye: 'v:eye', edit: 'v:edit', trash: 'v:trash', export: 'v:export' };
  /* `open`: the eye opens that page (the Partners table: `data-act="bkPartner"`, "Open profile") */
  const open = (n: string) => (n === 'eye' && c.open ? { 'aria-label': 'Open profile', onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); window.location.hash = `#${c.open}`; } } : { 'aria-label': n });
  return (
    <div className="flex items-center gap-1">
      {a.map((n) => <IconButton key={n} variant="ghost" icon={ICON[n] ?? 'v:eye'} iconSize={18} iconColor={n === 'trash' ? 'var(--c-red-600)' : undefined} danger={n === 'trash'} {...open(n)} className="!p-1.5 !rounded-lg hover:!bg-primary-100 text-grey-700" />)}
    </div>
  );
}
function actions(c: CellDesc, row?: { id: string | number; cells: CellDesc[] }, name = ''): ReactNode {
  return <RowActs c={c} id={row ? String(row.id) : undefined} name={name} row={row} />;
}

/** A participant's status in this program from the prototype's text: `Exited · Withdrawn · Archived`, `Completed`, `Active` … (v1.1.0). */
function statusOf(text = ''): { status: ProgramStatus; exit?: ExitRecord; archived?: boolean; wreq?: boolean } {
  const parts = text.split(' · ').map((x) => x.trim()).filter(Boolean);
  const archived = parts.includes('Archived');
  if (parts[0] === 'Exited') {
    const r = EXIT_REASONS.find((x) => x.label === parts[1]);
    return { status: 'Exited', exit: { reason: r?.id ?? 'other', other: r ? undefined : parts[1] }, archived };
  }
  return { status: parts[0] === 'Completed' ? 'Completed' : 'Active', archived, wreq: /ithdrawal/.test(text) };
}

/** A table row's status: what the data says, or what was saved in this session. */
function usePaxRow(base: ReturnType<typeof statusOf>, program: string, row?: { id: string | number; cells: CellDesc[] }) {
  const id = row ? String(row.id) : undefined;
  const saved = usePaxRecord(program, id);
  const name = String(row?.cells[0]?.name ?? '');
  const stage = String(row?.cells.find((x) => x.k === 'fc' && x.fc === 'stage')?.v ?? '');
  /* the menu shows the date and who did it (Completed / Exited / withdrawal request): they are in the participant's profile record, read when the row needs them */
  const needs = !saved && !!id && !!program && (base.status !== 'Active' || base.wreq);
  const prof = useResource(`ce-profiles__${slugOf(program)}` as ResourceKey, { enabled: needs });
  const h = needs ? (prof.data as unknown as { rows: Record<string, { h: { exit: ExitRecord | null; arch: boolean; wreq: WithdrawalRequest | null; done?: { at: string; by: string } | null } }> } | undefined)?.rows[id as string]?.h : undefined;
  return saved ?? { id, name, program, stage, status: base.status, exit: h?.exit ?? base.exit, done: h?.done ?? null, archived: h ? h.arch : base.archived, withdrawalRequest: h?.wreq ?? null };
}
const isPstCell = (x: CellDesc) => x.k === 'raw' && /\bpst-tag\b/.test(x.html ?? '');
const pstProgram = (x: CellDesc) => /Status in ([^"]+?)(?: · [^"]*)?"/.exec(x.html)?.[1] ?? '';

/** The Participant status cell of a table row; its menu starts the status change (`pstMenu` → `pstDo`). An exited student's refund state sits next to the tag. */
function PaxStatusCell({ base, program, row }: { base: ReturnType<typeof statusOf>; program: string; row?: { id: string | number; cells: CellDesc[] } }) {
  const cur = usePaxRow(base, program, row);
  const exited = cur.status === 'Exited';
  const { ready } = useLedger(exited && isCe());
  const pill = exited && ready && isCe() && row ? refundPill(String(row.id)) : '';
  const tag = <ParticipantStatusCell status={cur.status} exit={cur.exit} done={cur.done} archived={cur.archived} withdrawalRequest={cur.withdrawalRequest} program={program}
    onSelect={row ? (id) => requestStatus(cur, id) : undefined} />;
  return pill ? <span className="inline-flex items-center gap-1.5 max-w-full">{tag} <LedgerPill status={pill} /></span> : tag;
}
/** Preview + ⋮ of a Tracker row: the menu of the row's status; an exited student also offers Refund. */
function PaxRowActs({ row, onPreview, onUpload }: { row: { id: string | number; cells: CellDesc[] }; onPreview: () => void; onUpload?: () => void }) {
  /* the Tracker carries the status in its own cell; Placements and Documents under the name */
  const c = row.cells.find(isPstCell);
  const pax = row.cells.find((x) => x.k === 'pax');
  const { program } = useProgram('ce');
  const cur = usePaxRow(c ? statusOf(c.t) : statusOf(String(pax?.sub ?? '').split(' ').slice(1).join(' ')), c ? pstProgram(c) : program, row);
  const exited = cur.status === 'Exited';
  const { ready } = useLedger(exited && isCe());
  /* prototype `pstRow`: an active participant whose Visa stage is still locked can unlock it from the row */
  const id = String(row.id);
  const visa = useVisaRecords(cur.program, cur.status === 'Active' && /^PX/.test(id))?.[id];
  const extra = visa && !visa.open ? [{ label: 'Unlock Visa stage', icon: '', onSelect: () => visaCommand(cur.program, id, 'unlock') }] : undefined;
  return <ParticipantActionsCell upload={!!onUpload} onUpload={onUpload} extra={extra} status={cur.status} program={cur.program} exit={cur.exit} done={cur.done} archived={cur.archived} withdrawalRequest={cur.withdrawalRequest}
    refund={exited && ready && isCe() && canRefund(String(row.id))} onPreview={onPreview} onSelect={(a) => { if (a === 'refund') openRefund(String(row.id)); else requestStatus(cur, a); }} />;
}

/** A participant's name cell; the name follows a rename of the lead it came from (13 Dec, prototype `setName` renames `l.pax`). */
function PaxName({ name, email, code, st }: { name: string; email: string; code: string; st: ReturnType<typeof statusOf> }) {
  const renamed = useLeadNameByEmail(email || undefined);
  return <NameCell variant="participant" name={renamed ?? name} code={code} {...st} withdrawalRequested={st.wreq} />;
}
/** Renders one extracted cell with the library's cell components. */
/** Name of a fixture row (its first cell). */
const rowName = (row: { cells: CellDesc[] }) => { const c0 = row.cells[0] ?? {}; return String(c0.a ?? c0.name ?? c0.t ?? ''); };
export function renderCell(c: CellDesc, row?: { id: string | number; cells: CellDesc[] }): ReactNode {
  switch (c.k) {
    case 'txt': return <span className={c.cls || 'cell'}>{c.t}</span>;
    case 'dash': return dash(c.t);
    case 'muted': return <span className={c.cls}>{c.t}</span>;
    case 'num': return <span className="tnum text-grey-900">{c.t}</span>;
    case 'who': {
      const who = (
        <div className="flex items-center gap-2 min-w-0">
          <NameAvatar name={c.name} />
          <div className="leading-tight min-w-0"><div className="cell text-grey-900 truncate">{c.name}</div>{c.sub && <div className="text-xs text-grey-600">{c.sub}</div>}</div>
        </div>
      );
      /* a name that opens a page (the Partners table: `data-act="bkPartner"`) */
      return c.open ? <button type="button" className="text-left min-w-0 max-w-full hover:underline" aria-label={`Open ${c.name}`} onClick={(e) => { e.stopPropagation(); window.location.hash = `#${c.open}`; }}>{who}</button> : who;
    }
    case 'pax': { const [code, ...st] = String(c.sub).split(' '); return <PaxName name={c.name} email={String(row?.cells.find((x) => x.k === 'fc' && x.fc === 'email')?.v ?? '')} code={code} st={statusOf(st.join(' '))} />; }
    case 'two':
      if (c.cls === 'cell text-grey-900' && c.cb === 'sub2') return <NameCell variant="plain" name={c.a} code={c.b} />;
      return <div className="leading-tight min-w-0"><span className={c.cls}>{c.a}{c.ico === 'info' ? <> <Icon name="v:info" size={13} color="currentColor" /></> : null}</span><div className={c.cb}>{c.b}</div></div>;
    case 'pill':
      { const dm = /^(\d{2} \w{3} \d{4}) – (\d{2} \w{3} \d{4})$/.exec(String(c.t)); if (dm && row?.id != null) return <DatesLive id={String(row.id)} name={rowName(row)} start={dm[1]} end={dm[2]} state={/green/.test(c.cls) ? 'Approved' : /red/.test(c.cls) ? 'Rejected' : 'Waiting'} why={c.tip ? String(c.tip).split(' · ')[1] : /red/.test(c.cls) ? 'Dates clash with the host company season' /* the one reason the sample records carry */ : undefined} />; }
      /* a `Pending review` pill is a button that opens the review peek (prototype `data-act="saReview"`) */
      if (c.ico === 'chevron' && c.t === 'Pending review' && row) return <button type="button" title="Preview the application to review it" className="inline-flex" onClick={() => window.dispatchEvent(new CustomEvent('sa-review', { detail: { id: String(row.id) } }))}>{tagFrom(c.cls, c.t, c.ico)}</button>;
      return tagFrom(c.cls, c.t, c.ico);
    case 'fc': return fieldCell(c, row?.id, row ? rowName(row) : '');
    case 'flight': return row?.id != null ? <FlightLive kind={c.w} flight={c.fl ?? undefined} id={String(row.id)} name={rowName(row)} /> : <FlightCell kind={c.w} flight={c.fl ?? undefined} rowId={c.id} />;
    case 'app': { const m = /(\d+)% answered, status (.+?) —/.exec(c.a) ?? []; if (row?.id != null && isCe() && m[2]) return <AppStCell id={String(row.id)} status={m[2] as ApplicationStatus} percent={Number(m[1])} name={rowName(row)} partner={String(row.cells.find((x: CellDesc) => x.fc === 'partner')?.v ?? '').replace(/^[A-Z]{1,2}\s/, '')} />; return <ApplicationStatusCell status={(m[2] ?? 'Not started') as ApplicationStatus} percent={Number(m[1] ?? 0)} />; }
    case 'doc': { const m = /^(.+?): (.+?)\. Show/.exec(c.a) ?? []; const [, why] = String(c.tip).split(' · '); const st = (m[2] ?? 'Not uploaded') as DocumentStatus; return row?.id != null ? <LiveDocCell id={String(row.id)} name={rowName(row)} doc={m[1] ?? ''} status={st} why={why} {...saDocProps(String(row.id), m[1] ?? '', st, row.cells)} /> : <DocumentCell document={m[1] ?? ''} status={st} reason={st === 'Rejected' ? why : undefined} approvedAt={st === 'Approved' ? why : undefined} />; }
    case 'inv': {
      if (/notes?$/.test(String(c.t)) || /^Latest /.test(String(c.tip))) return renderCell({ ...c, k: 'notes' }, row); /* some fixtures mark the Notes column `inv` */
      const [st, rest = ''] = String(c.tip).split(' · ');
      const amt = Number((/\$([\d,]+)/.exec(rest) ?? [])[1]?.replace(/,/g, '') ?? 0);
      const pm = /\$([\d,]+) of \$([\d,]+)/.exec(rest); const n2 = (x: string) => Number(x.replace(/,/g, ''));
      const base = st === 'Create invoice' ? { invoice: '' as InvoiceState, total: 0, paid: 0 } : pm ? { invoice: 'Partially Paid' as InvoiceState, total: n2(pm[2]), paid: n2(pm[1]) } : { invoice: (st === 'Paid' ? 'Paid' : 'Unpaid') as InvoiceState, total: amt, paid: st === 'Paid' ? amt : 0 };
      return row?.id != null ? <InvoiceLive {...base} id={String(row.id)} name={rowName(row)} email={String(row.cells.find((x) => x.fc === 'email')?.v ?? '')} /> : <InvoiceCell {...base} name="" />;
    }
    case 'pl': return row?.id != null ? <PlacementLive pv={(c.pv as PlView | undefined) ?? { state: c.t as PlacementState }} id={String(row.id)} name={rowName(row)} /> : <PlacementCell state={c.t as PlacementState} count={0} />;
    case 'fit': return <FitList items={c.items} />;
    case 'notes': { const n = parseInt(c.t, 10) || 0; const m = /Latest (.+) by (.+)$/.exec(c.tip ?? ''); const latest = m ? { on: m[1], by: m[2] } : undefined; return row?.id != null ? <LiveNotesCell scope={`fx:${location.hash.split('?')[0]}`} id={String(row.id)} name={rowName(row)} count={n} latest={latest} /> : <NotesCell count={n} latest={latest} />; }
    case 'acts': return actions(c, row, row ? rowName(row) : '');
    case 'visa': return <LiveVisaCell id={String(row?.id)} name={row ? rowName(row) : ''} record={c.record as VisaRecord} />;
    case 'raw':
      if (/\bcell-edit\b/.test(c.html ?? '')) return <button type="button" className="cell-edit text-grey-500" aria-label="Assign"><Icon name="v:add" size={16} /></button>;
      if (/data-act="dateAct"/.test(c.html ?? '')) return row?.id != null ? <DatesLive id={String(row.id)} name={rowName(row)} state="Waiting" /> : <ProgramDatesCell />;
      if (/^<span class="flex items-center gap-2 min-w-0"><svg/.test(c.html ?? '')) { const code = /viewBox="0 0 30 30"/.test(c.html) ? 'UK' : /viewBox="0 0 4 4"/.test(c.html) ? 'ES' : ''; if (code) return <CountryCell code={code} />; }
      if (!/\bpst-tag\b/.test(c.html ?? '')) return <span className="cell">{c.t}</span>;
      return <PaxStatusCell base={statusOf(c.t)} program={pstProgram(c)} row={row} />;
    case 'flags': return <CountryCell codes={(c.names as string[]).map((n) => COUNTRY[n]).filter(Boolean)} />;
    case 'cc': return <CountryCell code={COUNTRY[c.t]} />;
    case 'school': return <SchoolCell school={c.name} city={String(c.city)} />;
    case 'next': return <span className="inline-flex items-center gap-1"><Button size="40" className="!text-sm whitespace-nowrap">{c.t}</Button><IconButton icon="v:kebab" iconSize={18} aria-label="More actions for this application" size="36" radius="lg" /></span>;
    case 'appt': { const st: AppointmentState = /yellow|C27803/i.test(c.color) ? 'pending' : /green|0E9F6E/i.test(c.color) ? 'confirmed' : /red|E02424/i.test(c.color) ? 'declined' : 'none'; return <AppointmentCell date={c.t} state={(({ 'Pending Schedule': 'pending', 'Confirmed Schedule': 'confirmed', 'Declined Schedule': 'declined', 'No Show': 'none' }) as Record<string, AppointmentState>)[c.tip] ?? st} />; }
    case 'satog': return <SaTogCell c={c} />;
    case 'node': return c.node as ReactNode;
    case 'linv': return <div className="leading-tight"><span className={clsx('cell font-medium', c.sub ? 'line-through text-grey-500' : 'text-primary-1000')}>{c.t}</span>{c.sub ? <div className="text-[11px] text-grey-600 mt-0.5">{c.sub}</div> : null}</div>;
    case 'lamt': return <span className={clsx('tnum', c.vo && 'line-through text-grey-500')}>{c.t}</span>;
    case 'lbal': return <div className="leading-tight"><span className="tnum">{c.t}</span>{(c.lines as string[]).map((t, i) => <div key={t} className={clsx('text-[11px] text-grey-600', i ? 'mt-0.5' : /^Kept/.test(t) ? 'mt-1' : 'mt-0.5')}>{t}</div>)}</div>;
    case 'lpill': return <LedgerPill status={c.t} />;
    case 'lpamt': return <div className="leading-tight"><span className="tnum">{c.t}</span>{c.back ? <div className="text-[11px] text-grey-600 tnum">{c.back}</div> : null}</div>;
    case 'lpst': return <div className="leading-tight"><LedgerPill status={c.t} />{c.kept ? <div className="text-[11px] text-grey-600 mt-1">{c.kept}</div> : null}</div>;
    case 'linvacts': return (
      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <IconButton variant="ghost" icon="v:eye" iconSize={18} aria-label="eye" className="!p-1.5 !rounded-lg hover:!bg-primary-100 text-grey-700" />
        <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg shrink-0" aria-label={`Invoice actions ${c.no}`} aria-haspopup="menu" onClick={(e) => openInvoiceMenu(c.id, c.no, e.currentTarget)}><Icon name="v:kebab" size={16} /></button>
      </div>
    );
    case 'lpacts': return (
      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="p-1 rounded hover:bg-primary-100" data-msg="Payment details — not part of this flow" aria-label="View"><Icon name="v:eye" size={20} color="var(--c-grey-800)" /></button>
        <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg !border-0 hover:!bg-primary-100" aria-label={`More actions for ${c.no}`} aria-haspopup="menu" onClick={(e) => openPaymentMenu(c.id, c.no, e.currentTarget)}><Icon name="v:kebab" size={18} /></button>
      </div>
    );
    default: return <span className="cell">{c.t}</span>;
  }
}

export type FixtureTableRow = TableRow & { cells: CellDesc[] };

/** Columns for a fixture: one per header, rendering the extracted cell. The first column is the sticky name column; `Actions` is `act`. */
/** Header icon of a fixture column, as the prototype's `colIco` draws it: `tc-x` → `tc:x`, others → `vx:x`.
 *  `gen` = the header has no icon of its own (the extractor met the column-filter glyph first), e.g. Photo: the prototype draws none. */
export function colIcon(c: FixtureCol): string | undefined {
  if (!c.ico) return undefined;
  if (c.ico === 'gen') return undefined;
  return c.ico.startsWith('tc-') ? `tc:${c.ico.slice(3)}` : `vx:${c.ico}`;
}
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** ISO date (`2026-11-28`) of a cell text that starts with a date (`28 Nov 2026`, `30 May 2027 · 6:00 AM`), or `''`. */
export const isoOfText = (t: string): string => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(t.trim())) return t.trim();
  const us = /^(\w{3}) (\d{1,2}), (\d{4})/.exec(t.trim()) /* `Sep 03, 2026` */;
  if (us && MON.includes(us[1])) return `${us[3]}-${String(MON.indexOf(us[1]) + 1).padStart(2, '0')}-${us[2].padStart(2, '0')}`;
  const m = /^(\d{1,2}) (\w{3,4}) (\d{4})/.exec(t.trim());
  const mon = m ? MON.indexOf(m[2].slice(0, 3)) + 1 : 0;
  return m && mon ? `${m[3]}-${String(mon).padStart(2, '0')}-${m[1].padStart(2, '0')}` : '';
};
/** Plain text of one extracted cell (sort, column filter, Filter panel, Group by): the status word of an application / document / invoice cell, the person without initials, the date of a flight. */
export function cellText(x: CellDesc | undefined): string {
  if (!x) return '';
  switch (x.k) {
    case 'app': return /status (.+?) —/.exec(String(x.a))?.[1] ?? '';
    case 'doc': return /^.+?: (.+?)\. Show/.exec(String(x.a))?.[1] ?? '';
    case 'inv': return String(x.tip ?? '').split(' · ')[0];
    case 'flight': return String(x.fl?.date ?? '');
    case 'fc': { const v = x.v === '—' ? '' : String(x.v ?? ''); return x.fc === 'assigned' || x.fc === 'partner' ? v.replace(/^[A-Z]{1,2}\s/, '') : v; }
    case 'pax': case 'who': return String(x.name ?? '');
    case 'fit': return (x.items as string[] | undefined ?? []).join(', ');
    case 'pl': return String((x.pv as PlView | undefined)?.state ?? x.t ?? '');
    default: return String(x.t ?? x.name ?? x.a ?? x.v ?? x.names ?? '');
  }
}

/* Column filters copied as the prototype has them, faults included (Saeed, 15 Dec: match it literally first, fix later):
   day counts listed as raw numbers (`fv` = days), Products / Program offered date presets (`dv` set), phone numbers listed with their flag. */
const DIAL_FLAG: Record<string, string> = { '+20': '🇪🇬', '+962': '🇯🇴', '+966': '🇸🇦', '+971': '🇦🇪', '+965': '🇰🇼', '+974': '🇶🇦', '+973': '🇧🇭', '+968': '🇴🇲', '+961': '🇱🇧', '+964': '🇮🇶', '+212': '🇲🇦', '+216': '🇹🇳', '+213': '🇩🇿', '+249': '🇸🇩', '+1': '🇺🇸', '+44': '🇬🇧' };
export const withFlag = (t: string) => { const c = /^(\+\d{1,3})\s/.exec(t.trim()); return c && DIAL_FLAG[c[1]] ? `${DIAL_FLAG[c[1]]} ${t.trim()}` : t; };
const dayNum = (t: string) => (/^Today/.test(t) ? '0' : /^Yesterday/.test(t) ? '1' : (/^(\d+) days?/.exec(t)?.[1] ?? t));
function protoFilter(f: TableFixture, i: number): DataTableColumn<FixtureTableRow>['filter'] | undefined {
  const lab = f.cols[i].label; const c0 = f.rows[0]?.cells[i];
  if (lab === 'Applications Age' || (lab === 'Last update' && c0?.k === 'two')) return { kind: 'choice', values: (r: FixtureTableRow) => { const t = cellText(r.cells[i]); return t ? [dayNum(t)] : []; } };
  if ((f.route === 'accounting' && lab === 'Products') || (f.route === 'commissions' && lab === 'Program')) return { kind: 'date', date: () => 'n/a' };
  if (c0?.k === 'fc' && (c0.fc === 'wa' || (c0.fc === 'phone' && f.route === 'system-users'))) return { kind: 'choice', values: (r: FixtureTableRow) => { const t = cellText(r.cells[i]); return t ? [withFlag(t)] : []; } };
  return undefined;
}
export function fixtureColumns(f: TableFixture): DataTableColumn<FixtureTableRow>[] {
  return f.cols.map((c, i) => {
    const act = c.label === 'Actions';
    const sample = f.rows.slice(0, 40).map((r) => cellText(r.cells[i])).filter(Boolean);
    const isDate = !act && i > 0 && sample.length > 0 && sample.filter((t) => !!isoOfText(t)).length >= sample.length * 0.8 /* a few "Add dates" cells keep the date filter */;
    const isNotes = !act && f.rows[0]?.cells[i]?.k === 'notes';
    return {
      key: act ? 'act' : `c${i}`,
      label: c.dot ? <span className="inline-flex items-center gap-1.5"><span className={c.dot} />{c.label}</span> : c.label,
      title: c.label,
      icon: colIcon(c),
      width: c.w,
      sortable: c.sort,
      filter: i === 0 ? false : protoFilter(f, i) ?? (f.rows[0]?.cells[i]?.k === 'pl' ? { kind: 'statusHost', statuses: PL_STATES, hosts: () => PLACEMENTS.map((p) => p.host), status: (r: FixtureTableRow) => cellText(r.cells[i]), rowHosts: (r: FixtureTableRow) => hostsOf(r.cells[i]?.pv as PlView | undefined) } : f.rows[0]?.cells[i]?.k === 'visa' ? { kind: 'statusDate', label: 'Visa status', options: VISA_STATUSES, status: (r: FixtureTableRow) => cellText(r.cells[i]), date: (r: FixtureTableRow) => String(r.cells[i]?.date ?? '') } : f.rows[0]?.cells[i]?.k === 'fc' && f.rows[0]?.cells[i]?.fc === 'age' ? { kind: 'date', date: (r: FixtureTableRow) => { const a = parseInt(String(r.cells[i]?.v ?? ''), 10); return a ? `${new Date().getFullYear() - a}-06-15` : ''; } /* prototype: Age filters by the date of birth (`dv: dob`) */ } : f.rows[0]?.cells[i]?.k === 'app' ? { kind: 'choice', options: APPLICATION_STATUSES } : isDate ? { kind: 'date', date: (r: FixtureTableRow) => isoOfText(cellText(r.cells[i])) }
        : isNotes ? { kind: 'notes', dates: () => [], count: (r: FixtureTableRow) => parseInt(String(r.cells[i]?.t ?? '0'), 10) || 0 } : undefined),
      render: (r: FixtureTableRow) => renderCell(r.cells[i], r),
      text: (r: FixtureTableRow) => cellText(r.cells[i]),
      /* a few columns sort by the record's raw value, not by what the cell shows (`sv`) */
      ...(f.rows[0]?.cells[i]?.sv !== undefined ? { sortValue: (r: FixtureTableRow) => String(r.cells[i]?.sv) } : null),
    } as DataTableColumn<FixtureTableRow>;
  });
}
export const fixtureRows = (f: TableFixture): FixtureTableRow[] => f.rows.map((r) => ({ id: r.id, cells: r.cells, ...(r.cls.includes('dup') ? { dup: true } : {}), ...((r as { arch?: number }).arch ? { arch: 1 } : {}), ...((r as { pay?: string }).pay ? { pay: (r as { pay?: string }).pay } : {}) }));
export { clsx };

/** Tabs of a fixture page (`.tabrow` text `Pending review 800`) as `Tabs` items. */
export function fixtureTabs(f: { tabs?: Array<{ t: string; on: boolean }> }): { items: Array<{ label: string; count?: string }>; active: string } {
  const items = (f.tabs ?? []).map(({ t }) => { const m = /^(.*?)\s+(\d[\d,]*)$/.exec(t); return m ? { label: m[1], count: m[2] } : { label: t }; });
  return { items, active: (f.tabs ?? []).map((x, i) => (x.on ? items[i].label : '')).find(Boolean) ?? items[0]?.label };
}
