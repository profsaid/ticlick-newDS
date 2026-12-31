import { enrollMenuItems } from '@crm/shared/profile/enrollMenu';
import { PeekChat } from './PeekChat';
import { setLeadName, useLeadName } from './leadNames';
import { ParticipantPeek } from './ParticipantPeek';
import { slugOf } from '@crm/shared/status/paxStatus';
import { openUniTag, useProgramTabs } from './programTabs';

const EX_STG = ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'];
const CE_PROGRAMS = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai'];
const SA_PROGRAMS = ['Engineering in Germany', 'Business in the UK', 'Medicine in Hungary', 'Design in Italy', 'Computer Science in the Netherlands', 'Fashion in France', 'Law in Ireland', 'Architecture in Spain'];
const programCode = (v: string) => `#PRG-${2600 + Math.max(0, [...CE_PROGRAMS, ...SA_PROGRAMS].indexOf(v)) * 7}`;
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { EnrollPopover } from '@/components/organisms/EnrollPopover';
import { PhoneEditor } from '@/components/molecules/PhoneEditor';
import { PROGS, UNIS } from '@crm/shared/table/fc';
import { SI_MEMBERS } from './siMembers';
import { askLeadTab } from './profileTab';
import { toast as appToast } from '@crm/shared/toast/toast';
import { ScheduleAppointmentDrawer, type AppointmentValues } from '@/components/organisms/ScheduleAppointmentDrawer';
import { NotesPopover, type NotesPopoverNote } from '@/components/organisms/NotesPopover';
import { useNotes } from '@crm/shared/table/notes';
import { useSideNotes } from './useSideNotes';
import { toast as showToast } from '@crm/shared/toast/toast';
import { RankTag } from '@/components/atoms/RankTag';
import { FieldEditor } from '@/components/molecules/FieldEditor';
import { useMemo, useState } from 'react';
import { Toast } from '@/components/molecules/Toast';
import { SideProfile } from '@/components/organisms/SideProfile';
import { leadCards, type LeadCardsData } from '@/components/organisms/SideProfile/sections';
import { useCopyToast } from './useCopyToast';
import { useQueryClient } from '@tanstack/react-query';
import { useResource, resourceKey, type ResourceKey } from '@crm/data';

/** `lead-profiles` (`packages/mocks/scripts/extract-lead-profiles.py`): header fields and card data of every Leads row (`L…`) and Follow-ups row (`FU…`). */
interface ProfilesFile {
  rows: Record<string, { h: { name: string; code: string; email: string; phone: string; assigned: string; source: string; status: string; rank: string }; c: LeadCardsData }>;
}

const STATUSES = ['Qualified', 'High Q', 'No Answer', 'Contacted', 'Canceled', 'Interested', 'Price', 'Enrolled', 'Screened', 'Not Qualified'];
const RANKS = ['Hot', 'Warm', 'Cold'];
type Rec = ProfilesFile['rows'][string];

/** The lead side panel (`pvHtml`, kind `lead`) of a Leads or Follow-ups row: header with Status • Rank (editable, toast with Undo), the eight cards, Previous / Next over `ids`, Close, Open full profile.
 * 13 Dec (prototype `pvLead`, 19:44): every lead shows the "Lead" tag and opens on it; an enrolled lead's program tags follow, each opening that program's participant record
 * (the one with the lead's e-mail, else a copy of one — `leadPaxEnsure`). `back`: opened from a participant's Lead tag — its program tag goes back to that participant. */
