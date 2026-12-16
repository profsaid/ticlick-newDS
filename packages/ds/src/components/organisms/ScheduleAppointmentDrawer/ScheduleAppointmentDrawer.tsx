import { useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { DateTimeInput } from '@/components/atoms/DateTimeInput';
import { Icon } from '@/components/atoms/Icon';
import { IconButton } from '@/components/atoms/IconButton';
import { TextInput } from '@/components/atoms/TextInput';
import { Textarea } from '@/components/atoms/Textarea';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';

/** A person who can run the interview (prototype `S.interviewers.External[]` / `siMembers()`). */
export interface Interviewer {
  id: string;
  name: string;
  email: string;
  /** Job title. */
  title?: string;
  company?: string;
}

export type AppointmentType = 'Online' | 'Onsite';
export type InterviewerTab = 'External' | 'Member';
export type DrawerView = 'form' | 'choose' | 'add';

/** Everything the drawer edits (prototype `st`). */
export interface AppointmentValues {
  type: AppointmentType;
  /** Name / title. */
  title: string;
  desc: string;
  /** `yyyy-mm-dd`. */
  date: string;
  /** `HH:mm`. */
  time: string;
  /** Time zone label, e.g. `Africa/Cairo (GMT+2)`. */
  tz: string;
  platform: 'Google Meet' | 'Zoom';
  /** Meeting link (Online). */
  link: string;
  /** Onsite. */
  country: string;
  city: string;
  /** Location link (Onsite). */
  loc: string;
  /** Chosen interviewer (Online). */
  who: Interviewer | null;
}

/** Field errors by key: `title date time link country city loc` and, in the Add interviewer sub-drawer, `aname aemail`. */
export type AppointmentErrors = Partial<Record<'title' | 'date' | 'time' | 'link' | 'country' | 'city' | 'loc' | 'tz' | 'aname' | 'aemail', string>>;

export const EMPTY_APPOINTMENT: AppointmentValues = { type: 'Online', title: '', desc: '', date: '', time: '', tz: 'Africa/Cairo (GMT+2)', platform: 'Google Meet', link: '', loc: '', country: '', city: '', who: null };

export interface ScheduleAppointmentDrawerProps {
  /** A short message to show (e.g. "Choose an image" when the avatar file is not an image). */
  onToast?: (text: string) => void;
  /** Drawer title: "Schedule Appointment" (default), "Reschedule screening interview", "Add Appointment" or "Reschedule appointment". */
  title?: string;
  /** Primary button text: "Schedule" (default), "Save changes", "Add" or "Save". */
  submitLabel?: string;
  /** Values at the start (a reschedule passes the existing appointment). */
  values?: Partial<AppointmentValues>;
  /** Errors at the start (stories: a failed save). */
  errors?: AppointmentErrors;
  /** Sub-drawer at the start: `choose` = Choose interviewer, `add` = Add interviewer. Default `form` (no sub-drawer). */
  view?: DrawerView;
  /** Tab of the Choose interviewer sub-drawer. */
  tab?: InterviewerTab;
  /** Search text of the Choose interviewer sub-drawer. */
  query?: string;
  /** External interviewers (can be added). */
  external?: Interviewer[];
  /** Team members. */
  members?: Interviewer[];
  /** Time zone choices. */
  timezones?: string[];
  /** Country → cities. */
  countries?: Record<string, string[]>;
  /** Schedule / Save pressed and the form is valid. */
  onSubmit?: (values: AppointmentValues) => void;
  /** A new external interviewer was added. */
  onAddInterviewer?: (i: Interviewer) => void;
  /** Cancel, close (x), Esc, backdrop. */
  onClose?: () => void;
  open?: boolean;
  /** `auto` = slide motion, `none` = none. Default `auto`. */
  motion?: 'auto' | 'none';
  inline?: boolean;
  inlineHeight?: number;
}

const TZ = ['Africa/Cairo (GMT+2)', 'Asia/Riyadh (GMT+3)', 'Asia/Dubai (GMT+4)', 'Europe/London (GMT+0)', 'Europe/Berlin (GMT+1)', 'America/New_York (GMT-5)'];


function Field({ label, req, error, children }: { label: string; req?: boolean; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-grey-900">
      <span>{label}{req ? <> <span className="text-red-600" aria-hidden="true">*</span></> : null}</span>
      {children}
      {error ? <span className="text-xs font-normal text-red-600" role="alert">{error}</span> : null}
    </label>
  );
}

/** Prototype `siDlg(r, o)` / `apptDlg(a)` (6 Dec) — ONE Schedule Appointment drawer: screening interviews and the lead profile's Add / Reschedule appointment. Online / Onsite, title, description, date, time, time zone, platform + link + interviewer (Online) or country / city / location link (Onsite). "Choose interviewer" and "Add interviewer" open in a sub-drawer to the left (External / Member tabs, search by email, + Add interviewer). Built on `DrawerDialog`. */
export function ScheduleAppointmentDrawer({ onToast,
  title = 'Schedule Appointment', submitLabel = 'Schedule', values, errors, view: v0 = 'form', tab: t0 = 'External', query: q0 = '', external = [], members = [], timezones = TZ,
  countries = {}, onSubmit, onAddInterviewer, onClose, open, motion, inline, inlineHeight,
}: ScheduleAppointmentDrawerProps) {
  /* 16 Dec (Saeed): appointments are online only — the type choice is gone */
  const [st, setSt] = useState<AppointmentValues>({ ...EMPTY_APPOINTMENT, ...values, type: 'Online' });
  const [err, setErr] = useState<AppointmentErrors>(errors ?? {});
  const [view, setView] = useState<DrawerView>(v0);
  const [tab, setTab] = useState<InterviewerTab>(t0);
  const [q, setQ] = useState(q0);
  const [ext, setExt] = useState<Interviewer[]>(external);
  const [add, setAdd] = useState<{ name: string; email: string; title: string; company: string; avatar?: string; avName?: string }>({ name: '', email: '', title: '', company: '' });
  const [menu, setMenu] = useState<{ k: 'tz' | 'country' | 'city' | 'platform'; el: HTMLElement } | null>(null);
  const set = <K extends keyof AppointmentValues>(k: K, v: AppointmentValues[K]) => setSt((s) => ({ ...s, [k]: v }));
  const clr = (k: keyof AppointmentErrors) => setErr((e) => { const n = { ...e }; delete n[k]; return n; });

  const submit = () => {
    const e: AppointmentErrors = {};
    if (!st.title.trim()) e.title = 'Enter a title.';
    if (!st.date) e.date = 'Pick a date.';
    if (!st.time) e.time = 'Pick a time.';
    if (st.type === 'Online' && !st.link.trim()) e.link = 'Add the meeting link.';
    if (st.type === 'Onsite') {
      if (!st.country) e.country = 'Choose a country.';
      if (!st.city) e.city = 'Choose a city.';
      if (!st.loc.trim()) e.loc = 'Add the location link.';
    }
    setErr(e);
    if (Object.keys(e).length) return;
    onSubmit?.({ ...st, link: st.type === 'Online' ? st.link.trim() : '', country: st.type === 'Onsite' ? st.country : '', city: st.type === 'Onsite' ? st.city : '', loc: st.type === 'Onsite' ? st.loc.trim() : '', who: st.type === 'Online' ? st.who : null });
  };
  const submitAdd = () => {
    const e: AppointmentErrors = {};
    if (!add.name.trim()) e.aname = 'Enter a name.';
    if (!/^\S+@\S+\.\S+$/.test(add.email.trim())) e.aemail = 'Enter a valid email.';
    setErr(e);
    if (Object.keys(e).length) return;
    const x: Interviewer = { id: `IX${ext.length + 1}`, name: add.name.trim(), email: add.email.trim(), title: add.title.trim(), company: add.company.trim() };
    setExt([...ext, x]); onAddInterviewer?.(x);
    set('who', x); setAdd({ name: '', email: '', title: '', company: '' }); setView('form');
  };

  const ddb = (k: 'tz' | 'country' | 'city', ph: string) => (
    <button
      type="button"
      className={`inp !h-11 !text-sm flex items-center justify-between gap-2 text-left ${err[k] ? '!border-red-600' : ''}`}
      aria-haspopup="listbox"
      aria-expanded={menu?.k === k}
      onClick={(e) => {
        const list = k === 'tz' ? timezones : k === 'country' ? Object.keys(countries) : countries[st.country] ?? [];
        if (!list.length) { setErr((x) => ({ ...x, city: 'Choose a country first.' })); return; }
        setMenu({ k, el: e.currentTarget });
      }}
    >
      <span className={`truncate ${st[k] ? 'text-grey-1000' : 'text-grey-500'}`}>{st[k] || ph}</span>
      <Icon name="v:chevD" size={16} color="var(--c-grey-800)" />
    </button>
  );
  const pool = (tab === 'Member' ? members : ext).filter((x) => !q || x.email.toLowerCase().includes(q.toLowerCase()) || x.name.toLowerCase().includes(q.toLowerCase()));
  const menuItems = menu ? (menu.k === 'platform' ? ['Google Meet', 'Zoom'] : menu.k === 'tz' ? timezones : menu.k === 'country' ? Object.keys(countries) : countries[st.country] ?? []) : [];

  const sub = view === 'choose' ? {
    title: 'Choose interviewer',
    onClose: () => setView('form'),
    children: (
      <div className="flex flex-col gap-3">
        <div className="inline-flex p-1 rounded-xl bg-primary-50 border border-primary-100 self-start">
          {(['External', 'Member'] as const).map((t) => (
            <button key={t} type="button" className={`h-9 px-4 rounded-lg text-sm font-medium ${tab === t ? 'bg-white text-primary-1000 shadow-sm' : 'text-grey-700'}`} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        <div className="h-10 px-3 rounded-xl border border-primary-200 bg-app-input flex items-center gap-2">
          <Icon name="v:search" size={16} color="var(--c-grey-600)" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 min-w-0 bg-transparent border-0 p-0 text-sm outline-none focus:ring-0" placeholder="Search by email" aria-label="Search by email" />
        </div>
        <div className="flex flex-col gap-1">
          {pool.length ? pool.map((x) => (
            <button key={x.id} type="button" className={`flex items-center gap-2.5 rounded-xl p-2.5 text-left hover:bg-primary-50 ${st.who?.id === x.id ? 'bg-primary-100' : ''}`} onClick={() => { set('who', x); setView('form'); }}>
              <Avatar name={x.name} size={32} />
              <span className="min-w-0 flex-1 leading-tight"><span className="block text-sm font-medium text-grey-1000 truncate">{x.name}</span><span className="block text-xs text-grey-600 truncate">{x.email}</span></span>
              {st.who?.id === x.id ? <Icon name="v:tickCircle" size={16} color="var(--c-primary-1000)" /> : null}
            </button>
          )) : <div className="py-6 text-center text-sm text-grey-500">No interviewers match</div>}
        </div>
        {tab === 'External' ? <button type="button" className="h-10 rounded-xl border border-dashed border-primary-300 text-sm font-medium text-primary-1000 hover:bg-primary-50" onClick={() => { setView('add'); setQ(''); }}>+ Add interviewer</button> : null}
      </div>
    ),
  } : view === 'add' ? {
    title: 'Add interviewer',
    onClose: () => setView('choose'),
    actions: [{ label: 'Back', onClick: () => setView('choose') }, { label: 'Add interviewer', variant: 'primary' as const, onClick: submitAdd }],
    children: (
      <div className="flex flex-col gap-3">
        {([['name', 'Name', true, 'text'], ['email', 'Email', true, 'email'], ['title', 'Job Title', false, 'text'], ['company', 'Company', false, 'text']] as const).map(([k, l, req, t]) => {
          const ek = k === 'name' ? 'aname' : k === 'email' ? 'aemail' : undefined;
          const er = ek ? err[ek] : undefined;
          return (
            <label key={k} className="flex flex-col gap-1.5 text-sm font-medium text-grey-900">
              <span>{l}{req ? <> <span className="text-red-600">*</span></> : <> <span className="text-grey-500 font-normal">(optional)</span></>}</span>
              <TextInput size="44" type={t} value={add[k]} error={!!er} aria-label={l} placeholder={{ name: 'e.g. Sarah Weber', email: 'name@university.edu', title: 'e.g. Admissions Officer', company: 'e.g. University of Göttingen' }[k]} onChange={(e) => { setAdd({ ...add, [k]: e.target.value }); if (ek) clr(ek); }} />
              {er ? <span className="text-xs font-normal text-red-600" role="alert">{er}</span> : null}
            </label>
          );
        })}
        {/* 16 Dec: styled avatar upload with a preview */}
        <div className="flex flex-col gap-1.5 text-sm font-medium text-grey-900">
          <span>Avatar <span className="text-grey-500 font-normal">(optional)</span></span>
          <label className="flex items-center gap-3 h-14 px-3 rounded-xl border border-dashed border-primary-300 bg-white cursor-pointer hover:bg-primary-50">
            {add.avatar ? <img src={add.avatar} alt="" className="w-9 h-9 rounded-full object-cover" /> : <span className="w-9 h-9 rounded-full bg-primary-50 border border-primary-100 grid place-items-center"><Icon name="v:user" size={18} color="var(--c-primary-1000)" /></span>}
            <span className={clsx('flex-1 min-w-0 text-sm truncate', add.avatar ? 'font-normal text-grey-1000' : 'font-medium text-primary-1000')}>{add.avatar ? add.avName || 'Image attached' : 'Upload image'}</span>
            {add.avatar ? <span className="text-xs font-medium text-primary-1000">Replace</span> : null}
            <input type="file" accept="image/*" className="sr-only" aria-label="Avatar" onChange={(e) => {
              const f = e.target.files?.[0]; if (!f) return;
              if (!/^image\//.test(f.type)) { onToast?.('Choose an image'); return; }
              const rd = new FileReader(); rd.onload = () => setAdd((a) => ({ ...a, avatar: String(rd.result), avName: f.name })); rd.readAsDataURL(f);
            }} />
          </label>
        </div>
      </div>
    ),
  } : undefined;

  return (
    <>
      <DrawerDialog
        title={title}
        open={open}
        motion={motion}
        inline={inline}
        inlineHeight={inlineHeight}
        onClose={onClose}
        actions={[{ label: 'Cancel', onClick: onClose }, { label: submitLabel, variant: 'primary', onClick: submit }]}
        sub={sub}
      >
        <div className="flex flex-col gap-4">
          <Field label="Name / title" req error={err.title}><TextInput size="44" value={st.title} error={!!err.title} placeholder="e.g. Screening interview" aria-label="title" onChange={(e) => { set('title', e.target.value); clr('title'); }} /></Field>
          <Field label="Description"><Textarea rows={3} value={st.desc} placeholder="What should the lead prepare?" onChange={(e) => set('desc', e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date" req error={err.date}><DateTimeInput type="date" value={st.date} error={!!err.date} aria-label="date" onChange={(e) => { set('date', e.target.value); clr('date'); }} /></Field>
            <Field label="Time" req error={err.time}><DateTimeInput type="time" value={st.time} error={!!err.time} aria-label="time" onChange={(e) => { set('time', e.target.value); clr('time'); }} /></Field>
          </div>
          <Field label="Timezone" error={err.tz}>{ddb('tz', 'Choose timezone')}</Field>
          {st.type === 'Online' ? (
            <>
              {/* 16 Dec: the platform is a drop-down at the end of the Meeting link field */}
              <Field label="Meeting link" req error={err.link}>
                <div className={clsx('flex items-stretch h-11 rounded-xl border bg-app-input overflow-hidden focus-within:border-primary-1000 focus-within:ring-1 focus-within:ring-primary-1000', err.link ? 'border-red-600' : 'border-primary-200')}>
                  <input type="url" className="flex-1 min-w-0 border-0 bg-transparent px-3 text-sm font-normal focus:ring-0 focus:outline-none" value={st.link} placeholder={st.platform === 'Zoom' ? 'https://zoom.us/j/…' : 'https://meet.google.com/…'} aria-label="Meeting link" onChange={(e) => { set('link', e.target.value); clr('link'); }} />
                  <button type="button" className="shrink-0 px-3 inline-flex items-center gap-1.5 text-sm font-medium text-grey-1000 bg-white border-l border-primary-200 hover:bg-primary-50" aria-haspopup="listbox" aria-expanded={menu?.k === 'platform'} aria-label="Meeting platform" onClick={(e) => setMenu({ k: 'platform', el: e.currentTarget })}>
                    {st.platform}<Icon name="v:chevD" size={14} color="var(--c-grey-800)" />
                  </button>
                </div>
              </Field>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-grey-900">Interviewer</span>
                {st.who ? (
                  <div className="flex items-center gap-2.5 rounded-xl border border-primary-200 p-2.5">
                    <Avatar name={st.who.name} size={32} />
                    <div className="min-w-0 flex-1 leading-tight"><div className="text-sm font-medium text-grey-1000 truncate">{st.who.name}</div><div className="text-xs text-grey-600 truncate">{[st.who.title, st.who.company].filter(Boolean).join(' · ')}</div></div>
                    <button type="button" className="btn btn-w h-8 px-3 !text-xs" onClick={() => { setView('choose'); setQ(''); }}>Change</button>
                    <IconButton icon="v:x" iconSize={14} size="32" aria-label="Remove interviewer" onClick={() => set('who', null)} />
                  </div>
                ) : <button type="button" className="h-11 rounded-xl border border-dashed border-primary-300 text-sm font-medium text-primary-1000 hover:bg-primary-50" onClick={() => { setView('choose'); setQ(''); }}>+ Choose interviewer</button>}
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Country" req error={err.country}>{ddb('country', 'Choose country')}</Field>
                <Field label="City" req error={err.city}>{ddb('city', st.country ? 'Choose city' : 'Choose a country first')}</Field>
              </div>
              <Field label="Location link" req error={err.loc}><TextInput size="44" value={st.loc} error={!!err.loc} placeholder="https://maps.google.com/…" aria-label="loc" onChange={(e) => { set('loc', e.target.value); clr('loc'); }} /></Field>
            </>
          )}
        </div>
      </DrawerDialog>
      {menu ? (
        <DropdownMenu
          anchor={menu.el}
          items={menuItems}
          current={st[menu.k]}
          field={menu.k === 'tz' ? 'timezone' : menu.k === 'platform' ? 'meeting platform' : menu.k}
          onClose={() => setMenu(null)}
          onPick={(label) => {
            if (menu.k === 'country') setSt((s) => ({ ...s, country: label, city: (countries[label] ?? []).includes(s.city) ? s.city : '' }));
            else set(menu.k, label);
            if (menu.k !== 'platform') clr(menu.k);
          }}
        />
      ) : null}
    </>
  );
}
