/* The date and time picker of the Ticlick CRM prototype (ticlick-programs, "Every date and time field"), with the portal's tokens.
   Click a field to pick, or type: 16/12/2026, 16 Dec 2026, 2:30 pm, 14:30. The value stays YYYY-MM-DD or HH:mm. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDown2, ArrowLeft2, ArrowRight2 } from 'iconsax-reactjs'
import clsx from 'clsx'
import { useToast } from './ui'

const ML = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], MS = ML.map(m => m.slice(0, 3)), pad = (n: number) => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`
const showD = (v: string) => { const [y, m, d] = v.split('-'); return `${pad(+d)} ${MS[+m - 1]} ${y}` }
const showT = (v: string) => { const [h, m] = v.split(':').map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}` }
const readD = (t: string) => {
  t = t.trim(); let y = 0, m = -1, d = 0, x: RegExpMatchArray | null
  if (x = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)) [y, m, d] = [+x[1], +x[2] - 1, +x[3]]
  else if (x = t.match(/^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{4})$/)) [y, m, d] = [+x[3], +x[2] - 1, +x[1]]
  else if (x = t.match(/^(\d{1,2})\s+([a-z]{3,9})\.?,?\s+(\d{4})$/i)) [y, m, d] = [+x[3], MS.findIndex(s => s.toLowerCase() === x![2].slice(0, 3).toLowerCase()), +x[1]]
  const D = new Date(y, m, d); return m >= 0 && D.getFullYear() === y && D.getMonth() === m && D.getDate() === d ? iso(y, m, d) : null
}
const readT = (t: string) => { const x = t.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i); if (!x) return null; let h = +x[1]; const m = +(x[2] || 0), a = x[3]?.toLowerCase(); if (a) { if (h < 1 || h > 12) return null; h = h % 12 + (a === 'pm' ? 12 : 0) } return h > 23 || m > 59 ? null : `${pad(h)}:${pad(m)}` }

const on = 'bg-primary font-semibold text-white', off = 'text-neutral-80 hover:bg-primary-10'
const Nav = ({ go, children }: any) => <div className="mb-2 flex items-center justify-between gap-1">{[-1, 1].map(n => { const I = n < 0 ? ArrowLeft2 : ArrowRight2; return <button key={n} type="button" tabIndex={-1} aria-label={n < 0 ? 'Previous' : 'Next'} onClick={() => go(n)} className={clsx('flex size-8 items-center justify-center rounded-lg text-neutral-60 hover:bg-primary-10', n > 0 && 'order-3')}><I size={16} /></button> })}{children}</div>
const head = 'inline-flex h-8 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-black hover:bg-primary-5'

function Days({ value, min, max, set }: any) {
  const now = new Date(), today = iso(now.getFullYear(), now.getMonth(), now.getDate())
  /* Open on the picked month; with no value, on the nearest month that can be picked. */
  const from = value || (min && today < min ? min : max && today > max ? max : today)
  const [view, sv] = useState<'days' | 'months' | 'years'>('days'), [y, sy] = useState(+from.slice(0, 4)), [m, sm] = useState(+from.slice(5, 7) - 1)
  const out = (s: string) => (min && s < min) || (max && s > max)
  if (view === 'months') return <><Nav go={(n: number) => sy(y + n)}><button type="button" tabIndex={-1} aria-label="Choose year" onClick={() => sv('years')} className={head}>{y}</button></Nav><div className="grid grid-cols-3 gap-1.5">{MS.map((x, i) => <button key={x} type="button" tabIndex={-1} onClick={() => { sm(i); sv('days') }} className={clsx('h-10 rounded-lg text-center text-sm', i === m ? on : off)}>{x}</button>)}</div></>
  if (view === 'years') { const s = y - y % 12; return <><Nav go={(n: number) => sy(y + 12 * n)}><span className="text-sm font-semibold tabular-nums text-black">{s} – {s + 11}</span></Nav><div className="grid grid-cols-3 gap-1.5">{Array.from({ length: 12 }, (_, i) => s + i).map(x => <button key={x} type="button" tabIndex={-1} onClick={() => { sy(x); sv('months') }} className={clsx('h-10 rounded-lg text-center text-sm tabular-nums', x === y ? on : off)}>{x}</button>)}</div></> }
  const go = (n: number) => { const d = new Date(y, m + n, 1); sy(d.getFullYear()); sm(d.getMonth()) }
  return <><Nav go={go}><span className="flex items-center gap-1"><button type="button" tabIndex={-1} aria-label="Choose month" onClick={() => sv('months')} className={head}>{ML[m]}<ArrowDown2 size={14} className="text-neutral-60" /></button><button type="button" tabIndex={-1} aria-label="Choose year" onClick={() => sv('years')} className={head}>{y}<ArrowDown2 size={14} className="text-neutral-60" /></button></span></Nav>
    <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs text-neutral-60">{['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => <span key={x}>{x}</span>)}</div>
    <div className="grid grid-cols-7 gap-1">{Array.from({ length: (new Date(y, m, 1).getDay() + 6) % 7 }, (_, i) => <span key={'b' + i} />)}{Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => { const s = iso(y, m, i + 1), o = out(s); return <button key={s} type="button" tabIndex={-1} disabled={!!o} aria-label={showD(s)} aria-pressed={s === value} onClick={() => set(s)} className={clsx('h-9 rounded-lg text-center text-sm tabular-nums', s === value ? on : o ? 'cursor-not-allowed text-neutral-30' : s === today ? 'font-semibold text-primary ring-1 ring-inset ring-primary-30 hover:bg-primary-10' : off)}>{i + 1}</button> })}</div>
    <div className="mt-2 flex items-center justify-between border-t border-neutral-10 pt-2 text-sm font-medium"><button type="button" tabIndex={-1} onClick={() => set('')} className="px-1 text-neutral-60 hover:underline">Clear</button><button type="button" tabIndex={-1} disabled={!!out(today)} onClick={() => set(today)} className="px-1 text-primary hover:underline disabled:cursor-not-allowed disabled:text-neutral-40 disabled:no-underline">Today</button></div></>
}
function Times({ value, set }: any) {
  const r = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => { const L = r.current!, x = L.querySelector<HTMLElement>('[data-on]'); if (x) L.scrollTop = x.offsetTop - L.clientHeight / 2 + 18 }, [])
  const near = value ? `${value.slice(0, 3)}${pad(Math.floor(+value.slice(3) / 15) * 15)}` : '09:00'
  return <div ref={r} className="relative max-h-60 overflow-y-auto pr-1">{Array.from({ length: 96 }, (_, i) => `${pad(Math.floor(i / 4))}:${pad(i % 4 * 15)}`).map(s => <button key={s} type="button" tabIndex={-1} data-on={s === near ? '' : undefined} onClick={() => set(s)} className={clsx('h-9 w-full rounded-lg px-3 text-left text-sm tabular-nums', s === value ? on : off)}>{showT(s)}</button>)}</div>
}