export function LeadPeek({ id, ids, onChange, onClose, back, start }: { /** Open on this program's participant record instead of the lead. */ start?: string; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void; back?: { program: string; onBack: () => void } }) {
  const file = useResource('lead-profiles' as ResourceKey);
  const rec = (file.data as unknown as ProfilesFile | undefined)?.rows[id];
  const leads = useResource('leads');
  const progs = ((leads.data ?? []) as unknown as { id: string; progs?: string[] }[]).find((x) => x.id === id)?.progs ?? (rec?.c as { enrolledIn?: string[] } | undefined)?.enrolledIn ?? [];
  const tags = progs;
  const [vs, setVs] = useState({ id, v: start ?? 'lead' }) /* the panel opens on Lead again on another lead (Previous / Next) */;
  const view = vs.id === id ? vs.v : 'lead';
  const setView = (v: string) => setVs({ id, v });
  const pick = (p: string) => {
    if (openUniTag(p)) { onClose(); return; }
    if (!CE_PROGRAMS.includes(p)) return;
    if (back && p === back.program) back.onBack(); else setView(p);
  };
  const ce = view !== 'lead' ? view : '';
  const pax = useResource(`ce-profiles__${slugOf(ce || 'Travel in Turkey')}` as ResourceKey, { enabled: !!ce });
  const paxRows = (pax.data as unknown as { rows: Record<string, { h: { email: string } }> } | undefined)?.rows ?? {};
  if (!rec) return null;
  if (ce) {
    const link = { programs: tags, onLead: () => setView('lead'), onProgram: pick };
    const paxId = Object.entries(paxRows).find(([, r]) => r.h.email === rec.h.email)?.[0];
    if (paxId) return <ParticipantPeek key={ce} program={ce} id={paxId} ids={ids.map((x) => (x === id ? paxId : x))} onChange={(n) => onChange(n === paxId ? id : n)} onClose={onClose} lead={link} />;
    /* no participant record with this e-mail: a copy of one, with the lead's name, e-mail and phone (prototype `leadPaxEnsure`) */
    const keys = Object.keys(paxRows); const j = progs.indexOf(ce); const n = Number(String(id).replace(/\D/g, '')) || 0;
    if (keys.length) { const tpl = keys[(n + j) % keys.length]; return <ParticipantPeek key={ce} program={ce} id={tpl} ids={ids.map((x) => (x === id ? tpl : x))} onChange={(k) => onChange(k === tpl ? id : k)} onClose={onClose} lead={link} as={{ name: rec.h.name, email: rec.h.email, phone: rec.h.phone, stage: EX_STG[(n + j) % EX_STG.length] }} />; }
    return null;
  }
  /* keyed by id: every record keeps its own edits while the panel walks Previous / Next */
  return <Panel key={id} rec={rec} id={id} ids={ids} onChange={onChange} onClose={onClose} tags={tags} onProgram={pick} />;
}

/** The dialog's values for an interview that is already set (prototype `siSeed`). */
function interviewValues(sc: { date?: string; interview?: unknown }): Partial<AppointmentValues> {
  const i = sc.interview as { title?: string; desc?: string; time?: string; tz?: string; platform?: string; link?: string; who?: string };
  return { title: i.title ?? 'Screening interview', desc: i.desc ?? '', date: /^\d{4}-/.test(sc.date ?? '') ? sc.date! : '', time: i.time ?? '', ...(i.tz ? { tz: i.tz } : {}), platform: (i.platform ?? 'Google Meet') as AppointmentValues['platform'], link: i.link ?? '', who: SI_MEMBERS.find((m) => m.name === i.who) ?? null };
}

