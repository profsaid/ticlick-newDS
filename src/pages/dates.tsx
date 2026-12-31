/* The student's own program dates: one pop-up everywhere, and the check of a placement against them. */
import { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { Calendar, TickCircle, CloseCircle, InfoCircle } from 'iconsax-reactjs'
import { useSub, prog, PLACEMENTS, Sub } from '../store'
import { Btn, Dialog, Input, cx, useToast } from '../ui'

export const fmt = (d?: string) => d ? dayjs(d).format('DD MMM YYYY') : '--/--/----'
export const range = (x: { start: string; end: string }) => `${fmt(x.start)} - ${fmt(x.end)}`
export type Fit = 'unset' | 'in' | 'out'
/** The rule, in one place: the placement starts on or after the student's start date and ends on or before the student's end date. */
export const within = (x: { start: string; end: string }, start: string, end: string) => x.start >= start && x.end <= end
export const datesSet = (s: Sub) => !!s.dates.start && !!s.dates.end && s.dates.status !== 'Rejected'
export const fitOf = (s: Sub, x: any): Fit => !datesSet(s) ? 'unset' : within(x, s.dates.start!, s.dates.end!) ? 'in' : 'out'
export const fitText = (f: Fit) => f === 'in' ? 'text-success' : f === 'out' ? 'text-error' : ''

export function FitNote({ fit, short, added }: { fit: Fit; short?: boolean; added?: boolean }) {
  if (fit === 'unset') return null
  const I = fit === 'in' ? TickCircle : CloseCircle
  return <p className="flex items-start gap-1 text-xs leading-[18px] text-neutral-80"><I size={16} variant="Bold" className={cx('mt-px shrink-0', fitText(fit))} /><span>{fit === 'in' ? short ? 'Ready to add' : added ? 'Within your program dates. Added to My Placements.' : 'Within your program dates. You are ready to add this placement.' : short ? 'Outside your program dates' : added ? 'Outside your program dates. Remove it or request to change your dates.' : 'Outside your program dates. You can’t add this placement.'}</span></p>
}

/** `placement` is set when the student opens it from a placement; `onFit` runs after saving if that placement fits. */
export function DatesDialog({ open, onClose, placement, onFit }: { open: boolean; onClose: () => void; placement?: any; onFit?: () => void }) {
  const { sub, upd } = useSub(), p = prog(sub.program), [a, sa] = useState(''), [b, sb] = useState(''), [t, st] = useState(false), toast = useToast(), change = datesSet(sub)
  useEffect(() => { if (open) { sa(sub.dates.start || ''); sb(sub.dates.end || ''); st(false) } }, [open])
  const out = (d: string) => (p.start && d < p.start) || (p.end && d > p.end), scope = p.start ? `${fmt(p.start)} - ${fmt(p.end)}` : ''
  const e1 = !a ? 'Start date is required' : out(a) ? `Must be within ${scope}` : ''
  const e2 = !b ? 'End date is required' : a && b < a ? 'End date must be on or after start date' : out(b) ? `Must be within ${scope}` : ''
  const ok = !e1 && !e2, same = change && a === sub.dates.start && b === sub.dates.end
  const fits = ok && placement ? within(placement, a, b) : null
  const lost = ok && !placement || ok && change ? sub.placements.cart.filter(id => !within(PLACEMENTS.find(x => x.id === id)!, a, b)).length : 0
  const tone = fits === true ? 'border-success-20 bg-success-10 text-success' : fits === false ? 'border-error-20 bg-error-10 text-error' : 'border-alert-20 bg-alert-10 text-alert'
  const save = () => {
    st(true); if (!ok) return
    upd(s => { s.dates = { start: a, end: b, status: 'Pending' } }); onClose()
    if (fits && onFit && !change) onFit(); else toast(change ? 'Date change request sent' : 'Program dates saved successfully')
  }
  return <Dialog locked open={open} onClose={onClose} label="Program’s Actual Start & End Date"><div className="flex flex-col items-center text-center"><span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-10 text-primary"><Calendar size={32} /></span><h3 className="text-xl font-medium leading-[30px] text-neutral-80">{change ? 'Request to Change Dates' : 'Program’s Actual Start & End Date'}</h3><p className="mt-0.5 text-base text-neutral-60">{change ? 'Your agency will review the new dates' : 'You can request to change them again later'}</p></div>
    <div className="mt-4 space-y-4"><Input label="Start Date" type="date" min={p.start} max={p.end} value={a} onChange={(e: any) => sa(e.target.value)} error={(t || (a && out(a))) && e1} /><Input label="End Date" type="date" min={a || p.start} max={p.end} value={b} onChange={(e: any) => sb(e.target.value)} error={(t || (b && ((a && b < a) || out(b)))) && e2} />
      {placement ? <div aria-live="polite" className={cx('rounded-xl border px-[15px] py-[11px] text-sm font-medium leading-[21px]', tone)}><p>{fits === true ? change ? 'This placement is within these dates. You can add it after you send the request.' : 'This placement is within your dates. Confirm to add it.' : fits === false ? `This placement is outside these dates. You can save them, but you can’t add this placement.` : 'Make sure the placement dates you’re applying for fall inside these program dates.'}</p><p className="mt-1 text-neutral-80">Placement dates: <span className="whitespace-nowrap">{range(placement)}</span></p></div>
        : !change && <p className="flex items-center gap-2 text-sm text-neutral-60"><InfoCircle size={18} className="shrink-0" />{scope && `Program: ${scope}`}</p>}
      {lost > 0 && <p className="rounded-xl border border-alert-20 bg-alert-10 px-[15px] py-[11px] text-sm font-medium leading-[21px] text-alert">{lost === 1 ? '1 placement' : `${lost} placements`} in My Placements will be outside these dates.</p>}</div>
    <div className="mt-6 flex gap-3 [&>*]:flex-1"><Btn v="ghost" onClick={onClose}>Cancel</Btn><Btn disabled={same} className="disabled:!text-primary-50" onClick={save}>{change ? 'Send Request' : 'Confirm'}</Btn></div></Dialog>
}
