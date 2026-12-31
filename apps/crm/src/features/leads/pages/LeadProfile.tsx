import { PartnerCell } from '@/components/organisms/DataTable/cells/PartnerCell';
import { enrollMenuItems } from '@crm/shared/profile/enrollMenu';
import { askedLeadTab, clearLeadTab } from '@crm/shared/profile/profileTab';
// Page `LeadProfile` — one component per state; ../routes.ts says which one each route renders.
import { ProfileTags } from '@crm/shared/profile/ProfileTags';
import { useLeadAppts } from '@crm/shared/profile/leadAppts';
import { useWantedTab } from '@crm/shared/tia/pageTab';
import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ProfilePage } from '@/components/templates/ProfilePage';
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { ApplicationTab } from '@/components/organisms/ApplicationTab';
import { ProfileHeaderDot, ProfileHeaderDropdown } from '@/components/molecules/ProfileHeaderDropdown';
import { ChannelActions, Initials } from '@/components/templates/ProfilePage/parts';
import { Avatar } from '@/components/atoms/Avatar';
import { CopyText } from '@/components/molecules/CopyText';
import { EditableField } from '@/components/molecules/EditableField';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { FieldEditor } from '@/components/molecules/FieldEditor';
import { ConfirmDialog } from '@/components/molecules/ConfirmDialog';
import { ChannelDialog, type ChannelKind } from '@/components/organisms/ChannelDialog';
import { EnrollPopover } from '@/components/organisms/EnrollPopover';
import { ProgramsInterestedTab } from '@/components/organisms/ProgramsInterestedTab';
import { AppointmentsTab } from '@/components/organisms/AppointmentsTab';
import { DocumentsTab } from '@/components/organisms/DocumentsTab';
import { NotesTasksTab } from '@/components/organisms/NotesTasksTab';
import { ActivityLogsTab } from '@/components/organisms/ActivityLogsTab';
import type { LeadRow } from '@/components/organisms/DataTable/samples';
import { resourceKey, useResource, type ResourceKey } from '@crm/data';
import { toast, undoToast } from '@crm/shared/toast/toast';
import { LpField, type LpKind } from '../lpFields';
import { LABEL_NAMES, LEAD_ST, PARTNERS, STAFF } from '@crm/shared/table/fc';

/** `lead-profiles`: header and card data of every lead (`packages/mocks/scripts/extract-lead-profiles.py`). */
interface LeadProfileRec {
  h: { name: string; code: string; email: string; phone: string; assigned: string; source: string; status: string; rank: string; enrolled: number };
  c: { gender?: string; english?: string; programs: string[]; enrolledIn: string[]; majors: string[]; university?: string; dob?: string;
    screening?: { date: string; interview?: { type: string; title: string; time: string; tz: string; platform?: string; link?: string; who?: string } } | null;
    logs: [string, string][] };
}
type ProgRow = { id: string; name: string; code: string; status: string; start: string; deadline: string; stages: number; responses: number };
type MajorCell = { k: string; a?: string; b?: string; name?: string; city?: string; t?: string };