export function PickInput({ kind, box, value, onChange, min, max, placeholder, ...p }: any) {
  const date = kind === 'date', show = (v: string) => v ? (date ? showD(v) : showT(v)) : '', [text, st] = useState(show(value)), [open, so] = useState(false), [at, sa] = useState<any>({ visibility: 'hidden' }), inp = useRef<HTMLInputElement>(null), pop = useRef<HTMLDivElement>(null), toast = useToast()
  useEffect(() => { st(show(value)) }, [value])
  const send = (v: string) => { st(show(v)); if (v !== (value || '')) onChange?.({ target: { value: v } }) }
  const commit = () => { if (text === show(value)) return; const v = text.trim() ? (date ? readD(text) : readT(text)) : ''; if (v === null) { st(show(value)); toast(date ? 'Use a date like 16/12/2026' : 'Use a time like 2:30 PM', true) } else send(v) }
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const r = box.current!.getBoundingClientRect(), h = pop.current!.offsetHeight, w = pop.current!.offsetWidth, up = r.bottom + 6 + h > innerHeight - 8 && r.top - 6 - h >= 8
      if (r.bottom < 0 || r.top > innerHeight) return so(false)
      sa({ left: Math.max(8, Math.min(r.left, innerWidth - w - 8)), ...(up ? { bottom: innerHeight - r.top + 6 } : { top: Math.max(8, Math.min(r.bottom + 6, innerHeight - h - 8)) }) })
    }
    place()
    const close = () => so(false), inside = (e: Event) => pop.current?.contains(e.target as Node)
    const down = (e: Event) => { if (!inside(e) && !box.current?.contains(e.target as Node)) close() }, key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); close() } if (e.key === 'Tab') close() }, scroll = (e: Event) => { if (!inside(e)) place() }
    document.addEventListener('pointerdown', down, true); document.addEventListener('keydown', key, true); window.addEventListener('scroll', scroll, true); window.addEventListener('resize', place)
    return () => { document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', key, true); window.removeEventListener('scroll', scroll, true); window.removeEventListener('resize', place) }
  }, [open])
  const pick = (v: string) => { send(v); so(false); inp.current?.focus() }
  return <><input {...p} ref={inp} type="text" autoComplete="off" inputMode={matchMedia('(pointer:coarse)').matches ? 'none' : undefined} aria-haspopup="dialog" aria-expanded={open} placeholder={placeholder || (date ? 'dd/mm/yyyy' : 'hh:mm AM')} value={text} onChange={e => st(e.target.value)} onBlur={commit} onClick={() => so(true)} onKeyDown={e => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); so(true) } if (e.key === 'Enter') { commit(); so(false) } }} />
    {open && createPortal(<div ref={pop} role="dialog" aria-label={date ? 'Choose date' : 'Choose time'} style={at} onMouseDown={e => e.preventDefault()} className={clsx('fixed z-[70] animate-fade rounded-xl border border-neutral-20 bg-white p-2.5 shadow-soft', date ? 'w-[296px]' : 'w-[180px]')}>{date ? <Days value={value} min={min} max={max} set={pick} /> : <Times value={value} set={pick} />}</div>, document.body)}</>
}
