import { PeekChat } from './PeekChat';
import { setLeadName, useLeadName } from './leadNames';
import { ParticipantPeek } from './ParticipantPeek';
import { slugOf } from '@crm/shared/status/paxStatus';
import { openUniTag, useProgramTabs } from './programTabs';

const EX_STG = ['Profile', 'Ticket', 'Interview', 'Visa', 'Travel'];
const CE_PROGRAMS = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai'];
import { ScheduleAppointmentDrawer } from '@/components/organisms/ScheduleAppointmentDrawer';
import { NotesPopover, type NotesPopoverNote } from '@/components/organisms/NotesPopover';
import { useNotes } from '@crm/shared/table/notes';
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
  const cards = useMemo(() => leadCards({ ...(c as typeof rec.c), name: nmForCards, screening: { ...(c as typeof rec.c).screening, notes: siNotes.map((n) => ({ by: n.by, t: n.text, ...(n.role ? { role: n.role } : {}) })) } } as typeof rec.c, {
    onCopy: copy.onCopy,
    onOpenField: (f, cell) => { if (['age', 'gender', 'eng'].includes(f)) setEd({ f, anchor: cell }); },
    onSchedule: () => setSched(true),
    onInterviewNotes: () => setNoteEl((document.activeElement as HTMLElement | null) ?? null),
  }), [c, siNotes, nmForCards]); // eslint-disable-line react-hooks/exhaustive-deps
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
  return (
    <>
      <SideProfile kind="lead" name={nm} onRename={id.startsWith('FU') ? undefined : rename} code={h.code} email={h.email} phone={h.phone} assigned={h.assigned || null} source={h.source}
        lead={lead} enrolledPrograms={rec.c.enrolledIn.length} onOpenLeadField={(field, anchor) => setMenu({ field, anchor })}
        leadTag={{ selected: true }} programs={uni.tabs} programsMax={uni.max} onProgramSelect={onProgram}
        position={i + 1} total={ids.length} cards={cards}
        onNav={(d) => { const n = ids[i + d]; if (n) onChange(n); }} onClose={onClose}
        onOpenFull={() => { window.location.hash = `#lead/${encodeURIComponent(id)}`; }} onOpenCard={() => { window.location.hash = `#lead/${encodeURIComponent(id)}`; }} onCopy={copy.onCopy} onSendMessage={() => setChat((x) => !x)} chatOpen={chat} />
      {sched ? (
        <ScheduleAppointmentDrawer open title={sc?.interview ? 'Reschedule screening interview' : 'Schedule screening interview'} submitLabel={sc?.interview ? 'Save' : 'Schedule'}
          values={{ date: sc?.date && /^\d{4}-/.test(sc.date) ? sc.date : '' }} onClose={() => setSched(false)}
          onSubmit={(v) => {
            setSched(false); const had = !!sc?.interview; const prev = cf.screening;
            setCf((x) => ({ ...x, screening: { ...(sc ?? {}), date: v.date, interview: { ...((sc?.interview as object) ?? {}), title: v.title || 'Screening interview', time: v.time, tz: v.tz, type: v.type } } }));
            showToast(had ? 'Screening interview updated' : 'Screening interview scheduled', () => setCf((x) => ({ ...x, screening: prev })));
          }} />
      ) : null}
      {noteEl ? (
        <NotesPopover anchor={noteEl} name={h.name} kind="interview" notes={siNotes} onClose={() => setNoteEl(null)}
          onSave={(text) => setSiNotes([{ by: 'Mohamed Saeed', text, at: 'Just now' }, ...siNotes])}
          onEdit={(i, text) => setSiNotes(siNotes.map((x, j) => (j === i ? { ...x, text, edited: true } : x)))}
          onDelete={(i) => setSiNotes(siNotes.filter((_, j) => j !== i))} />
      ) : null}
      {chat ? <PeekChat id={id} name={h.name} assigned={h.assigned || undefined} onClose={() => setChat(false)} /> : null}
      {ed ? (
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
      {toast2 ? <Toast message={toast2.text} open autoClose onUndo={() => { toast2.undo(); setToast2(null); }} onClose={() => setToast2(null)} /> : null}
      {menu ? <FieldEditor type="single" anchor={menu.anchor} label={menu.field === 'status' ? 'Status' : 'Ranks'} options={menu.field === 'status' ? STATUSES : RANKS} search={menu.field === 'status' ? undefined : false} renderOption={menu.field === 'rank' ? (o: string) => <RankTag value={o as 'Hot' | 'Warm' | 'Cold'} /> : undefined} value={lead[menu.field] || null} onCancel={() => setMenu(null)} onSave={(v) => { setMenu(null); pick(String(v ?? '')); }} /> : null}
      {copy.toast}
      {toast ? <Toast message={toast.message} open autoClose onUndo={() => { setLead(toast.undo); sync(toast.undo); setToast(null); }} onClose={() => setToast(null)} /> : null}
    </>
  );
}
