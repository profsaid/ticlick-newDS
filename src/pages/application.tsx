import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { DocumentText, ArrowRight2, ArrowLeft2, TickCircle, LockCircle, InfoCircle, Logout, MessageQuestion, Clock, CloseCircle, ArrowLeft } from 'iconsax-reactjs'
import { useSub, useDB, appProgress, isAnswered } from '../store'
import { SECTIONS, Q, Section } from '../questions'
import { COUNTRY_NAMES } from '../countries'
import { Btn, cx, Input, Textarea, Radio, Select, Phone, Label, Err, Check, Drawer, IconBtn, useDesktop, Confirm, SectionTitle, Success, useToast } from '../ui'
import { useGo, L } from '../shell'

const S: any = {
  notStarted: ['Start Your Application', 'Complete your application form to continue your program journey.', 'Start My Application', 'primary'],
  inProgress: ['Resume Your Application', 'Complete your application form to continue your program journey.', 'Resume My Application', 'primary'],
  underReview: ['Application Under Review', 'Your application has been submitted and is currently being reviewed.', 'View Application', 'alert'],
  corrections: ['Action Required', 'Your application needs corrections. Please review the feedback and update your responses.', 'Review Corrections', 'error'],
  approved: ['Application Approved', 'Congratulations! Your application has been approved.', 'View Application', 'success'],
  withdrawn: ['Application Withdrawn', 'This application has been withdrawn and is no longer active.', '', 'neutral'],
  archived: ['Application Archived', 'This application has been archived and is no longer accessible.', '', 'neutral'],
}
const C: any = { primary: ['bg-primary-10 text-primary-60', 'bg-primary'], alert: ['bg-alert-10 text-alert', 'bg-alert'], error: ['bg-error-10 text-error', 'bg-error'], success: ['bg-success-10 text-success', 'bg-success'], neutral: ['bg-neutral-5 text-neutral-60', 'bg-neutral-40'] }
export function AppCard({ wide }: { wide?: boolean }) {
  const { sub, upd } = useSub(), go = useGo(), [w, sw] = useState(false), st = sub.app.status, [t, d, b, c] = S[st], p = ['underReview', 'approved'].includes(st) ? 100 : appProgress(sub)
  const start = () => { const first = st === 'corrections' ? +Object.keys(sub.app.issues)[0]?.split('.')[0] || 1 : SECTIONS.find(s => s.qs.some(q => q.req && !isAnswered(sub.app.answers[q.id])))?.id || 1; if (st === 'notStarted') upd(s => { s.app.status = 'inProgress' }); go(`my-programs/${sub.id}/program-form/sections/${st === 'notStarted' ? 1 : first}`) }
  const I = st === 'underReview' ? Clock : st === 'approved' ? TickCircle : ['withdrawn', 'archived'].includes(st) ? CloseCircle : st === 'corrections' ? InfoCircle : DocumentText
  return <div><div className={cx('rounded-2xl bg-white', wide === undefined ? 'border border-neutral-10 p-6 shadow-card' : wide ? 'p-6 shadow-card' : 'ring-grad p-3')}>
    <div className={cx('flex gap-3', wide === undefined ? 'flex-col items-center text-center' : 'items-center')}><span className={cx('flex shrink-0 items-center justify-center rounded-full', wide === undefined ? 'size-20' : wide ? 'size-16' : 'hidden', C[c][0])}><I size={32} variant="Bulk" /></span><div><p className="text-base font-medium">{t}</p><p className="text-sm text-neutral-60">{d}</p></div></div>
    {!['withdrawn', 'archived'].includes(st) && <div className={cx('my-4 flex items-center gap-2', wide === undefined && 'flex-col')}><span role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} className="h-2.5 w-full flex-1 shrink-0 overflow-hidden rounded-full bg-primary-10"><i className={cx('block h-2.5 rounded-full transition-all', C[c][1])} style={{ width: `max(${p}%,10px)` }} /></span><span className="text-sm">{p}%</span></div>}
    {b && <Btn v={c === 'error' ? 'dangerSolid' : c === 'primary' ? 'primary' : 'pale'} className="w-full" onClick={start}>{b}<ArrowRight2 size={18} /></Btn>}
    {['inProgress', 'corrections'].includes(st) && wide === undefined && <button onClick={() => sw(true)} className="mt-3 w-full text-center text-sm font-medium text-error">Withdraw application</button>}</div>
    {['notStarted', 'inProgress'].includes(st) && <p className="mt-2 text-center text-sm text-neutral-60">Save progress anytime, it’s automatically saved</p>}
    <Confirm open={w} onClose={() => sw(false)} danger title="Confirm Withdrawal" text="This application will be withdrawn and no longer active." ok="Confirm Withdrawal" onOk={() => { upd(s => { s.app.status = 'withdrawn' }); sw(false) }} /></div>
}
export const ApplicationTab = () => <section className="p-4"><h2 className="text-base font-semibold text-black lg:text-xl">Application</h2><div className="flex flex-col-reverse items-center gap-6 pt-4 lg:relative lg:min-h-[480px] lg:flex-row lg:justify-center"><img src="/img/application.webp" alt="" className="w-[280px] lg:absolute lg:bottom-0 lg:left-0 lg:w-[359px]" /><div className="w-full max-w-[416px]"><AppCard /></div></div></section>