function Panel({ rec, id, ids, onChange, onClose, tags, onProgram }: { rec: Rec; id: string; ids: string[]; onChange: (id: string) => void; onClose: () => void; tags: string[]; onProgram: (program: string) => void }) {
  const h = rec.h;
  const copy = useCopyToast();
  const uni = useProgramTabs(h.name, tags);
  /* Age / Gender / English level / WhatsApp editors in the cards (prototype `fcEdit` in the side panel) */
  const [cf, setCf] = useState<Record<string, unknown>>({});
  const [ed, setEd] = useState<{ f: string; anchor: HTMLElement } | null>(null);
  const [chat, setChat] = useState(false) /* Send message: the chat panel beside the side profile */;
  const c = useMemo(() => ({ ...rec.c, ...cf }), [rec, cf]);
  /* Screening interview card: Schedule / Reschedule (prototype `siDlg`) and the interview notes (`siNotes` → `notePop`) */
  const [sched, setSched] = useState(false);
  const [noteEl, setNoteEl] = useState<HTMLElement | null>(null);
  const sc = (c as { screening?: { date?: string; interview?: unknown; notes?: { by: string; t: string; role?: 'partner' | 'admin' }[] } }).screening;
  const [siNotes, setSiNotes] = useNotes(`si|${id}`, () => (sc?.notes ?? []).map((n): NotesPopoverNote => ({ by: n.by, text: n.t, at: '', ...(n.role === 'partner' ? { role: 'partner' as const } : {}) })));
  const nmForCards = useLeadName(id) ?? h.name;
  const fu = useSideNotes(id, (c as typeof rec.c).notes, () => ({ name: nm, code: String((h as { code?: string }).code ?? ''), email: h.email, phone: h.phone || '—', assigned: h.assigned || '—', program: tags[0] ?? '—', rank: lead.rank || 'Warm', lstatus: lead.status || '—' }));
  const cards = useMemo(() => leadCards({ ...(c as typeof rec.c), notes: fu.notes, name: nmForCards, screening: { ...(c as typeof rec.c).screening, notes: siNotes.map((n) => ({ by: n.by, t: n.text, ...(n.role ? { role: n.role } : {}) })) } } as typeof rec.c, {
    onCopy: copy.onCopy,
    onOpenField: (f, cell) => setEd({ f, anchor: cell }),
    onAddUniversity: () => { const el = document.activeElement as HTMLElement | null; if (el) setEd({ f: 'uni', anchor: el }); },
    onSchedule: () => setSched(true),
    onInterviewNotes: () => setNoteEl((document.activeElement as HTMLElement | null) ?? null),
  }), [c, siNotes, nmForCards, fu.notes]); // eslint-disable-line react-hooks/exhaustive-deps
  const [lead, setLead] = useState({ status: h.status, rank: h.rank });
  const [menu, setMenu] = useState<{ field: 'status' | 'rank'; anchor: HTMLElement } | null>(null);
  const [toast, setToast] = useState<{ message: string; undo: typeof lead } | null>(null);
  const [toast2, setToast2] = useState<{ text: string; undo: () => void } | null>(null);
  const i = Math.max(0, ids.indexOf(id));
  const qc = useQueryClient();
  /* 13 Dec 19:16: rename the lead in place; the Leads table row follows, toast + Undo (prototype `setName`) */
  const leadsRows = (qc.getQueryData(resourceKey('leads')) as Record<string, unknown>[] | undefined);
  const renamed = useLeadName(id);
  const nm = renamed ?? String(leadsRows?.find((r) => r.id === id)?.name ?? h.name);
  const setNm = (v: string) => setLeadName(id, v === h.name ? null : v, h.email);
  const rename = (v: string) => {
    const key = resourceKey('leads');
    const old = qc.getQueryData(key); const was = nm;
    qc.setQueryDefaults(key, { staleTime: Infinity });
    qc.setQueryData<Record<string, unknown>[]>(key, (rs) => rs?.map((r) => (r.id === id ? { ...r, name: v } : r)));
    setNm(v);
    setToast2({ text: `Name changed to ${v}`, undo: () => { qc.setQueryData(key, old); setNm(was); } });
  };
  /* the table row follows (same query cache as Ask Tia's writes); a follow-up row only has the rank */
  const sync = (next: typeof lead) => {
    const resource = id.startsWith('FU') ? 'followups' : 'leads';
    const key = resourceKey(resource as ResourceKey);
    qc.setQueryDefaults(key, { staleTime: Infinity });
    qc.setQueryData<Record<string, unknown>[]>(key, (old) => old?.map((r) => (r.id === id ? { ...r, rank: next.rank, ...(resource === 'leads' ? { status: next.status } : {}) } : r)));
  };
  const pick = (v: string) => {
    if (!menu || v === lead[menu.field]) return;
    setToast({ message: `${menu.field === 'status' ? 'Status' : 'Rank'} changed to ${v}`, undo: lead });
    const next = { ...lead, [menu.field]: v };
    setLead(next); sync(next);
  };
  const majors = useResource('sa_majors' as ResourceKey).data as unknown as { rows: { cells: { a?: string; name?: string }[] }[] } | undefined;
  const majorOpts = (majors?.rows ?? []).map((r) => `${r.cells[0]?.a} · ${r.cells[1]?.name}`);
  /* Programs Interested: an enrolled program cannot be taken out (prototype `FC_DEF.prog.put`) */
  const savePrograms = (v: string[]) => {
    const kept = ((c as { enrolledIn?: string[] }).enrolledIn ?? []).filter((x) => !v.includes(x) && ((c as { programs?: string[] }).programs ?? []).includes(x));
    if (kept.length) appToast(`Enrolled programs stay: ${kept.join(', ')}`);
    const next = [...kept, ...v];
    setCf((x) => ({ ...x, programs: next }));
    const key = resourceKey('leads');
    qc.setQueryDefaults(key, { staleTime: Infinity });
    qc.setQueryData<{ id: string; prog?: string[] }[]>(key, (rs) => rs?.map((r) => (r.id === id ? { ...r, prog: next } : r)));
  };
  /* Enroll (prototype `enroll` → `enrollPop`): pick a program, confirm; the lead's tags, cards and table row follow */
  const [enrollAt, setEnrollAt] = useState<HTMLElement | null>(null);
  const [enroll, setEnroll] = useState<{ program: string; step: 'ask' | 'enrolling' | 'done' } | null>(null);
  const enrolled = (c as { enrolledIn?: string[] }).enrolledIn ?? [];
  const enrollItems = enrollMenuItems(enrolled, CE_PROGRAMS, SA_PROGRAMS);
  const doEnroll = (program: string) => {
    setEnroll({ program, step: 'enrolling' });
    window.setTimeout(() => {
      const key = resourceKey('leads');
      qc.setQueryDefaults(key, { staleTime: Infinity });
      qc.setQueryData<{ id: string; progs: string[]; upd?: string }[]>(key, (rs) => rs?.map((r) => (r.id === id && !r.progs.includes(program) ? { ...r, progs: [...r.progs, program], upd: 'Just now' } : r)));
      setCf((x) => ({ ...x, enrolledIn: enrolled.includes(program) ? enrolled : [...enrolled, program] }));
      setEnroll({ program, step: 'done' });
    }, 500);
  };
  return (
    <>
      <SideProfile kind="lead" name={nm} onRename={id.startsWith('FU') ? undefined : rename} code={h.code} email={h.email} phone={h.phone} assigned={h.assigned || null} source={h.source}
        lead={lead} enrolledPrograms={enrolled.length} onEnroll={(a) => setEnrollAt(enrollAt ? null : a)} onOpenLeadField={(field, anchor) => setMenu({ field, anchor })}
        leadTag={{ selected: true }} programs={uni.tabs} programsMax={uni.max} onProgramSelect={onProgram}
        position={i + 1} total={ids.length} cards={cards}
        onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = `#lead/${encodeURIComponent(id)}`; }} onOpenCard={(card) => { askLeadTab(card); window.location.hash = `#lead/${encodeURIComponent(id)}`; }} onCopy={copy.onCopy} onSendMessage={() => setChat((x) => !x)} chatOpen={chat} />
      {sched ? (
        <ScheduleAppointmentDrawer open title={sc?.interview ? 'Reschedule screening interview' : 'Schedule Appointment'} submitLabel={sc?.interview ? 'Save changes' : 'Schedule'}
          values={sc?.interview ? interviewValues(sc) : { date: '' }} members={SI_MEMBERS} onClose={() => setSched(false)}
          onSubmit={(v) => {
            setSched(false); const had = !!sc?.interview; const prev = cf.screening;
            setCf((x) => ({ ...x, screening: { ...(sc ?? {}), date: v.date, interview: { ...((sc?.interview as object) ?? {}), title: v.title || 'Screening interview', time: v.time, tz: v.tz, type: v.type, platform: v.platform, link: v.link, desc: v.desc, who: v.who?.name } } }));
            showToast(had ? 'Screening interview updated' : 'Screening interview scheduled', () => setCf((x) => ({ ...x, screening: prev })));
          }} />
      ) : null}
      {noteEl ? (
        <NotesPopover anchor={noteEl} name={h.name} kind="interview" notes={siNotes} onClose={() => setNoteEl(null)}
          onSave={(text) => setSiNotes([{ by: 'Mohamed Saeed', text, at: 'Just now' }, ...siNotes])}
          onEdit={(i, text) => setSiNotes(siNotes.map((x, j) => (j === i ? { ...x, text, edited: true } : x)))}
          onDelete={(i) => setSiNotes(siNotes.filter((_, j) => j !== i))} />
      ) : null}
      {enrollAt ? <DropdownMenu open anchor={enrollAt} items={enrollItems} search onClose={() => setEnrollAt(null)} onPick={(v) => { setEnrollAt(null); setEnroll({ program: v, step: 'ask' }); }} /> : null}
      {enroll ? <EnrollPopover name={nm} email={h.email} program={enroll.program} programCode={programCode(enroll.program)} step={enroll.step} onClose={() => setEnroll(null)} onEnroll={() => doEnroll(enroll.program)} onOpenProfile={() => { setEnroll(null); window.location.hash = '#profile'; }} /> : null}
      {chat ? <PeekChat id={id} name={h.name} assigned={h.assigned || undefined} onClose={() => setChat(false)} /> : null}
      {ed && ['age', 'gender', 'eng'].includes(ed.f) ? (
        <FieldEditor anchor={ed.anchor} onCancel={() => setEd(null)}
          {...(ed.f === 'age' ? { type: 'date' as const, label: 'Age', age: true, hint: 'Date of birth', value: String((c as { dob?: string }).dob ?? '') }
            : ed.f === 'gender' ? { type: 'dd' as const, label: 'Gender', options: ['Male', 'Female'], search: false, value: String((c as { gender?: string }).gender ?? '') }
              : { type: 'dd' as const, label: 'English Level', options: ['Beginner', 'Lower intermediate', 'Intermediate', 'Upper intermediate', 'Advanced'], search: false, value: String((c as { english?: string }).english ?? '') })}
          onSave={(v) => {
            const f = ed.f; setEd(null);
            const key = f === 'age' ? 'dob' : f === 'gender' ? 'gender' : 'english';
            const prev = (c as Record<string, unknown>)[key];
            if (v === prev) return;
            setCf((x) => ({ ...x, [key]: v }));
            setToast2({ text: `${f === 'age' ? 'Age' : f === 'gender' ? 'Gender' : 'English Level'} updated`, undo: () => setCf((x) => ({ ...x, [key]: prev })) });
          }} />
      ) : null}
      {ed?.f === 'wa' ? <PhoneEditor label="Whatsapp Number" value={(c as { whatsapp?: [string, string] }).whatsapp ?? null} anchor={ed.anchor} onCancel={() => setEd(null)} onSave={(v) => { setEd(null); setCf((x) => ({ ...x, whatsapp: v ? [v[0] ?? '', v[1]] : undefined })); }} /> : null}
      {ed?.f === 'uni' ? <FieldEditor type="dd" label="University" anchor={ed.anchor} options={UNIS} value={(c as { university?: string }).university ?? null} onCancel={() => setEd(null)} onSave={(v) => { setEd(null); setCf((x) => ({ ...x, university: String(v ?? '') })); }} /> : null}
      {ed?.f === 'prog' ? <FieldEditor type="multi" label="Programs" anchor={ed.anchor} options={PROGS} value={(c as { programs?: string[] }).programs ?? []} onCancel={() => setEd(null)} onSave={(v) => { setEd(null); savePrograms((v as string[]) ?? []); }} /> : null}
      {ed?.f === 'majs' ? <FieldEditor type="multi" label="Majors Interested" anchor={ed.anchor} options={majorOpts} value={(c as { majors?: string[] }).majors ?? []} onCancel={() => setEd(null)} onSave={(v) => { setEd(null); setCf((x) => ({ ...x, majors: (v as string[]) ?? [] })); }} /> : null}
      {fu.ui}
      {toast2 ? <Toast message={toast2.text} open autoClose onUndo={() => { toast2.undo(); setToast2(null); }} onClose={() => setToast2(null)} /> : null}
      {menu ? <FieldEditor type="single" anchor={menu.anchor} label={menu.field === 'status' ? 'Status' : 'Ranks'} options={menu.field === 'status' ? STATUSES : RANKS} search={menu.field === 'status' ? undefined : false} renderOption={menu.field === 'rank' ? (o: string) => <RankTag value={o as 'Hot' | 'Warm' | 'Cold'} /> : undefined} value={lead[menu.field] || null} onCancel={() => setMenu(null)} onSave={(v) => { setMenu(null); pick(String(v ?? '')); }} /> : null}
      {copy.toast}
      {toast ? <Toast message={toast.message} open autoClose onUndo={() => { setLead(toast.undo); sync(toast.undo); setToast(null); }} onClose={() => setToast(null)} /> : null}
    </>
  );
}
