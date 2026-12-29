import { useEffect, useRef, useState } from 'react'
import { useSearchParams, useLocation } from 'react-router-dom'
import dayjs from 'dayjs'
import { ArrowDown2, ArrowUp2, ArrowRight2, Calendar, Location, InfoCircle, PlayCircle, Microscope, Lamp, ReceiptDisscount, Activity, DocumentText, TickCircle, Clock, Video, Edit2, CalendarTick, Calendar as Cal, Briefcase, AirplaneSquare, Global, CloseCircle, DollarSquare, UserSquare, Teacher, ArrowLeft2, Timer1 } from 'iconsax-reactjs'
import { useDB, useSub, prog, tabsOf, STAGES, ruleDone, appProgress, missingDocs, placeMode, visaOk, money, inv, upcoming, Sub } from '../store'
import { Btn, Badge, Pill, cx, Drawer, Dialog, Input, SectionTitle, Empty, Skel, DateBox, useDesktop, useOutside, useToast, Success, IconBtn, Menu } from '../ui'
import { useGo, Bell, Avatar } from '../shell'
import { Documents } from './documents'
import { ApplicationTab, AppCard } from './application'
import { Placements, Basket } from './placements'
import { VisaTab, VisaCard } from './visa'
import { FlightTab } from './flight'
import { ApptActions, ApptCard } from './appointments'
import { InvoiceRow } from './payments'

const fmt = (d?: string) => d ? dayjs(d).format('DD MMM YYYY') : '--/--/----'
export const useTab = () => { const [q, sq] = useSearchParams(); return { tab: q.get('tab') || 'summary', q, go: (t: string, extra: any = {}) => { sq({ ...(t === 'summary' ? {} : { tab: t }), ...extra }); window.scrollTo({ top: 0 }) } } }