/* ---------- Form ---------- */
const err = (q: Q, v: any) => !isAnswered(v) ? (q.req ? 'This field is required' : '') : q.type === 'e' && !/^\S+@\S+\.\S+$/.test(v) ? 'Invalid email' : q.type === 'u' && !/^https?:\/\/\S+\.\S+/.test(v) ? 'Enter correct url!' : q.type === 't' && v.n.replace(/\D/g, '').length < 7 ? 'Enter a valid phone number' : ''
function Field({ q, v, on, e, ro }: any) {
  const wrap = (x: any) => <div><Label required={q.req}>{q.label}</Label>{x}<Err>{e}</Err></div>
  const p = { label: q.label, required: q.req, value: v || '', error: e, disabled: ro, onChange: (x: any) => on(x.target ? x.target.value : x) }
  if (q.type === 'r') return wrap(<div className="rounded-lg border border-neutral-10 p-3"><Radio vertical={q.opts.length > 2} name={q.label} options={q.opts} value={v} onChange={on} disabled={ro} /></div>)
  if (q.type === 'k') return wrap(<div className="space-y-2 rounded-lg border border-neutral-10 p-3">{q.opts.map((o: string) => <Check key={o} checked={v?.includes(o)} onChange={(c: boolean) => !ro && on(c ? [...(v || []), o] : v.filter((y: string) => y !== o))}>{o}</Check>)}</div>)
  if (q.type === 'c') return <Select {...p} options={COUNTRY_NAMES} search placeholder="Select country" />
  if (q.type === 'l') return <Select {...p} options={q.opts} />
  if (q.type === 't') return <Phone {...p} value={v} />
  if (q.type === 'p') return <Textarea {...p} max={1000} />
  return <Input {...p} type={q.type === 'd' ? 'date' : q.type === 'n' ? 'number' : q.type === 'e' ? 'email' : 'text'} step="any" />
}
export function Form() {
  const { sid, sec } = useParams(), { db, set } = useDB(), nav = useNavigate(), go = useGo(), d = useDesktop(), sub = db.subs.find(s => s.id === Number(sid)), [touched, tt] = useState<number[]>([]), [fb, sf] = useState(false), [sent, ss] = useState(false), [saved, sv] = useState(false), tm = useRef<any>(null), toast = useToast(), top = useRef<HTMLDivElement>(null)
  useEffect(() => { top.current?.scrollTo(0, 0); window.scrollTo(0, 0) }, [sec])
  if (!sub) return null
  const menu = sec === 'menu', s = SECTIONS.find(x => x.id === Number(sec)) || SECTIONS[0], ro = ['underReview', 'approved', 'withdrawn', 'archived'].includes(sub.app.status), p = appProgress(sub), i = SECTIONS.indexOf(s), fixing = sub.app.status === 'corrections'
  const upd = (f: (x: any) => void) => set(db => f(db.subs.find(x => x.id === sub.id)))
  const A = sub.app.answers, issues = (x: Section) => x.qs.filter(q => sub.app.issues[q.id]).length, locked = (x: Section) => sub.app.locked.includes(x.id), complete = (x: Section) => x.qs.every(q => !err(q, A[q.id]))
  const put = (q: Q, v: any) => { upd(x => { x.app.answers[q.id] = v; if (x.app.status === 'notStarted') x.app.status = 'inProgress'; delete x.app.issues[q.id] }); sv(true); clearTimeout(tm.current); tm.current = setTimeout(() => sv(false), 1500) }
  const to = (n: any) => { if (!menu) { tt(a => [...a, s.id]); upd(x => { if (!x.app.visited.includes(s.id)) x.app.visited.push(s.id) }) } nav(L(`my-programs/${sub.id}/program-form/sections/${n}`)) }
  const left = SECTIONS.filter(x => !locked(x) && !complete(x)), nIss = Object.keys(sub.app.issues).length
  const submit = () => { if (left.length || nIss) { tt(SECTIONS.map(x => x.id)); toast(nIss ? 'Resolve the remaining issues first' : `Complete ${left[0].title} first`, true); to(nIss ? SECTIONS.find(x => issues(x))!.id : left[0].id); return } upd(x => { x.app.status = 'underReview' }); ss(true) }
  const exit = () => { set(x => { x.current = sub.id }); go('home?tab=application') }
  const bar = <div className="flex items-center gap-4 lg:gap-6"><span role="progressbar" aria-label="Program form progress" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} className="h-1.5 flex-1 rounded-full bg-alert-10"><i className="block h-1.5 rounded-full bg-alert transition-all" style={{ width: p + '%' }} /></span><b className="text-sm font-semibold text-alert lg:text-base">{p}%</b></div>
  const list = <ol>{SECTIONS.map((x, n) => { const cur = !menu && x.id === s.id || menu && x.id === (left[0]?.id), is = issues(x), lk = locked(x), ok = !is && complete(x) && sub.app.status !== 'notStarted'; const c = is ? 'error' : lk ? 'lock' : cur ? 'primary' : ok ? 'success' : 'neutral'
    return <li key={x.id}><button aria-current={cur ? 'step' : undefined} onClick={() => to(x.id)} className={cx('flex h-[72px] w-full gap-3 rounded-2xl border px-3 text-left', cur ? 'border-primary' : 'border-transparent hover:bg-black/[.02]')}><span aria-hidden className="flex w-10 shrink-0 flex-col items-center"><i className={cx('flex-1 border-l border-dashed', n === 0 && 'invisible', LN[c])} /><span className={cx('flex size-10 items-center justify-center rounded-full', BG[c])}>{c === 'success' ? <TickCircle size={24} variant="Bulk" /> : c === 'error' ? <InfoCircle size={24} variant="Bulk" /> : c === 'lock' ? <LockCircle size={24} variant="Bulk" /> : <i className={cx('size-5 rounded-full', cur ? 'bg-primary-50' : 'bg-neutral-30')} />}</span><i className={cx('flex-1 border-l border-dashed', n === SECTIONS.length - 1 && 'invisible', LN[c])} /></span><span className="min-w-0 flex-1 self-center"><span className={cx('block truncate text-lg font-medium leading-[27px]', c === 'neutral' || c === 'lock' ? 'text-neutral-60' : 'text-neutral-80')}>{x.title}</span><span className="text-sm text-neutral-60">{x.qs.length} Questions{is ? ` - ${is} Issue${is > 1 ? 's' : ''}` : lk ? ' - Locked' : ''}</span></span>{!d && <ArrowRight2 size={20} className="self-center text-neutral-60" />}</button></li> })}</ol>
  const action = ro ? null : <Btn disabled={false} className="max-lg:w-full" onClick={submit}>{fixing ? 'Resubmit Application' : 'Submit Application'}</Btn>
  const done = <Success open={sent} onClose={() => { ss(false); exit() }} title="Application Under Review" text="Your application has been submitted and is currently being reviewed." />
  if (!d && menu) return <div className="min-h-dvh pb-40"><Top t="Application’s Questions" on={exit} out /><div className="space-y-4 p-4">{bar}{list}</div>{!ro && <div className="pb-safe fixed inset-x-0 bottom-0 bg-white p-4 text-center shadow-up">{action}<p className="mt-2 text-sm text-neutral-60">{nIss ? 'Go resolve all your issues then return back to this menu to resubmit your application.' : 'Save progress anytime, it’s automatically saved'}</p></div>}{done}</div>
  const show = (touched.includes(s.id) || sub.app.visited.includes(s.id)) && !ro, lk = ro || locked(s)
  return <div className="flex min-h-dvh bg-white lg:h-dvh"><aside className="relative hidden w-[416px] shrink-0 flex-col bg-neutral-3 lg:flex"><div className="flex-1 overflow-y-auto p-6 pb-0 pt-10"><h1 className="mb-6 text-[23px] font-semibold leading-8 text-black">Your Application’s Questions</h1>{list}</div><div className="flex h-[150px] shrink-0 items-end"><button aria-label="Exit application" title="Exit application" onClick={exit} className="mb-10 ml-6 text-primary"><Logout size={40} variant="TwoTone"/></button><img src="/img/peek.webp" alt="" className="-mt-20 ml-0 w-[300px]" /></div></aside>
    <div className="flex min-w-0 flex-1 flex-col"><div className="lg:hidden"><Top t={s.title} on={() => to('menu')} /></div><div ref={top} className="flex-1 space-y-6 p-4 pb-28 lg:overflow-y-auto lg:p-10 lg:pb-10">{bar}<h2 className="hidden pt-4 text-xl font-semibold text-black lg:block">{s.title}</h2>
      {issues(s) > 0 && <div className="flex items-center gap-2 rounded-xl bg-error-10 px-4 py-3 text-error"><MessageQuestion size={24} className="shrink-0 self-start" /><div className="flex-1"><p className="text-base font-medium">Section Review Feedback</p><p className="text-sm font-medium">Our team reviewed this section and found some information that requires correction before we can continue processing your application.</p></div><Btn v="dangerSolid" onClick={() => sf(true)} className="rounded-full">View</Btn></div>}
      {locked(s) && !ro && <p className="flex items-center gap-2 rounded-xl bg-neutral-3 p-4 text-sm text-neutral-60"><LockCircle size={20} variant="Bulk" />This section is locked by your agency and can’t be edited.</p>}
      {ro && <p className="flex items-center gap-2 rounded-xl bg-alert-10 p-4 text-sm font-medium text-alert"><Clock size={20} variant="Bold" />{S[sub.app.status][1]}</p>}
      <div className="space-y-4">{s.qs.map(q => <Field key={q.id} q={q} v={A[q.id]} on={(v: any) => put(q, v)} ro={lk} e={sub.app.issues[q.id] || (show && err(q, A[q.id]))} />)}</div></div>
      <div className="pb-safe z-20 flex shrink-0 items-center gap-3 bg-white px-4 py-3 shadow-up max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 lg:px-6"><IconBtn size={48} aria-label="Previous section" disabled={!i} onClick={() => to(SECTIONS[i - 1].id)} className="text-primary"><ArrowLeft2 size={20} /></IconBtn><IconBtn size={48} aria-label="Next section" disabled={i === SECTIONS.length - 1} onClick={() => to(SECTIONS[i + 1].id)} className="text-primary"><ArrowRight2 size={20} /></IconBtn><span className="flex-1" />{d ? action : i === SECTIONS.length - 1 && <Btn v="pale" onClick={() => to('menu')}>Done</Btn>}</div></div>
    {saved && <div role="status" className="fixed bottom-24 left-1/2 z-30 flex h-11 -translate-x-1/2 animate-fade items-center gap-2 rounded-full bg-black px-4 text-sm font-medium text-white lg:left-[calc(50%+208px)]"><TickCircle size={20} />Changes Saved</div>}
    <Drawer open={fb} onClose={() => sf(false)} title="Review Feedback" footer={<Btn v="pale" onClick={() => sf(false)}>Got it</Btn>}><div className="space-y-3">{s.qs.filter(q => sub.app.issues[q.id]).map(q => <div key={q.id} className="rounded-xl border border-neutral-20 p-4"><p className="font-medium">{q.label}</p><p className="mt-1 text-sm text-error">{sub.app.issues[q.id]}</p></div>)}</div></Drawer>{done}</div>
}
const Top = ({ t, on, out }: any) => <div className="sticky top-0 z-20 flex h-[60px] items-center bg-white px-4"><button aria-label="Back" onClick={on} className="w-8">{out ? <Logout size={24}/> : <ArrowLeft size={24} />}</button><h1 className="flex-1 truncate text-center text-xl text-black">{t}</h1><span className="w-8" /></div>
const LN: any = { error: 'border-error', success: 'border-success', primary: 'border-primary', lock: 'border-neutral-20', neutral: 'border-neutral-20' }
const BG: any = { error: 'bg-error-10 text-error', success: 'bg-success-10 text-success', primary: 'bg-primary-10', lock: 'bg-neutral-10 text-neutral-60', neutral: 'bg-neutral-5' }