const LSRC = ['Facebook Ads', 'Instagram', 'Website', 'WhatsApp', 'Referral', 'Walk-in'];
const ENG = ['Beginner', 'Intermediate', 'Advanced', 'Upper intermediate'];
const EXP = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai'];
const SAP = ['Engineering in Germany', 'Business in the UK', 'Medicine in Hungary', 'Design in Italy', 'Computer Science in the Netherlands', 'Fashion in France', 'Law in Ireland', 'Architecture in Spain'];
const PROG_OPTS = [...EXP, ...SAP];
const progCode = (v: string) => `#PRG-${2600 + Math.max(0, PROG_OPTS.indexOf(v)) * 7}`;
const TABS = ['Application', 'Programs Interested', 'Majors Interested', 'Appointments', 'Documents', 'Tasks', 'Activity Logs'];
const ME = 'Mohamed Saeed';
const nowText = () => { const d = new Date(); return d.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' }); };
const fmtDob = (d?: string) => (d ? new Date(`${d}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

const dmy = (d: Date) => `${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} ${d.getFullYear()}`;
/** The prototype's label colours (`LABELS`). */
const LABEL_PILL: Record<string, string> = { Design: 'bg-pink-100 text-pink-700', VIP: 'bg-teal-100 text-teal-700', Urgent: 'bg-red-100 text-red-600', Returning: 'bg-primary-100 text-primary-1000', 'Docs missing': 'bg-yellow-100 text-yellow-800' };
/** `#lead` / `#lead/<id>` — `pgLead`: the lead's header (source, English level, Archive, labels, channels, Enroll, ⋮), the status pipeline, Assigned to / Partner, and the seven tabs. */
export const Default = () => {
  const asked = decodeURIComponent(window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/')[1] ?? '') || 'L0';
  /* prototype `leadRec`: an id that is not a lead (a follow-up row's View) shows the first lead */
  const id = /^FU/.test(asked) ? 'L0' : asked;
  const file = useResource('lead-profiles' as ResourceKey);
  const rec = (file.data as unknown as { rows: Record<string, LeadProfileRec> } | undefined)?.rows[id];
  if (!rec) return file.isLoading ? null : <ProfilePage route="lead" profile={{ backLabel: 'Back to Leads', name: 'Lead not found', statusLabel: 'Current Status', status: '', stages: [], current: 0, tabs: [], tab: '' }} />;
  return <LeadPage key={asked} id={id} rec={rec} untagged={id !== asked} />;
};

/* prototype `S.lead.enrolled`: once a lead is enrolled from this header, the header says "Enrolled" */
let headerEnrolled = false;

function LeadPage({ id, rec, untagged }: { id: string; rec: LeadProfileRec; untagged?: boolean }) {
  const go = useNavigate();
  const qc = useQueryClient();
  const leads = useResource('leads');
  const progs = useResource('sample__programs');
  const majorsFx = useResource('sa_majors' as ResourceKey);
  const row = ((leads.data ?? []) as unknown as LeadRow[]).find((r) => String(r.id) === id);
  /** Writes one field of the lead row (the Leads table and side panel read the same row). Returns the undo. */
  const write = (patch: (r: LeadRow) => LeadRow) => {
    const key = resourceKey('leads');
    const old = qc.getQueryData<LeadRow[]>(key);
    qc.setQueryData<LeadRow[]>(key, (rs) => rs?.map((r) => (String(r.id) === id ? patch(r) : r)));
    return () => { if (old) qc.setQueryData(key, old); };
  };
  const h = rec.h;
  const status = row?.status ?? h.status;
  const source = row?.src ?? h.source;
  const eng = row?.f.eng ?? rec.c.english ?? '';
  const assigned = row ? row.assigned : h.assigned;
  const partner = row?.f.partner ?? '';
  const labels = row?.labels ?? [];
  const archived = !!row?.archived;
  const interested = row?.prog ?? rec.c.programs;
  const enrolled: string[] = (row as { progs?: string[] } | undefined)?.progs ?? rec.c.enrolledIn;
  const [majors, setMajors] = useState<string[]>(rec.c.majors);
  const [tab, setTab] = useState(askedLeadTab);
  useEffect(clearLeadTab, []);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [lpEdit, setLpEdit] = useState<Record<string, boolean>>({});
  const [ov, setOvs] = useState<Record<string, string>>({});
  const [appMore, setAppMore] = useState<HTMLElement | null>(null);
  const [logs, setLogs] = useState<{ action: string; time: string }[]>([]);
  const log = (action: string) => setLogs((l) => [{ action, time: nowText() }, ...l]);
  const [menu, setMenu] = useState<{ kind: 'source' | 'eng' | 'status' | 'enroll' | 'more' | 'progAdd' | 'majAdd'; anchor: HTMLElement } | null>(null);
  const [edit, setEdit] = useState<{ kind: 'assigned' | 'partner' | 'labels'; anchor: HTMLElement } | null>(null);
  const [chan, setChan] = useState<ChannelKind | null>(null);
  const [enroll, setEnroll] = useState<{ program: string; step: 'ask' | 'enrolling' | 'done' } | null>(null);
  const [del, setDel] = useState(false);
  const [apTab, setApTab] = useState<'Upcoming' | 'Past'>('Upcoming');
  useWantedTab('lead', (t) => { setTab(t); setApTab('Upcoming'); }) /* Ask Tia added an appointment: open on Appointments (prototype `S.lead.tab`) */;
  const [docTab, setDocTab] = useState<'Required' | 'Other'>('Required');
  const [ntTab, setNtTab] = useState<'Notes' | 'Tasks'>('Tasks');
  const first = h.name.split(' ')[0];

  const setStatus = (v: string) => {
    if (v === status) return;
    const prev = status;
    const undo = write((r) => ({ ...r, status: v }));
    log(`changed the status to ${v}`);
    toast(`Status changed to ${v}`, () => { undo(); log(`changed the status back to ${prev}`); });
  };
  const ovv = (k: string, d: string) => (k in ov ? ov[k] : d);
  const setOv = (k: string) => (v: string) => { const had = k in ov; const prev = ov[k]; setOvs((o) => ({ ...o, [k]: v })); return () => setOvs((o) => { const n = { ...o }; if (had) n[k] = prev; else delete n[k]; return n; }); };
  const F = (k: string, label: string, kind: LpKind, val: string, options?: string[]) => <LpField def={{ k, label, kind, options }} value={val} onSave={setOv(k)} onLog={log} />;
  const D = { name: ovv('lname', h.name), email: ovv('email', h.email), phone: ovv('phone', h.phone), wa: ovv('wa', (row?.f as { wa?: string } | undefined)?.wa || '—' /* prototype: no WhatsApp number until one is added */), dob: ovv('age', rec.c.dob ?? ''), gender: ovv('gender', row?.f.gender || rec.c.gender || ''), eng: ovv('eng', eng), nat: ovv('nat', 'Egypt'), country: ovv('country', ''), city: ovv('city', '') };
  /* prototype `lpInfo`: the earliest open follow-up and the last log entry (a lead starts with one 10 days ago) */
  const fuDate = (rec.c as { notes?: { next?: { date?: string } } }).notes?.next?.date;
  const nextFu = fuDate ? dmy(new Date(`${fuDate}T00:00`)) : '—';
  const lastUpdate = logs.length ? `${dmy(new Date())}, ${logs[0].time}` : `${dmy(new Date(Date.now() - 10 * 864e5))}, 2:11 PM`;
  const MAIN = { key: 'main', title: 'Main Information', editing: !!lpEdit.main, fields: [
    { label: 'Full Name', value: D.name, edit: F('lname', 'Full Name', 'short', D.name) }, { label: 'Email', value: <CopyText value={D.email} label="Email" />, edit: F('email', 'Email', 'email', D.email) }, { label: 'Phone Number', value: <CopyText value={D.phone} label="Phone number" />, edit: F('phone', 'Phone Number', 'phone', D.phone) },
    { label: 'Whatsapp Number', value: <CopyText value={D.wa} label="WhatsApp number" />, edit: F('wa', 'Whatsapp Number', 'phone', D.wa) }, { label: 'Date of Birth', value: fmtDob(D.dob), edit: F('age', 'Date of Birth', 'date', D.dob) },
    { label: 'Gender', value: D.gender || '—', edit: F('gender', 'Gender', 'dd', D.gender, ['Male', 'Female']) }, { label: 'English Level', value: D.eng || '—', edit: F('eng', 'English Level', 'dd', D.eng, ['Beginner', 'Lower intermediate', 'Intermediate', 'Upper intermediate', 'Advanced']) }] };
  const PERS = { key: 'pers', title: 'Personal Information', editing: !!lpEdit.pers, fields: [{ label: 'Nationality', value: D.nat, edit: F('nat', 'Nationality', 'country', D.nat) }, { label: 'Country of Residence', value: D.country, edit: F('country', 'Country', 'country', D.country) }, { label: 'City', value: D.city, edit: F('city', 'City', 'short', D.city) }] };
  const progRows = useMemo(() => {
    const all = (progs.data ?? []) as unknown as ProgRow[];
    return interested.map((n, i) => { const p = all.find((x) => x.name === n); return { id: `${i}-${n}`, name: n, code: p?.code ?? progCode(n), status: p?.status ?? 'Active', start: p?.start ?? '—', end: p?.deadline ?? '—', stages: String(p?.stages ?? '—'), responses: p?.responses ?? 0, enrolled: enrolled.includes(n) }; });
  }, [interested, enrolled, progs.data]);
  const majRows = useMemo(() => {
    const fx = (majorsFx.data as unknown as { rows: { cells: MajorCell[] }[] } | undefined)?.rows ?? [];
    return majors.map((m, i) => {
      const [name, school = ''] = m.split(' · ');
      const hit = fx.find((r) => r.cells[0]?.a === name && r.cells[1]?.name === school);
      return { id: `${i}-${m}`, name, school, country: hit?.cells[1]?.city ?? '—', level: hit?.cells[0]?.b ?? '—', intake: hit?.cells[3]?.t ?? '—' };
    });
  }, [majors, majorsFx.data]);
  const sc = rec.c.screening;
  const appts = sc?.interview ? [{
    id: 'scr', day: String(new Date(`${sc.date}T00:00`).getDate()), month: new Date(`${sc.date}T00:00`).toLocaleString('en', { month: 'short' }), title: sc.interview.title, time: `${sc.interview.time} · ${sc.interview.tz}`,
    who: sc.interview.who ? { name: sc.interview.who, email: '' } : undefined, location: (sc.interview.type === 'Online' ? 'meet' : 'place') as 'meet' | 'place', locationText: sc.interview.type === 'Online' ? (sc.interview.link ? sc.interview.platform ?? 'Online' : `${sc.interview.platform ?? 'Online'} · Link not added yet`)
      : ([(sc.interview as { country?: string }).country, (sc.interview as { city?: string }).city].filter(Boolean).join(', ') || 'Location not added yet'),
    status: 'Upcoming' as never, action: 'Reschedule' as never,
  }] : [];
  const added = useLeadAppts(id) /* Ask Tia's "Add Appointment" (prototype `lpApList`) */;
  const allAppts = [...appts, ...added];
  const periods = [{ title: 'Today', entries: logs.map((l) => ({ actor: ME, action: l.action, time: l.time })), empty: !logs.length }, { title: 'Earlier', entries: rec.c.logs.map(([a, t]) => ({ actor: ME, action: a, time: t })) }];
  const download = () => {
    const lines = [`Application — ${D.name} (${h.code})`, '', 'Main Information', ...([['Full Name', D.name], ['Email', D.email], ['Phone Number', D.phone], ['Whatsapp Number', D.wa], ['Date of Birth', fmtDob(D.dob)], ['Gender', D.gender || '—'], ['English Level', D.eng || '—']] as const).map(([a, b]) => `  ${a}: ${b}`), '', 'Personal Information', `  Nationality: ${D.nat || '—'}`, `  Country of Residence: ${D.country || '—'}`, `  City: ${D.city || '—'}`];
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' })); a.download = `${h.code}-application.txt`; a.click(); } catch { /* download blocked */ }
    log('downloaded the application'); toast('Application downloaded');
  };
  const enrollItems = enrollMenuItems(enrolled, EXP, SAP);
  const body = {
    Application: <ApplicationTab layout="fields" lead sections={[MAIN, PERS].map((s) => ({ ...s, open: open[s.key] !== false }))} onToggle={(k, o) => setOpen({ ...open, [k]: o })}
      onDownload={download} onEditSection={(k) => { const on = !lpEdit[k]; setLpEdit({ ...lpEdit, [k]: on }); if (on) setOpen({ ...open, [k]: true }); }}
      onMore={() => setAppMore((document.activeElement as HTMLElement | null) ?? null)} />,
    'Programs Interested': <ProgramsInterestedTab kind="programs" first={first} rows={progRows}
      onAdd={() => { const el = document.activeElement as HTMLElement | null; if (PROG_OPTS.every((p) => interested.includes(p))) toast('All programs are already added'); else if (el) setMenu({ kind: 'progAdd', anchor: el }); }}
      onExport={() => toast('Export downloaded')}
      onRemove={(rid) => { const n = progRows.find((r) => r.id === rid)?.name; if (!n) return; const undo = write((r) => ({ ...r, prog: r.prog.filter((x) => x !== n) })); log(`removed ${n} from interested programs`); toast(`${n} removed from interested programs`, undo); }} />,
    'Majors Interested': <ProgramsInterestedTab kind="majors" first={first} rows={majRows}
      onAdd={() => { const el = document.activeElement as HTMLElement | null; if (el) setMenu({ kind: 'majAdd', anchor: el }); }}
      onRemove={(rid) => { const m = majRows.find((r) => r.id === rid); if (!m) return; const prev = majors; setMajors(majors.filter((x) => !x.startsWith(`${m.name} · ${m.school}`))); toast(`${m.name} removed from interested majors`, () => setMajors(prev)); }} />,
    Appointments: <AppointmentsTab items={apTab === 'Upcoming' ? allAppts : []} total={allAppts.length} upcomingCount={allAppts.length} pastCount={0} tab={apTab} onTabChange={setApTab}
      onAdd={() => toast('Add appointment — not part of this flow')} onDateRange={() => toast('Date range — not part of this flow')} />,
    Documents: <DocumentsTab first={first} tab={docTab} onTabChange={setDocTab} items={[]} requiredCount={0} otherCount={0} noDocuments
      onRequest={() => toast('Request documents — not part of this flow')} onUpload={() => toast('Upload — not part of this flow')} />,
    Tasks: <NotesTasksTab tab={ntTab} onTabChange={setNtTab} notes={[]} tasks={[]} onAdd={() => toast('Add task — not part of this flow')} />,
    'Activity Logs': <ActivityLogsTab kind="lead" periods={periods} onSelectDate={() => toast('Date range — not part of this flow')} />,
  }[tab];

  return (
    <>
      <ProfilePage
        route="lead"
        profile={{
          tags: untagged ? undefined : <ProfileTags email={h.email} current="lead" />,
          backLabel: 'Back to Leads', onBack: () => go('/leads'), gap: true, avatar: <Initials text={h.name.split(' ').map((x) => x[0]).slice(0, 2).join('')} />,
          name: <><span>{h.name}</span><span className="text-sm font-normal text-grey-600">{h.code}</span><CopyText variant="button" value={`${h.name}\n${h.phone}\n${h.email}`} label="Name, phone and email" />{archived ? <span className="pill !h-6 bg-grey-100 text-grey-700 !text-xs">Archived</span> : null}</>,
          sub: <>
            <ProfileHeaderDropdown variant="pdd" value={source} open={menu?.kind === 'source'} onClick={(e) => setMenu({ kind: 'source', anchor: e.currentTarget })} />
            <ProfileHeaderDot />
            <ProfileHeaderDropdown variant="pdd" value={eng || 'English level'} open={menu?.kind === 'eng'} onClick={(e) => setMenu({ kind: 'eng', anchor: e.currentTarget })} />
          </>,
          right: <ChannelActions
            onChannel={(c) => { if (c !== 'Skype') setChan(c); }}
            moreOpen={menu?.kind === 'more'} onMore={(a) => setMenu({ kind: 'more', anchor: a })}
            end={<>{headerEnrolled ? <span className="h-10 px-3 rounded-xl bg-green-100 text-green-500 text-sm font-medium inline-flex items-center gap-2" data-tip={`Enrolled in:\n${enrolled.join('\n') || 'a program'}`}><Icon name="v:tickCircle" size={18} color="var(--c-green-500)" />Enrolled</span> : null}<Button variant="primary" size="40" iconLeft="v:enroll" iconSize={18} className="!px-3" onClick={(e) => setMenu({ kind: 'enroll', anchor: e.currentTarget })}>Enroll</Button></>}
            lead={<>
              <Button variant="white" size="40" className="!px-3" onClick={() => { const undo = write((r) => ({ ...r, archived: !archived })); log(archived ? 'unarchived this lead' : 'archived this lead'); undoToast(archived ? 'Lead unarchived' : 'Lead archived', undo); }}>
                <span className="inline-flex text-grey-700"><Icon name="vx:archive" size={18} /></span>{archived ? 'Unarchive' : 'Archive'}
              </Button>
              <div className="lp-lbl min-h-10 flex items-center rounded-xl border border-primary-200 bg-white px-1 max-w-[320px]" onClickCapture={(e) => { const c = (e.target as HTMLElement).closest<HTMLElement>('.fc'); if (c) { e.stopPropagation(); setEdit({ kind: 'labels', anchor: c }); } }}>
                <EditableField type="multi" label="Labels" value={labels} pill={(x: string) => LABEL_PILL[x] ?? 'bg-grey-100 text-grey-700'} />
              </div>
            </>} />,
          statusLabel: 'Current Status', status, stages: LEAD_ST, current: Math.max(0, LEAD_ST.indexOf(status)),
          onStage: (i) => setStatus(LEAD_ST[i]), onStatusClick: () => { const el = document.activeElement as HTMLElement | null; if (el && el !== document.body) setMenu({ kind: 'status', anchor: el }); },
          assigned: <span className="ml-auto text-xs text-grey-600 inline-flex items-center gap-1.5">Assigned to <span className="lp-edit" onClickCapture={(e) => { const c = (e.target as HTMLElement).closest<HTMLElement>('.fc'); if (c) { e.stopPropagation(); setEdit({ kind: 'assigned', anchor: c }); } }}><EditableField type="single" label="Assigned to" value={assigned} render={(v: string) => <><Avatar name={v} size={20} /><span className="cell">{v}</span></>} /></span></span>,
          info: <div className="flex items-center gap-x-8 gap-y-2 flex-wrap mt-4 px-1">
            <span className="flex items-center gap-2 text-sm text-grey-600"><Icon name="v:building" size={16} color="var(--c-grey-600)" /><span>Partner</span>
              <span className="font-medium text-grey-900 lp-edit" onClickCapture={(e) => { const c = (e.target as HTMLElement).closest<HTMLElement>('.fc'); if (c) { e.stopPropagation(); setEdit({ kind: 'partner', anchor: c }); } }}><PartnerCell value={partner || null} /></span></span>
            {([['v:calendar', 'Next Follow Up', nextFu], ['v:activity', 'Last Update', lastUpdate]] as const).map(([icon, label, v]) => (
              <span key={label} className="flex items-center gap-2 text-sm text-grey-600"><Icon name={icon} size={16} color="var(--c-grey-600)" /><span>{label}</span><span className="font-medium text-grey-900">{v}</span></span>
            ))}
          </div>,
          tabs: TABS, tab, onTab: setTab,
          children: body,
        }}
      />
      {menu?.kind === 'source' || menu?.kind === 'eng' ? (
        <DropdownMenu open anchor={menu.anchor} items={menu.kind === 'source' ? LSRC : ENG} current={menu.kind === 'source' ? source : eng} onClose={() => setMenu(null)}
          onPick={(v) => {
            const k = menu.kind; setMenu(null);
            if (k === 'source') { write((r) => ({ ...r, src: v })); log(`changed the source to ${v}`); } else { write((r) => ({ ...r, f: { ...r.f, eng: v } })); log(`changed the English level to ${v}`); }
          }} />
      ) : null}
      {menu?.kind === 'status' ? <DropdownMenu open anchor={menu.anchor} items={LEAD_ST} current={status} onClose={() => setMenu(null)} onPick={(v) => { setMenu(null); setStatus(v); }} /> : null}
      {menu?.kind === 'enroll' ? <DropdownMenu open anchor={menu.anchor} items={enrollItems} search onClose={() => setMenu(null)} onPick={(v) => { setMenu(null); setEnroll({ program: v, step: 'ask' }); }} /> : null}
      {menu?.kind === 'progAdd' ? <DropdownMenu open anchor={menu.anchor} search items={PROG_OPTS.filter((p) => !interested.includes(p))} onClose={() => setMenu(null)}
        onPick={(v) => { setMenu(null); const undo = write((r) => ({ ...r, prog: [...r.prog, v] })); log(`added ${v} to interested programs`); toast(`${v} added to interested programs`, undo); }} /> : null}
      {menu?.kind === 'majAdd' ? (() => {
        const fx = (majorsFx.data as unknown as { rows: { cells: MajorCell[] }[] } | undefined)?.rows ?? [];
        const opts = fx.map((r) => `${r.cells[0]?.a} · ${r.cells[1]?.name}`).filter((m) => !majors.includes(m));
        return <DropdownMenu open anchor={menu.anchor} search items={opts} onClose={() => setMenu(null)} onPick={(v) => { setMenu(null); const prev = majors; setMajors([...majors, v]); toast(`${v.split(' · ')[0]} added to interested majors`, () => setMajors(prev)); }} />;
      })() : null}
      {menu?.kind === 'more' ? (
        <DropdownMenu open anchor={menu.anchor} right items={[{ label: 'Edit lead info', icon: 'v:edit' }, { label: 'Add label', icon: 'v:note' }, { label: 'Delete lead', icon: 'v:trash', danger: true }]} onClose={() => setMenu(null)}
          onPick={(v) => {
            const a = menu.anchor; setMenu(null);
            if (v === 'Edit lead info') { setTab('Application'); setOpen({}); }
            else if (v === 'Add label') { const c = document.querySelector<HTMLElement>('.lp-lbl .fc-multi') ?? a; setEdit({ kind: 'labels', anchor: c }); }
            else setDel(true);
          }} />
      ) : null}
      {edit ? (
        <FieldEditor anchor={edit.anchor} onCancel={() => setEdit(null)}
          {...(edit.kind === 'labels' ? { type: 'multi' as const, label: 'Labels', options: LABEL_NAMES, value: labels }
            : edit.kind === 'assigned' ? { type: 'single' as const, label: 'Assigned to', options: STAFF, search: true, noneLabel: 'Unassigned', value: assigned || null }
              : { type: 'single' as const, label: 'Partner', options: PARTNERS, noneLabel: 'No partner', value: partner || null })}
          onSave={(v) => {
            const k = edit.kind; setEdit(null);
            const undo = k === 'labels' ? write((r) => ({ ...r, labels: (v as string[]) ?? [] })) : k === 'assigned' ? write((r) => ({ ...r, assigned: (v as string) || '' })) : write((r) => ({ ...r, f: { ...r.f, partner: (v as string) || '' } }));
            const lab = k === 'labels' ? 'Labels' : k === 'assigned' ? 'Assigned to' : 'Partner';
            log(`changed ${lab}`); toast(`${lab} updated`, undo);
          }} />
      ) : null}
      {chan ? (
        <ChannelDialog open kind={chan} name={h.name} phone={h.phone} email={h.email} whatsapp={h.phone} onClose={() => setChan(null)}
          onCopy={() => { try { void navigator.clipboard.writeText(h.phone); } catch { /* clipboard blocked */ } toast('Phone number copied'); }}
          onSend={() => { setChan(null); log(chan === 'Email' ? 'sent an email' : 'sent a WhatsApp message'); toast(`${chan === 'Email' ? 'Email' : 'WhatsApp message'} sent to ${first}`); }}
          onLogCall={(r) => { setChan(null); log(`logged a call — ${r.outcome}`); toast('Call logged'); }} />
      ) : null}
      {enroll ? (
        <EnrollPopover name={h.name} email={h.email} program={enroll.program} programCode={progCode(enroll.program)} step={enroll.step}
          onClose={() => setEnroll(null)}
          onEnroll={() => { setEnroll({ ...enroll, step: 'enrolling' }); window.setTimeout(() => { write((r) => { const progs = (r as { progs?: string[] }).progs ?? enrolled; return { ...r, progs: progs.includes(enroll.program) ? progs : [...progs, enroll.program] } as LeadRow; }); headerEnrolled = true; setEnroll({ program: enroll.program, step: 'done' }); }, 500); }}
          onOpenProfile={() => { setEnroll(null); go('/profile'); }} />
      ) : null}
      {appMore ? (() => { const ed = !!(lpEdit.main || lpEdit.pers); return (
        <DropdownMenu open anchor={appMore} items={[ed ? 'Finish editing' : 'Edit all sections', 'Expand all sections', 'Collapse all sections']} onClose={() => setAppMore(null)}
          onPick={(v) => { setAppMore(null); if (/Edit|Finish/.test(v)) { setLpEdit({ main: !ed, pers: !ed }); setOpen({ ...open, main: true, pers: true }); } else { const o = /Expand/.test(v); setOpen({ ...open, main: o, pers: o }); } }} />
      ); })() : null}
      {del ? (
        <ConfirmDialog open destructive title="Delete this lead?" confirmLabel="Delete" onCancel={() => setDel(false)}
          onConfirm={() => {
            setDel(false);
            const key = resourceKey('leads'); const old = qc.getQueryData<LeadRow[]>(key);
            qc.setQueryData<LeadRow[]>(key, (rs) => rs?.filter((r) => String(r.id) !== id));
            go('/leads'); undoToast('1 record moved to Trash', () => { if (old) qc.setQueryData(key, old); });
          }}>
          <p className="text-sm text-grey-800"><b>{h.name}</b> ({h.code}) will be moved to Trash and removed from Leads. You can undo it right after.</p>
        </ConfirmDialog>
      ) : null}
    </>
  );
}