/* ---------- Banner ---------- */
function Switcher({ children, mobile }: any) {
  const { db, set } = useDB(), [o, s] = useState(false), ref = useOutside(() => s(false)), [, sq] = useSearchParams()
  return <div ref={ref} className="relative min-w-0"><button aria-haspopup="listbox" aria-expanded={o} onClick={() => s(!o)} className="flex max-w-full items-center gap-1">{children}<ArrowDown2 data-chev={mobile ? "" : undefined} size={mobile ? 16 : 20} className={cx('shrink-0 transition-transform', mobile && 'text-secondary', o && 'rotate-180')} /></button>
    {o && <div role="listbox" className="absolute left-0 top-full z-30 mt-2 w-[309px] max-w-[calc(100vw-90px)] animate-fade space-y-1 rounded-2xl border border-neutral-20 bg-white p-3 shadow-soft">{db.subs.map(x => { const p = prog(x.program), on = x.id === db.current; return <button key={x.id} role="option" aria-selected={on} onClick={() => { set(d => { d.current = x.id }); sq({}); s(false) }} className={cx('flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left', on ? 'border-primary-20 bg-primary-10' : 'border-transparent hover:bg-neutral-3')}><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-neutral-80">{p.name}</span><span className="block text-xs text-neutral-60">{p.country}</span></span>{x.status === 'PENDING' && <Badge sm>Pending</Badge>}<span className={cx('size-4 shrink-0 rounded-full border', on ? 'border-[5px] border-primary bg-white' : 'border-neutral-20')} /></button> })}</div>}</div>
}
const StTone: any = { Pending: 'alert', Confirmed: 'success', Rejected: 'error' }
function Dates({ sub, open }: { sub: Sub; open: () => void }) {
  const has = !!sub.dates.start, pend = sub.status === 'PENDING', p = prog(sub.program)
  const one = (l: string, v?: string, first?: boolean) => <div className="flex min-h-6 items-center gap-1 text-base font-medium">{!first && <i className={cx('mx-1.5 size-2 shrink-0 rounded-full lg:hidden', has || pend ? 'bg-primary' : 'bg-neutral-80')} />}<Calendar size={20} variant="Bold" className={cx('shrink-0', !first && 'hidden lg:block', has || pend ? 'text-primary' : 'text-neutral-80')} /><span className={cx(!has && !pend && 'max-lg:text-neutral-60')}>{has ? 'My ' : ''}{l} Date: {pend ? fmt(first ? p.start : p.end) : fmt(v)}</span>{has && <button aria-label={`Edit ${l.toLowerCase()} date`} onClick={open} className={cx('text-primary', first && 'hidden lg:block')}><Edit2 size={18} /></button>}{has && first && sub.dates.status && <Badge sm tone={StTone[sub.dates.status]}>{sub.dates.status}</Badge>}</div>
  return <>{one('Start', sub.dates.start, true)}{one('End', sub.dates.end)}</>
}
export function Banner({ sub }: { sub: Sub }) {
  const p = prog(sub.program), tabs = tabsOf(sub), { tab, go } = useTab(), [dd, sdd] = useState(false), act = tabs.some(t => t[0] === tab) ? tab : 'summary', nav = useGo(), bar = useRef<HTMLDivElement>(null), loc = useLocation()
  useEffect(() => { if (loc.hash === '#dates') sdd(true) }, [loc.hash])
  useEffect(() => { const b = bar.current, a = b?.querySelector<HTMLElement>('[aria-pressed=true]'); if (b && a) b.scrollTo({ left: a.offsetLeft - b.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' }) }, [act])
  const need = sub.status === 'APPROVED' && !sub.dates.start
  const pills = tabs.map(([k, t]) => <Pill key={k} active={act === k} onClick={() => go(k)}>{t}{k === 'documents' && missingDocs(sub).length > 0 && <span className="flex size-5 items-center justify-center rounded-md bg-error text-xs font-normal text-white">{missingDocs(sub).length}</span>}{k === 'placement' && placeMode(sub) === 'browse' && <span aria-label="Action needed" className="flex size-5 items-center justify-center rounded-full bg-[#FACA15] text-xs font-semibold text-white">!</span>}</Pill>)
  const review = <div className="flex items-center gap-3"><p className="relative flex h-12 items-center rounded-xl border border-alert-20 bg-alert-10 px-[15px] text-sm font-medium leading-[21px] text-alert after:absolute after:-right-[7px] after:top-1/2 after:size-3 after:-translate-y-1/2 after:rotate-45 after:border-r after:border-t after:border-alert-20 after:bg-alert-10">We are reviewing your request, and will contact you back soon!</p><span className="flex h-12 shrink-0 items-center gap-2 rounded-xl bg-alert-10 px-4 text-sm font-medium text-alert"><Timer1 size={24} />Under Review</span></div>
  return <>
    {/* web */}
    <div className="hidden p-6 lg:block"><div className="rounded-2xl bg-white shadow-[0_0_0_4px_#E5E5E5,0_2px_24px_rgba(0,0,0,.1)]"><div className="grad relative flex flex-col gap-4 rounded-t-2xl p-8">
      <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-2xl"><i className={cx('dots absolute bottom-0 right-[280px] h-[61px] w-[132px] opacity-30', sub.dates.start && 'hidden')} /><i className="absolute right-[70px] top-[100px] size-48 rounded-full border border-secondary/15" /><i className="absolute right-0 top-20 size-48 rounded-full border border-secondary/15" /></span>
      <div className="relative z-10 flex items-center justify-between gap-4"><Switcher><h1 className="truncate text-2xl font-semibold leading-9 text-black">{p.name}</h1></Switcher><p className="shrink-0 text-2xl font-semibold leading-9 text-primary">{p.price} USD</p></div>
      <div className="relative flex flex-wrap items-center gap-x-8 gap-y-2 lg:[&>div]:mr-1"><Dates sub={sub} open={() => sdd(true)} /><span className="flex items-center gap-1 text-base font-medium"><Location size={20} variant="Bold" className="text-primary" />{p.country}</span></div>
      {need && <button onClick={() => sdd(true)} className="relative -mt-3 flex w-fit items-center gap-1 text-base font-medium text-primary"><i className="mx-[7px] size-1.5 rounded-full bg-primary" />Enter your dates<Badge sm className="ml-2">Action Required</Badge></button>}</div>
      <div className="flex min-h-20 flex-wrap items-center justify-between gap-3 rounded-b-2xl border-t border-neutral-20 px-6 py-4"><div className="flex flex-wrap gap-3">{pills}</div>{sub.status === 'PENDING' && review}</div></div></div>
    {/* mobile */}
    <div className="lg:hidden"><div className="flex items-center gap-2 px-4 py-3"><Avatar size={48} r={16} /><div className="min-w-0 flex-1"><p className="text-base font-medium leading-5">Hello, <HelloName /></p><Switcher mobile><span className="truncate text-sm text-secondary">{p.name}</span></Switcher></div><Bell /></div>
      <div className="px-4"><div className="rounded-2xl shadow-[0_0_0_4px_#EEEFFD]"><div className="grad flex flex-col gap-3 rounded-2xl border border-primary bg-white p-[15px]"><div className="flex justify-between gap-4"><h1 className="text-base font-semibold text-black">{p.name}</h1><button aria-label="Program info" onClick={() => go('program-info')}><InfoCircle size={24} /></button></div>
        <div className="flex flex-col gap-4"><span className="flex items-center gap-1 text-sm font-medium"><Location size={20} variant="Bold" className="text-primary" />{p.country}</span><Dates sub={sub} open={() => sdd(true)} />{need && <button onClick={() => sdd(true)} className="flex h-12 items-center justify-between rounded-xl border border-primary-20 bg-primary-10 px-[11px] text-base font-medium text-primary">Set Your Dates<span className="flex items-center gap-2"><Badge sm>Action Required</Badge><ArrowRight2 data-chev size={16} /></span></button>}{sub.status === 'PENDING' && <div className="flex items-start gap-2 rounded-xl bg-alert-10 p-3 text-sm font-medium text-alert"><Clock size={20} variant="Bold" className="shrink-0" /><span>Under Review<span className="block font-normal">We are reviewing your request, and will contact you back soon!</span></span></div>}</div></div></div></div>
      <div ref={bar} className="no-bar relative mt-4 flex gap-3 overflow-x-auto border-y-2 border-neutral-10 bg-white px-4 py-2.5">{pills}</div></div>
    <DatesDialog open={dd} onClose={() => { sdd(false); if (loc.hash) nav('home' + loc.search, { replace: true }) }} />
  </>
}
const HelloName = () => <>{useDB().db.user.first}</>
function DatesDialog({ open, onClose }: any) {
  const { sub, upd } = useSub(), p = prog(sub.program), [a, sa] = useState(''), [b, sb] = useState(''), [t, st] = useState(false), toast = useToast()
  useEffect(() => { if (open) { sa(sub.dates.start || ''); sb(sub.dates.end || ''); st(false) } }, [open])
  const out = (d: string) => (p.start && d < p.start) || (p.end && d > p.end)
  const e1 = !a ? 'Start date is required' : out(a) ? 'Start date must be within the program dates' : '', e2 = !b ? 'End date is required' : b < a ? 'End date must be on or after start date' : out(b) ? 'End date must be within the program dates' : ''
  return <Drawer open={open} onClose={onClose} title="Program’s Actual Start & End Date" footer={<><Btn onClick={() => { st(true); if (e1 || e2) return; upd(s => { s.dates = { start: a, end: b, status: 'Pending' } }); toast('Program dates saved successfully'); onClose() }}>Confirm</Btn><Btn v="outline" onClick={onClose}>Cancel</Btn></>}>
    <div className="space-y-4">{p.start && <p className="rounded-xl bg-primary-10 p-3 text-sm text-primary">Program dates: {fmt(p.start)} to {fmt(p.end)}</p>}<Input label="Start Day" type="date" min={p.start} max={p.end} value={a} onChange={(e: any) => sa(e.target.value)} error={t && e1} /><Input label="End Day" type="date" min={a || p.start} max={p.end} value={b} onChange={(e: any) => sb(e.target.value)} error={t && e2} /><p className="flex items-center gap-2 text-sm text-neutral-60"><InfoCircle size={18} />You can request to change them again later</p></div></Drawer>
}

/* ---------- Tasks ---------- */
export function useTasks() {
  const { db } = useDB(), { sub } = useSub(), go = useGo()
  if (!sub || sub.status === 'PENDING') return []
  const t: any[] = [], add = (k: string, icon: any, title: string, label: string, on: () => void, extra: any = {}) => t.push({ k, icon, title, label, on, ...extra }), tab = (x: string) => () => go('home?tab=' + x)
  if (!db.user.photo || !db.user.dob) add('profile', <UserSquare size={32} variant="Bulk" />, 'Complement your profile', 'Complete', () => go('settings'))
  if (sub.app.status === 'notStarted') add('app', <DocumentText size={32} variant="Bulk" />, 'Start Application', 'Start', () => go(`my-programs/${sub.id}/program-form/sections/1`))
  if (sub.app.status === 'corrections') add('fix', <DocumentText size={32} variant="Bulk" />, 'Review Corrections', 'Review', tab('application'))
  if (!sub.dates.start) add('dates', <Cal size={32} variant="Bulk" />, 'Update your Program Actual start & end date', 'Update', () => go('home#dates'))
  missingDocs(sub).forEach(d => add('doc' + d.id, <DocumentText size={32} variant="Bulk" />, 'Upload ' + d.name, 'Upload', () => go(`home?tab=documents&requiredDocumentId=${d.id}`), { reason: d.status === 'Rejected' && d.reason }))
  if (sub.id === db.subs[0].id) db.appts.filter(a => a.status === 'PENDING_CONFIRMATION' && upcoming(a)).forEach(a => add('m' + a.id, <CalendarTick size={32} variant="Bulk" />, 'Are you going to attend ?', '', () => { }, { appt: a }))
  if (sub.placements.on && placeMode(sub) !== 'pending' && placeMode(sub) !== 'approved') add('pl', <Briefcase size={32} variant="Bulk" />, 'Select Placements', 'Browse Placements', tab('placement'))
  if (!sub.visaLocked && !sub.visa.length && sub.stage >= 6) add('visa', <Global size={32} variant="Bulk" />, 'Add Visa Interview', 'Add', tab('visa-info'))
  if (sub.visa[0] && !sub.visa[0].confirmed && sub.visa[0].result === 'Not Yet') add('vc', <Global size={32} variant="Bulk" />, 'Confirm Visa Interview', 'Confirm', tab('visa-info'))
  if (visaOk(sub)) { if (!sub.flights.destination) add('f1', <AirplaneSquare size={32} variant="Bulk" />, 'Flight Info', 'Add', tab('flight-info')); else if (!sub.flights.ret) add('f2', <AirplaneSquare size={32} variant="Bulk" />, 'Return Home Flight Info', 'Add', tab('flight-info')) }
  return t
}
const TaskCard = ({ t }: any) => <article className="flex flex-col gap-2 rounded-xl bg-white p-4 shadow-card"><div className="flex items-center gap-2 text-alert"><span className={/^(app|fix|doc|dates|pl|m|v|f|profile)/.test(t.k) ? 'text-alert' : ''}>{t.icon}</span>{t.reason && <Badge sm tone="error">Rejected</Badge>}</div><div><p className="text-base font-medium capitalize">{t.title}</p><p className="text-sm leading-[21px] text-neutral-60">{t.reason || 'Action Should be taken'}</p></div>
  {t.appt ? <><div className="space-y-2 rounded-xl border border-neutral-20 p-3"><p className="text-lg font-medium text-black">{t.appt.name}</p><p className="flex items-center gap-1 font-medium text-neutral-60"><Clock size={20} />{dayjs(t.appt.start).format('DD MMM, hh:mm A')}</p><p className="flex items-center gap-1 font-medium text-neutral-60">{t.appt.online ? <Video size={20} /> : <Location size={20} />}{t.appt.platform || t.appt.location}</p></div><ApptActions a={t.appt} split /></> : <Btn v="orange" size="md" className="w-full" onClick={t.on}>{t.label}</Btn>}</article>
function TasksPanel() {
  const t = useTasks(), { db } = useDB()
  return <aside id="tasks" className="sticky top-6 hidden h-[min(584px,calc(100dvh-48px))] w-[352px] shrink-0 flex-col overflow-hidden rounded-2xl lg:flex" style={{ background: t.length ? '#FD8100' : '#00B637' }}><div className="px-4 py-3 text-white"><p className="text-base font-semibold uppercase">{t.length ? 'Need Your Attention!' : 'To-do'}</p><p className="text-sm font-medium">Quick Access To All Your Tasks</p></div>
    <div className={cx('min-h-0 flex-1 rounded-2xl border bg-neutral-3', t.length ? 'space-y-3 overflow-y-auto border-secondary p-[15px]' : 'relative border-success')}>{t.length ? t.map(x => <TaskCard key={x.k} t={x} />) : <Caught name={db.user.first} />}</div></aside>
}
const Caught = ({ name }: any) => <div className="flex h-full flex-col justify-between overflow-hidden rounded-2xl"><img src="/img/confetti.webp" alt="" className="w-full" /><p className="px-4 text-center text-xl font-semibold leading-9 text-neutral-80">Perfect, {name} 👏<br />You’re all caught up!</p><img src="/img/relax.webp" alt="" className="mx-auto w-[320px] max-w-full" /></div>
function TasksMobile() {
  const sub = useSubSafe()
  const t = useTasks(), [o, s] = useState(false), { db } = useDB(), d = useDesktop(), loc = useLocation(), { tab } = useTab()
  useEffect(() => { if (loc.hash === '#tasks') { if (d) document.getElementById('tasks')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], 400); else s(true) } }, [loc.key])
  useEffect(() => s(false), [loc.pathname, loc.search])
  if (d || tab === 'placement' && (placeMode(sub) === 'browse' || location.search.includes('placementId'))) return null
  const c = t.length ? '#FD8100' : '#00B637'
  return <>{o && <div className="fixed inset-0 z-20 animate-fade bg-black/60" onClick={() => s(false)} />}<div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-20 lg:hidden" style={{ background: c }}><button aria-expanded={o} onClick={() => s(!o)} className="flex w-full items-center justify-between px-4 py-3 text-left text-white"><span><span className="block text-base font-semibold uppercase">{t.length ? 'Need Your Attention!' : 'To-do'}</span><span className="block text-sm font-medium">Quick Access To All Your Tasks</span></span><span className="flex size-8 items-center justify-center rounded-full bg-white/20">{o ? <ArrowDown2 size={24} /> : <ArrowUp2 size={24} />}</span></button>{o && <div className={cx('h-[60dvh] bg-neutral-3', t.length && 'space-y-3 overflow-y-auto p-4')}>{t.length ? t.map(x => <TaskCard key={x.k} t={x} />) : <Caught name={db.user.first} />}</div>}</div></>
}
const useSubSafe = () => useSub().sub

/* ---------- Announcements ---------- */
const ANN = [{ img: 'a1', t: 'Applications are open', d: 'Apply early to choose from more placements.' }, { img: 'a2', t: 'Meet your group', d: 'Join the orientation session with other participants.' }, { img: 'a3', t: 'New destination', d: 'Explore programs in Canada.' }, { img: 'a4', t: 'Student stories', d: 'Read how last summer went.' }, { img: 'a5', t: 'Get ready', d: 'Start collecting your documents today.' }]
function Announcements() {
  const { db, set } = useDB(), [i, s] = useState(-1), go = useGo()
  const open = (n: number) => { s(n); if (n >= 0) set(d => { if (!d.seen.includes(n)) d.seen.push(n) }) }
  useEffect(() => { if (i < 0) return; const t = setTimeout(() => open(i + 1 < ANN.length ? i + 1 : -1), 5000), k = (e: any) => { if (e.key === 'ArrowRight') open(i + 1 < ANN.length ? i + 1 : -1); if (e.key === 'ArrowLeft') open(Math.max(0, i - 1)) }; addEventListener('keydown', k); return () => { clearTimeout(t); removeEventListener('keydown', k) } }, [i])
  return <section className="space-y-3 lg:space-y-4"><SectionTitle icon={<Microscope size={28} variant="Bulk" className="text-neutral-80" />}>Announcements</SectionTitle><div className="no-bar -mx-1 flex gap-3 overflow-x-auto p-1">{ANN.map((a, n) => { const seen = db.seen.includes(n); return <button key={n} aria-label={a.t} onClick={() => open(n)} className={cx('relative size-20 shrink-0 overflow-hidden rounded-full border-2 lg:h-[213px] lg:w-[120px] lg:rounded-xl', seen ? 'border-neutral-20' : 'border-primary shadow-[0_0_0_4px_#DEE0FB]')}><img src={`/img/${a.img}.webp`} alt="" className="size-full object-cover" />{seen && <i className="absolute inset-0 bg-black/40" />}</button> })}</div>
    <Dialog open={i >= 0} onClose={() => s(-1)} label="Announcement">{i >= 0 && <div className="-m-6"><div className="relative overflow-hidden rounded-2xl"><img src={`/img/${ANN[i].img}.webp`} alt="" className="h-[min(640px,80dvh)] w-full object-cover" /><div className="absolute inset-x-3 top-3 flex gap-1">{ANN.map((_, n) => <i key={n} className={cx('h-1 flex-1 rounded-full', n <= i ? 'bg-white' : 'bg-white/40')} />)}</div><button aria-label="Close announcement" onClick={() => s(-1)} className="absolute right-3 top-6 rounded-full bg-black/40 p-1 text-white"><CloseCircle size={24} /></button>{i > 0 && <button aria-label="Previous announcement" onClick={() => open(i - 1)} className="absolute left-2 top-1/2 rounded-full bg-white/90 p-2"><ArrowLeft2 size={18} /></button>}{i < ANN.length - 1 && <button aria-label="Next announcement" onClick={() => open(i + 1)} className="absolute right-2 top-1/2 rounded-full bg-white/90 p-2"><ArrowRight2 size={18} /></button>}<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16 text-white"><p className="text-lg font-semibold">{ANN[i].t}</p><p className="text-sm">{ANN[i].d}</p><Btn className="mt-3 w-full" onClick={() => { s(-1); go('programs') }}>See our Offers</Btn></div></div></div>}</Dialog></section>
}

/* ---------- Timeline ---------- */
export function Timeline({ title = true }: any) {
  const { db } = useDB(), { sub } = useSub(), [sel, ss] = useState(sub.stage), [how, sh] = useState<'' | 'read' | 'video'>(''), [tip, st] = useState(''), tasks = useTasks()
  useEffect(() => ss(sub.stage), [sub.id, sub.stage])
  const [more, sm] = useState(false), stg = STAGES[sel], done = stg.rules.filter(r => ruleDone(sub, r, sel, db.cv)), pct = Math.round(done.length / stg.rules.length * 100)
  const panel = <div className="w-full rounded-2xl bg-primary"><div className="flex h-10 items-center justify-between px-4 text-sm font-medium text-white"><span className="uppercase">{stg.t}</span><b>{pct}%</b></div><div className="space-y-3 rounded-2xl border border-primary bg-white p-[15px]">{stg.rules.map(r => { const ok = done.includes(r); return <div key={r} className="relative flex items-center gap-2"><TickCircle size={24} variant="Bulk" className={ok ? 'text-primary' : 'text-neutral-40'} /><span className={cx('flex-1 text-base', ok ? 'text-neutral-80' : 'text-neutral-40')}>{r}</span><button aria-label={`About ${r}`} onMouseEnter={() => st(r)} onMouseLeave={() => st('')} onFocus={() => st(r)} onBlur={() => st('')} className="text-neutral-40"><InfoCircle size={18} /></button>{tip === r && <span role="tooltip" className="absolute bottom-full right-0 z-10 mb-1 w-60 rounded-2xl border border-neutral-20 bg-white p-3 text-sm shadow-soft"><b className="font-medium">{r}</b><span className="block text-neutral-60">{ok ? 'This step is complete.' : `This step is part of ${stg.t}.`}</span></span>}</div> })}{sel === sub.stage && pct < 100 && tasks[0] && !tasks[0].appt && sub.status === 'APPROVED' && <Btn className="w-full" onClick={tasks[0].on}>Let’s Complete</Btn>}</div></div>
  return <section className="space-y-3 lg:space-y-4">{title && <SectionTitle icon={<Activity size={28} variant="Bulk" />}>Program Timeline Activity</SectionTitle>}<div className="flex flex-col-reverse gap-4 lg:flex-row lg:items-start">
    <ol className="min-w-0 flex-1">{STAGES.map((s, i) => { const cur = i === sel, past = i < sub.stage, now = i === sub.stage; const c = past ? 'success' : now ? 'primary' : 'neutral'; return <li key={s.t} className={cx('flex gap-3 rounded-2xl border px-[11px]', cur ? 'min-h-20 border-primary' : 'min-h-[72px] border-transparent')}>
      <span aria-hidden className="flex w-10 shrink-0 flex-col items-center"><i className={cx('w-px flex-1 border-l border-dashed', i === 0 && 'invisible', past ? 'border-success' : now ? 'border-primary' : 'border-neutral-20')} /><span className={cx('flex size-10 items-center justify-center rounded-full', { success: 'bg-success-10', primary: 'bg-primary-10', neutral: 'bg-neutral-5' }[c])}>{past ? <TickCircle size={24} variant="Bulk" className="text-success" /> : <i className={cx('size-5 rounded-full border', now ? 'border-primary-30 bg-primary-50' : 'border-neutral-20 bg-neutral-30')} />}</span><i className={cx('w-px flex-1 border-l border-dashed', i === STAGES.length - 1 && 'invisible', past ? 'border-success' : 'border-neutral-20')} /></span>
      <span className="flex min-w-0 flex-1 flex-col justify-center"><button onClick={() => ss(i)} aria-pressed={cur} className={cx('w-full py-1 text-left text-lg font-medium', cur || past ? 'text-neutral-80' : 'text-neutral-60')}>{s.t}</button>{cur && <span className="-mt-0.5 hidden gap-3 pb-1 text-sm text-neutral-60 lg:flex"><button onClick={() => sh('read')} className="flex items-center gap-1"><InfoCircle size={24} className="text-primary" />Read how it works</button><button onClick={() => sh('video')} className="flex items-center gap-1"><PlayCircle size={24} className="text-primary" />Video how it works</button></span>}{cur && <span className="-mt-0.5 flex pb-1 text-sm lg:hidden"><button onClick={() => sm(true)} className={cx('flex items-center gap-1', title ? 'text-primary' : 'text-neutral-60')}><InfoCircle size={24} className="text-primary" />{title ? 'Click to know more' : 'How it works'}</button></span>}</span></li> })}</ol>
    <div className={cx('shrink-0 lg:block lg:sticky lg:top-6 lg:w-[277px]', title && 'hidden')}>{panel}</div></div>
    <Drawer open={more} onClose={() => sm(false)} title={stg.t}>{panel}<div className="mt-4 flex gap-2 [&>*]:flex-1"><Btn v="pale" className="!gap-1 whitespace-nowrap !px-1" onClick={() => { sm(false); sh('read') }}><InfoCircle size={20} />Read how it works</Btn><Btn v="pale" className="!gap-1 whitespace-nowrap !px-1" onClick={() => { sm(false); sh('video') }}><PlayCircle size={20} />Video how it works</Btn></div></Drawer>
    <Drawer open={!!how} onClose={() => sh('')} title={how === 'video' ? 'Video how it works' : 'Read how it works'} footer={<Btn v="pale" onClick={() => sh('')}>Got it</Btn>}>{how === 'video' && <div className="mb-4 flex aspect-video items-center justify-center rounded-xl bg-neutral-90 text-white"><div className="text-center"><PlayCircle size={56} variant="Bulk" className="mx-auto" /><p className="mt-2 text-sm">The agency’s video for this stage plays here</p></div></div>}<h3 className="text-lg font-medium text-black">{stg.t}</h3><p className="mt-1 text-sm text-neutral-60">To finish this stage, complete the steps below. Your agency moves you to the next stage after reviewing them.</p><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">{stg.rules.map(r => <li key={r}>{r}</li>)}</ol></Drawer></section>
}

/* ---------- Program info ---------- */
export const ProgramInfo = ({ p }: any) => <section className="space-y-4 p-4"><h2 className="text-base font-semibold text-black lg:text-xl">Program’s Info</h2><div className="no-bar flex gap-4 overflow-x-auto">{[0, 1, 2].map(i => <img key={i} src="/img/program.webp" alt={`${p.name} photo ${i + 1}`} className="h-[173px] w-[308px] shrink-0 rounded-2xl object-cover lg:h-[261px] lg:w-[464px]" />)}</div><div className="space-y-4 text-sm lg:text-base"><p className="font-medium">{p.desc}</p><h3 className="text-lg font-semibold">Who it’s for</h3><ul className="list-disc space-y-1 pl-5">{p.who.map((x: string) => <li key={x}>{x}</li>)}</ul><h3 className="text-lg font-semibold">What’s included</h3><ul className="list-disc space-y-1 pl-5">{p.inc.map((x: string) => <li key={x}>{x}</li>)}</ul><h3 className="text-lg font-semibold">Program details</h3><p>Type: {p.type}<br />Season: {p.start ? `${fmt(p.start)} to ${fmt(p.end)}` : 'All year round'}</p></div></section>

/* ---------- Summary ---------- */
function Summary() {
  const { db } = useDB(), { sub } = useSub(), pend = sub.status === 'PENDING', first = sub.id === db.subs[0].id
  const ap = first ? db.appts.filter(upcoming).filter(a => a.status !== 'CANCELLED').slice(0, 1) : [], iv = db.invoices.filter(i => i.sub === sub.id && inv(i).rem > 0), v = sub.visa[0], d = useDesktop()
  return <div className="flex items-start p-4 lg:p-0"><div className="min-w-0 flex-1 space-y-4 lg:space-y-6 lg:p-4">
    {!pend && <Announcements />}
    {ap.length > 0 && <section className="space-y-3 lg:space-y-4"><SectionTitle icon={<Lamp size={28} variant="Bulk" />}>Upcoming Appointments</SectionTitle>{ap.map(a => <ApptCard key={a.id} a={a} home />)}</section>}
    {iv.length > 0 && <section className="space-y-3 lg:space-y-4"><SectionTitle icon={<ReceiptDisscount size={28} variant="Bulk" />}>Required Payments</SectionTitle>{iv.map(i => <InvoiceRow key={i.id} i={i} home />)}</section>}
    {v && !pend && <section className="space-y-3 lg:space-y-4"><SectionTitle icon={<Global size={28} variant="Bulk" />}>Visa Result</SectionTitle><VisaCard v={v} title="Visa Interview Status" current home /></section>}
    {!pend && !['approved'].includes(sub.app.status) && <section className="space-y-3 lg:space-y-4"><SectionTitle icon={<DocumentText size={28} variant="Bulk" />}>Application</SectionTitle><AppCard wide={d} /></section>}
    <Timeline /></div><div className="hidden p-6 lg:block lg:self-stretch"><TasksPanel /></div></div>
}
function NoProgram() {
  const go = useGo(), { db } = useDB()
  return <><div className="flex items-center gap-2 px-4 py-3 lg:hidden"><Avatar size={48} r={16} /><p className="flex-1 font-medium">Hello, {db.user.first}</p><Bell /></div><div className="space-y-6 p-4 lg:p-6"><section className="grad relative overflow-hidden rounded-2xl p-6 lg:p-8"><h1 className="text-xl font-semibold text-black lg:text-2xl">Welcome, {db.user.first} 👋</h1><p className="mt-2 max-w-[640px] text-sm font-medium text-neutral-60">You’re one step away from moving forward. Explore available opportunities, complete your profile, and stay on track with your next steps.</p><Btn className="mt-5" onClick={() => go('programs')}>Browse Programs</Btn><img src="/img/landmarks.webp" alt="" className="mt-6 w-[360px] max-w-full lg:absolute lg:bottom-0 lg:right-6 lg:mt-0" /></section>
    <Announcements /><div className="grid gap-4 lg:grid-cols-2">{[[<UserSquare size={32} variant="Bulk" />, 'Complement your profile', 'Complete your profile to unlock the full experience.', 'Complete', 'settings'], [<Teacher size={32} variant="Bulk" />, 'Browse Programs', 'Explore available opportunities and start your journey.', 'Browse', 'programs']].map((x: any) => <article key={x[1]} className="space-y-2 rounded-xl bg-white p-4 shadow-card"><span className="text-alert">{x[0]}</span><p className="font-medium">{x[1]}</p><p className="text-sm text-neutral-60">{x[2]}</p><Btn v="orange" size="md" className="w-full" onClick={() => go(x[4])}>{x[3]}</Btn></article>)}</div></div></>
}
export function LoadGate({ children }: any) {
  const { db, set } = useDB()
  if (db.flags.load === 'loading') return <div aria-busy="true" aria-label="Loading" className="space-y-4 p-4 lg:p-6"><Skel className="h-52" /><Skel className="h-10 w-1/2" /><div className="grid gap-4 lg:grid-cols-3"><Skel className="h-64" /><Skel className="h-64" /><Skel className="h-64" /></div></div>
  if (db.flags.load === 'error') return <Empty icon={<InfoCircle size={72} variant="Bulk" />} title="Something went wrong" text="We couldn’t load this page. Please try again."><Btn onClick={() => set(d => { d.flags.load = '' })}>Try again</Btn></Empty>
  return children
}
export function Home() {
  const { sub } = useSub(), { tab, go, q } = useTab(), d = useDesktop(), det = tab === 'placement' && q.get('placementId')
  const ok = sub && tabsOf(sub).some(t => t[0] === tab)
  useEffect(() => { if (sub && !ok) go('summary') }, [sub?.id, tab, ok])
  if (!sub) return <LoadGate><NoProgram /></LoadGate>
  const T: any = { summary: Summary, 'program-info': () => <ProgramInfo p={prog(sub.program)} />, stages: () => <div className="p-4"><h2 className="mb-4 text-base font-semibold text-black lg:text-xl">Program Timeline Activity</h2><Timeline title={false} /></div>, documents: Documents, application: ApplicationTab, placement: Placements, 'visa-info': VisaTab, 'flight-info': FlightTab }
  const C = T[ok ? tab : 'summary']
  return <LoadGate>{!(det && !d) && <Banner sub={sub} />}<div className="border-neutral-10 lg:border-t-2" key={sub.id + tab}><C /></div><TasksMobile /></LoadGate>
}
