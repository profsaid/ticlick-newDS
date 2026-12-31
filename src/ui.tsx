import { ReactNode, useEffect, useRef, useState, createContext, useContext, ChangeEvent } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { CloseSquare, CloseCircle, ArrowDown2, ArrowRight2, ArrowLeft, TickCircle, InfoCircle, EyeSlash, Eye, DocumentText, Trash, SearchNormal1 } from 'iconsax-reactjs'
import * as Flags from 'country-flag-icons/react/3x2'
import { ICal, IClock } from './icons'
import { COUNTRIES } from './countries'
import { PickInput } from './picker'

export const cx = clsx
export const useDesktop = () => {
  const q = '(min-width:1024px)'
  const [m, s] = useState(() => matchMedia(q).matches)
  useEffect(() => { const l = matchMedia(q), f = () => s(l.matches); l.addEventListener('change', f); return () => l.removeEventListener('change', f) }, [])
  return m
}

/* ---------- Button ---------- */
const V: Record<string, string> = {
  primary: 'bg-primary text-white hover:bg-primary-70 disabled:bg-primary-10 disabled:text-white',
  outline: 'border border-primary text-primary hover:border-primary-70 hover:bg-primary-5 disabled:border-neutral-30 disabled:text-neutral-50',
  pale: 'bg-primary-10 border border-primary-10 text-primary hover:bg-primary-20 disabled:opacity-40',
  ghost: 'border border-neutral-20 text-neutral-80 bg-white hover:bg-neutral-3 disabled:opacity-50',
  ghostPrimary: 'border border-neutral-20 text-primary bg-white hover:bg-primary-5 disabled:opacity-50',
  ghostOrange: 'border border-neutral-20 text-secondary bg-white hover:bg-secondary-5',
  orange: 'bg-secondary/10 border border-secondary/20 text-secondary hover:bg-secondary/20',
  alert: 'bg-alert-10 border border-alert-20 text-alert hover:bg-alert-20',
  danger: 'bg-error-10 text-error hover:bg-error-20 disabled:opacity-50',
  dangerSolid: 'bg-error text-white hover:bg-error/80 disabled:bg-error-20',
  success: 'bg-success-10 text-success hover:bg-success-20 disabled:opacity-50',
}
export function Btn({ v = 'primary', size = 'lg', className, loading, children, ...p }: any) {
  return <button type="button" {...p} disabled={p.disabled || loading} className={cx('inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors disabled:cursor-not-allowed', size === 'lg' ? 'h-12 px-5' : 'h-10 px-3', V[v], className)}>
    {loading ? <Spinner /> : children}</button>
}
export const IconBtn = ({ className, size = 40, ...p }: any) => <button type="button" {...p} style={{ width: size, height: size }} className={cx('inline-flex shrink-0 items-center justify-center rounded-xl border border-neutral-20 bg-white text-neutral-80 transition-colors hover:bg-neutral-3 disabled:opacity-40', className)} />
export const Spinner = ({ className = 'size-5' }) => <span role="status" aria-label="Loading" className={cx('inline-block animate-spin rounded-full border-2 border-current border-r-transparent', className)} />

/* ---------- Badges & pills ---------- */
const TONE: Record<string, string> = { alert: 'bg-alert-10 text-alert', success: 'bg-success-10 text-success', error: 'bg-error-10 text-error', primary: 'bg-primary-10 text-primary', neutral: 'bg-neutral-10 text-neutral-60' }
export const Badge = ({ tone = 'alert', children, className, sm }: any) => <span className={cx('inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full font-medium', sm ? 'h-6 border px-[7px] text-[11px]' : 'h-8 px-3 text-[11px]', TONE[tone], sm && (tone === 'alert' ? 'border-alert-20' : 'border-transparent'), className)}>{children}</span>
export const Tag = ({ tone = 'success', children, className }: any) => <span className={cx('inline-flex h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3 text-sm', TONE[tone], className)}>{children}</span>
export const Pill = ({ active, children, ...p }: any) => <button type="button" {...p} aria-pressed={active} className={cx('inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-[11px] text-sm font-medium transition-colors', active ? 'border-primary-20 bg-primary-10 text-primary' : 'border-neutral-20 bg-white text-neutral-60 hover:bg-neutral-3')}>{children}</button>

/* ---------- Fields ---------- */
export const Label = ({ children, required, hint, htmlFor }: any) => <label htmlFor={htmlFor} className="mb-2 flex items-center gap-1 text-sm font-medium leading-[21px] text-neutral-80"><span>{children}{required && <span className="text-error"> *</span>}</span>{hint}</label>
export const Err = ({ children }: any) => children ? <p role="alert" className="mt-1 text-xs text-error">{children}</p> : null
const box = (e?: any, d?: boolean) => cx('flex h-12 w-full items-center gap-2.5 rounded-lg border bg-neutral-3 px-[15px] transition-colors focus-within:border-primary', e ? 'border-error' : 'border-neutral-20', d && 'opacity-60')
let uid = 0
const useUid = () => useRef('f' + ++uid).current
export function Input({ label, icon = undefined as any, error, required, right, hint, className, ...p }: any) {
  const id = useUid(), field = useRef<HTMLDivElement>(null), pick = p.type === 'date' || p.type === 'time', T: any = pick ? PickInput : 'input', more = pick ? { kind: p.type, box: field } : {}; if (!icon && p.type === 'date') icon = <ICal size={20} />; if (!icon && p.type === 'time') icon = <IClock size={20} />
  return <div className={className}>{label && <Label htmlFor={id} required={required} hint={hint}>{label}</Label>}
    <div ref={field} className={cx(box(error), 'relative')}>{icon && <span className="text-neutral-60">{icon}</span>}
      <T id={id} aria-invalid={!!error} {...p} {...more} className="h-full min-w-0 flex-1 bg-transparent text-sm text-neutral-80 outline-none placeholder:text-neutral-60 disabled:cursor-not-allowed" />{right}</div><Err>{error}</Err></div>
}
export function Password(p: any) {
  const [s, set] = useState(false)
  return <Input {...p} type={s ? 'text' : 'password'} autoComplete="off" right={<button type="button" aria-label={s ? 'Hide password' : 'Show password'} onClick={() => set(!s)} className="text-neutral-60">{s ? <Eye size={18} /> : <EyeSlash size={18} />}</button>} />
}
export function Textarea({ label, error, required, max, right, className, ...p }: any) {
  const id = useUid()
  return <div className={className}><div className="flex items-end justify-between">{label && <Label htmlFor={id} required={required}>{label}</Label>}{max && <span className="mb-2 text-xs text-neutral-60">Characters remaining : {max - (p.value?.length || 0)}</span>}</div>
    <div className={cx('relative rounded-lg border bg-neutral-3 focus-within:border-primary', error ? 'border-error' : 'border-neutral-20')}><textarea id={id} maxLength={max} rows={4} {...p} className="block w-full resize-y bg-transparent px-4 py-3 text-sm outline-none placeholder:text-neutral-60" />{right && <span className="absolute right-3 top-3">{right}</span>}</div><Err>{error}</Err></div>
}
export function Check({ checked, onChange, children, error }: any) {
  return <div><label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-60"><input type="checkbox" checked={!!checked} onChange={e => onChange(e.target.checked)} className="size-4 rounded accent-primary" />{children}</label><Err>{error}</Err></div>
}
export function Radio({ options, value, onChange, vertical, name, disabled }: any) {
  const id = useUid()
  return <div role="radiogroup" aria-label={name} className={cx('flex gap-x-4 gap-y-2', vertical ? 'flex-col' : 'flex-wrap')}>{options.map((o: string) => <label key={o} className={cx('flex cursor-pointer items-center gap-2 text-sm leading-4', disabled && 'cursor-not-allowed opacity-60')}>
    <input type="radio" name={id} disabled={disabled} checked={value === o} onChange={() => onChange(o)} className="peer sr-only" /><span className={cx('size-4 shrink-0 rounded-full border transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-primary-40', value === o ? 'border-[5px] border-primary bg-white' : 'border-neutral-20 bg-neutral-10')} />{o}</label>)}</div>
}
export function useOutside(cb: () => void) {
  const r = useRef<any>(null)
  useEffect(() => { const f = (e: any) => r.current && !r.current.contains(e.target) && cb(), k = (e: any) => e.key === 'Escape' && cb(); document.addEventListener('mousedown', f); document.addEventListener('keydown', k); return () => { document.removeEventListener('mousedown', f); document.removeEventListener('keydown', k) } })
  return r
}
export function Select({ label, options, value, onChange, placeholder = 'Select', error, required, icon, search, disabled, bare, render, className }: any) {
  const [o, set] = useState(false), [q, sq] = useState(''), ref = useOutside(() => set(false))
  const list = options.filter((x: string) => x.toLowerCase().includes(q.toLowerCase()))
  return <div className={className}>{label && <Label required={required}>{label}</Label>}<div ref={ref} className="relative">
    <button type="button" disabled={disabled} aria-haspopup="listbox" aria-expanded={o} aria-label={label || placeholder} onClick={() => { set(!o); sq('') }} className={cx(bare ? 'flex h-10 w-full items-center justify-between gap-1 rounded-full px-3 text-sm font-medium text-neutral-60' : box(error, disabled))}>
      {icon && <span className="text-neutral-60">{icon}</span>}<span className={cx('min-w-0 flex-1 truncate text-left text-sm', !value && 'text-neutral-60')}>{value ? (render ? render(value) : value) : placeholder}</span><ArrowDown2 data-chev size={16} className={cx('shrink-0 transition-transform', o && 'rotate-180')} /></button>
    {o && <div role="listbox" className="absolute left-0 right-0 z-40 mt-1 max-h-72 min-w-44 animate-fade overflow-auto rounded-xl border border-neutral-20 bg-white p-1 shadow-soft">
      {search && <div className="sticky top-0 mb-1 flex items-center gap-2 rounded-lg bg-neutral-3 px-3"><SearchNormal1 size={14} /><input autoFocus value={q} onChange={e => sq(e.target.value)} placeholder="Search..." className="h-9 w-full bg-transparent text-sm outline-none" /></div>}
      {bare && value && <button type="button" onClick={() => { onChange(''); set(false) }} className="w-full rounded-lg px-3 py-2 text-sm text-error hover:bg-error-5">Clear</button>}
      {list.map((x: string) => <button type="button" role="option" aria-selected={x === value} key={x} onClick={() => { onChange(x); set(false) }} className={cx('w-full rounded-lg px-3 py-2 text-sm hover:bg-neutral-3', x === value && 'bg-primary-10 text-primary')}>{render ? render(x) : x}</button>)}
      {!list.length && <p className="p-3 text-center text-sm text-neutral-60">No results found.</p>}</div>}
  </div><Err>{error}</Err></div>
}
export function Multi({ label, options, value, onChange, placeholder }: any) {
  const [o, set] = useState(false), [t, st] = useState(''), ref = useOutside(() => set(false))
  const add = (x: string) => { x = x.trim(); if (x && !value.includes(x)) onChange([...value, x]); st('') }
  return <div><Label>{label}</Label><div ref={ref} className="relative"><div className="flex min-h-12 flex-wrap items-center gap-2 rounded-lg border border-neutral-20 bg-neutral-3 px-3 py-2 focus-within:border-primary" onClick={() => set(true)}>
    {value.map((x: string) => <span key={x} className="flex h-8 items-center gap-1 rounded-lg bg-neutral-10 px-2 text-sm">{x}<button type="button" aria-label={'Remove ' + x} onClick={e => { e.stopPropagation(); onChange(value.filter((y: string) => y !== x)) }}><CloseCircle size={14} /></button></span>)}
    <input aria-label={label} value={t} onChange={e => st(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(t) } }} placeholder={value.length ? '' : placeholder} className="h-8 min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-60" /></div>
    {o && <div className="absolute z-40 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-neutral-20 bg-white p-1 shadow-soft">{options.filter((x: string) => !value.includes(x) && x.toLowerCase().includes(t.toLowerCase())).map((x: string) => <button type="button" key={x} onClick={() => add(x)} className="w-full rounded-lg px-3 py-2 text-sm hover:bg-neutral-3">{x}</button>)}{t && <button type="button" onClick={() => add(t)} className="w-full rounded-lg px-3 py-2 text-sm text-primary">Add “{t}”</button>}</div>}</div></div>
}
export const Flag = ({ code }: { code: string }) => { const F = (Flags as any)[code]; return F ? <F className="h-3 w-[18px] shrink-0 rounded-[2px]" /> : null }
export function Phone({ label, value, onChange, error, disabled, required }: any) {
  const [o, set] = useState(false), [q, sq] = useState(''), ref = useOutside(() => set(false))
  const c = COUNTRIES.find(x => x[1] === (value?.c || 'EG'))!
  return <div>{label && <Label required={required}>{label}</Label>}<div ref={ref} className={cx('relative flex h-12 rounded-lg border bg-neutral-3 focus-within:border-primary', error ? 'border-error' : 'border-neutral-20', disabled && 'text-neutral-60')}>
    <button type="button" aria-label="Phone number country" disabled={disabled} onClick={() => set(!o)} className="flex items-center gap-2 border-r border-neutral-20 px-3 text-sm"><Flag code={c[1]} />+{c[2]}<ArrowDown2 data-chev size={14} /></button>
    <input type="tel" aria-label={label || 'Phone number'} disabled={disabled} value={value?.n || ''} onChange={e => onChange({ c: c[1], n: e.target.value.replace(/[^\d ]/g, '') })} placeholder="123 4567 890" className="min-w-0 flex-1 rounded-r-lg bg-transparent px-4 text-sm outline-none placeholder:text-neutral-60" />
    {o && <div className="absolute left-0 top-full z-40 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-neutral-20 bg-white p-1 shadow-soft"><input autoFocus value={q} onChange={e => sq(e.target.value)} placeholder="Search countries" className="sticky top-0 h-9 w-full rounded-lg bg-neutral-3 px-3 text-sm outline-none" />
      {COUNTRIES.filter(x => (x[0] + x[2]).toLowerCase().includes(q.toLowerCase())).map(x => <button type="button" key={x[1]} onClick={() => { onChange({ c: x[1], n: value?.n || '' }); set(false) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-neutral-3"><Flag code={x[1]} />{x[0]}<span className="ml-auto text-neutral-60">+{x[2]}</span></button>)}</div>}</div><Err>{error}</Err></div>
}
export function Otp({ value, onChange, n = 6, error }: any) {
  const r = useRef<(HTMLInputElement | null)[]>([])
  const put = (i: number, t: string) => { const d = t.replace(/\D/g, ''); const a = value.padEnd(n, ' ').split(''); if (!d) { a[i] = ' ' } else d.split('').forEach((c: string, k: number) => { if (i + k < n) a[i + k] = c }); onChange(a.join('').trimEnd()); if (d) r.current[Math.min(n - 1, i + d.length)]?.focus() }
  return <div><div className="flex justify-center gap-2">{Array.from({ length: n }, (_, i) => <input key={i} ref={e => { r.current[i] = e }} aria-label={`Digit ${i + 1}`} inputMode="numeric" value={(value[i] || '').trim()} onChange={e => put(i, e.target.value.length > 1 && value[i]?.trim() ? e.target.value.replace(value[i], '') : e.target.value)} onPaste={e => { e.preventDefault(); put(0, e.clipboardData.getData('text')) }} onKeyDown={e => { if (e.key === 'Backspace' && !(value[i] || '').trim()) r.current[i - 1]?.focus() }} className={cx('size-12 rounded-lg border bg-neutral-3 text-center text-lg font-medium outline-none focus:border-primary', error ? 'border-error' : 'border-neutral-20')} />)}</div><div className="text-center"><Err>{error}</Err></div></div>
}
export function Resend() {
  const [t, s] = useState(29)
  useEffect(() => { if (!t) return; const i = setTimeout(() => s(t - 1), 1000); return () => clearTimeout(i) }, [t])
  return <p className="text-center text-sm text-neutral-80">Didn’t receive code ? <button type="button" disabled={!!t} onClick={() => s(29)} className="text-primary disabled:text-primary-40">Resend{t ? ` (${t})` : ''}</button></p>
}
export const Mag = ({ size = 18, className }: any) => <svg width={size} height={size} viewBox="-1.500 -1.500 16.500 16.500" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden className={className}><path d="M10.080 5.410a4.665 4.665 0 1 1-9.330 0 4.665 4.665 0 0 1 9.330 0ZM12.750 12.750l-4-4" /></svg>
export const Dl = ({ size = 20, className }: any) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}><path d="M3 15v2.500A2.500 2.500 0 0 0 5.500 20h13a2.500 2.500 0 0 0 2.500-2.500V15M12 4v11.500m-4-4 4 4 4-4" /></svg>
const CloudUp = () => <svg width="40" height="40" viewBox="0 0 40 40" fill="#333" aria-hidden><path d="M31.64 16.87C31.32 11.18 26.59 6.66 20.83 6.66C16.42 6.66 12.47 9.36 10.82 13.37C6.62 13.79 3.33 17.35 3.33 21.66C3.33 26.26 7.07 29.99 11.66 29.99H15.27C16.19 29.99 16.94 29.25 16.94 28.33C16.94 27.41 16.19 26.66 15.27 26.66H11.66C8.90 26.66 6.66 24.42 6.66 21.66C6.66 18.90 8.90 16.66 11.62 16.66C11.67 16.67 11.87 16.69 11.91 16.69C12.69 16.73 13.40 16.23 13.61 15.48C14.51 12.25 17.48 9.99 20.83 9.99C24.96 9.99 28.33 13.36 28.33 17.49C28.33 17.73 28.31 17.95 28.29 18.18C28.25 18.65 28.40 19.11 28.72 19.46C29.06 19.83 29.49 20.02 30.06 20.00C31.87 20.03 33.33 21.51 33.33 23.33C33.33 25.17 31.83 26.66 29.99 26.66H24.99C24.07 26.66 23.33 27.41 23.33 28.33C23.33 29.25 24.07 29.99 24.99 29.99H29.99C33.67 29.99 36.66 27.00 36.66 23.33C36.66 20.22 34.52 17.60 31.64 16.87Z" /><path d="M24.51 21.17C25.16 20.52 25.16 19.47 24.51 18.82L21.17 15.48C21.02 15.33 20.83 15.21 20.63 15.12C20.22 14.95 19.76 14.95 19.36 15.12C19.15 15.21 18.97 15.33 18.82 15.48L15.48 18.82C14.83 19.47 14.83 20.52 15.48 21.17C16.13 21.82 17.19 21.82 17.84 21.17L18.33 20.68V31.66C18.33 32.58 19.07 33.33 19.99 33.33C20.91 33.33 21.66 32.58 21.66 31.66V20.68L22.15 21.17C22.47 21.50 22.90 21.66 23.33 21.66C23.75 21.66 24.18 21.50 24.51 21.17Z" /></svg>
export function Upload({ file, onFile, accept = '.pdf,.png,.jpg,.jpeg', note = 'Only support .pdf, .png and .jpg files (MAX. 5MB)', error, tall }: any) {
  const [drag, sd] = useState(false), [er, se] = useState(''), id = useUid()
  const take = (f?: File) => { if (!f) return; if (f.size > 5e6) return se('File is larger than 5MB'); if (!accept.split(',').some((a: string) => f.name.toLowerCase().endsWith(a))) return se('This file type is not supported'); se(''); const r = new FileReader(); r.onload = () => onFile({ name: f.name, size: f.size, url: f.type.startsWith('image') ? r.result : undefined }); r.readAsDataURL(f) }
  if (file) return <div className="flex items-center gap-3 rounded-xl border border-neutral-20 p-3">{file.url ? <img src={file.url} alt="" className="size-12 rounded-lg object-cover" /> : <span className="flex size-12 items-center justify-center rounded-lg bg-primary-10 text-primary"><DocumentText size={24} variant="Bulk" /></span>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{file.name}</p><p className="text-xs text-neutral-60">{(file.size / 1e6).toFixed(1)} MB</p></div><IconBtn aria-label="Remove file" onClick={() => onFile(null)} className="!text-error"><Trash size={20} variant="Bulk" /></IconBtn></div>
  return <div><label htmlFor={id} onDragOver={e => { e.preventDefault(); sd(true) }} onDragLeave={() => sd(false)} onDrop={e => { e.preventDefault(); sd(false); take(e.dataTransfer.files[0]) }} className={cx('flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed bg-neutral-3 px-4 text-center focus-within:border-primary', tall ? 'h-44' : 'h-36', drag ? 'border-primary bg-primary-5' : 'border-neutral-20')}>
    <CloudUp />
    <p className="text-sm"><b className="font-semibold">Click to upload</b> or drag and drop</p><p className="text-xs text-neutral-60">{note}</p><input id={id} type="file" accept={accept} className="sr-only" onChange={(e: ChangeEvent<HTMLInputElement>) => take(e.target.files?.[0])} /></label><Err>{er || error}</Err></div>
}

/* ---------- Overlays ---------- */
function useOverlay(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null), c = useRef(close); c.current = close
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement; document.body.style.overflow = 'hidden'
    const t = setTimeout(() => { if (!ref.current?.contains(document.activeElement)) ref.current?.focus() }, 30)
    const k = (e: KeyboardEvent) => {
      const all = document.querySelectorAll('[data-overlay]'); if (all[all.length - 1] !== ref.current) return
      if (e.key === 'Escape') c.current()
      if (e.key === 'Tab' && ref.current) { const f = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),textarea,select')]; if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } }
    }
    document.addEventListener('keydown', k)
    return () => { clearTimeout(t); document.removeEventListener('keydown', k); if (document.querySelectorAll('[data-overlay]').length <= 1) document.body.style.overflow = ''; prev?.focus?.() }
  }, [open])
  return ref
}
/** Right drawer on web (600px, 24px inset), bottom sheet on mobile */
export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const d = useDesktop(), ref = useOverlay(open, onClose)
  if (!open) return null
  return createPortal(<div className="fixed inset-0 z-50"><div className="absolute inset-0 animate-fade bg-black/60" onClick={onClose} />
    <div ref={ref} data-overlay tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={cx('absolute flex flex-col overflow-hidden bg-white outline-none', d ? 'inset-y-6 right-6 w-[600px] animate-slideIn rounded-xl' : 'inset-x-0 bottom-0 max-h-[92dvh] animate-sheetIn rounded-t-[32px]')}>
      {d ? <div className="flex h-16 shrink-0 items-center justify-between bg-neutral-10 px-4"><h2 className="text-base font-semibold text-black">{title}</h2><button aria-label="Close" onClick={onClose} className="p-1"><CloseSquare size={20} /></button></div>
        : <div className="shrink-0 px-4 pb-3 pt-4"><span className="mx-auto mb-4 block h-1 w-12 rounded-full bg-neutral-40" /><div className="flex items-center"><span className="w-6" /><h2 className="flex-1 text-center text-xl text-black">{title}</h2><button aria-label="Close" onClick={onClose}><CloseCircle size={24} /></button></div></div>}
      <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      {footer && <div className="flex shrink-0 gap-4 bg-white p-4 pb-[max(16px,env(safe-area-inset-bottom))] shadow-up [&>*]:flex-1">{footer}</div>}</div></div>, document.body)
}
/** `locked`: a click outside or Esc does not close it; only its own buttons do. */
export function Dialog({ open, onClose, children, label, wide, locked }: any) {
  const ref = useOverlay(open, locked ? () => { } : onClose)
  if (!open) return null
  return createPortal(<div className="fixed inset-0 z-[60]"><div className="absolute inset-0 animate-fade bg-black/60" onClick={locked ? undefined : onClose} onMouseDown={locked ? e => e.preventDefault() : undefined} /><div ref={ref} data-overlay tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={cx('absolute left-1/2 top-1/2 max-h-[90dvh] w-[calc(100%-32px)] -translate-x-1/2 -translate-y-1/2 animate-pop overflow-y-auto rounded-2xl bg-white p-6 outline-none', wide ? 'max-w-[520px]' : 'max-w-[416px]')}>{children}</div></div>, document.body)
}
export function Confirm({ open, onClose, title, text, ok = 'Confirm', cancel = 'Cancel', danger, onOk, icon, children, disabled }: any) {
  return <Dialog open={open} onClose={onClose} label={title}><div className="flex flex-col items-center gap-2 text-center">{icon || <span className={cx('mb-2 flex size-20 items-center justify-center rounded-full', danger ? 'bg-error-10 text-error' : 'bg-primary-10 text-primary')}>{danger ? <Trash size={40} variant="Bulk" /> : <InfoCircle size={40} variant="Bulk" />}</span>}<h3 className="text-xl font-medium text-neutral-80">{title}</h3><p className="text-sm text-neutral-60">{text}</p></div>{children}<div className="mt-6 flex gap-3 [&>*]:flex-1">{cancel && <Btn v="ghost" onClick={onClose}>{cancel}</Btn>}<Btn v={danger ? 'dangerSolid' : 'primary'} disabled={disabled} onClick={onOk}>{ok}</Btn></div></Dialog>
}
export function Success({ open, onClose, title, text, ok = 'Got it' }: any) {
  return <Confirm open={open} onClose={onClose} onOk={onClose} title={title} text={text} ok={ok} cancel="" icon={<span className="mb-2 flex size-20 items-center justify-center rounded-full bg-success-10 text-success"><TickCircle size={48} variant="Bold" /></span>} />
}

/* ---------- Toast ---------- */
const TC = createContext<(t: string, e?: boolean) => void>(() => { })
export const useToast = () => useContext(TC)
/** Success dialog that survives the unmount of the card that opened it */
const DC = createContext<(p: { title: string; text: string; ok?: string }) => void>(() => { })
export const useDone = () => useContext(DC)
export const copy = (t: string) => { navigator.clipboard?.writeText(t).catch(() => { }) }
export function Toasts({ children }: any) {
  const [l, s] = useState<any[]>([]), [dn, sd] = useState<any>(null)
  const add = (t: string, e?: boolean) => { const id = Math.random(); s(x => [...x, { id, t, e }]); setTimeout(() => s(x => x.filter(y => y.id !== id)), 3000) }
  return <TC.Provider value={add}><DC.Provider value={sd}>{children}</DC.Provider><Success open={!!dn} onClose={() => sd(null)} {...dn} /><div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[80] flex flex-col items-center gap-2 lg:bottom-8">{l.map(x => <div key={x.id} className="flex h-11 animate-fade items-center gap-2 rounded-full bg-black px-4 text-sm font-medium text-white">{x.e ? <InfoCircle size={20} color="#FF8080" /> : <TickCircle size={20} color="#80DB9B" />}{x.t}</div>)}</div></TC.Provider>
}

/* ---------- Blocks ---------- */
export const SectionTitle = ({ icon, children }: any) => <div className="flex items-center gap-2 lg:gap-4"><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-3 text-neutral-60 lg:size-12">{icon}</span><h2 className="text-base font-semibold text-neutral-80 lg:text-xl">{children}</h2></div>
export const Empty = ({ img, icon, title, text, children }: any) => <div className="flex flex-col items-center justify-center gap-2 px-4 py-14 text-center">{img ? <img src={img} alt="" className="mb-2 h-[180px] w-[205px]" /> : <span className="relative mb-2 flex size-[180px] items-center justify-center rounded-full bg-neutral-3 text-neutral-40">{icon}<span className="absolute -left-1 top-1/2 size-2 rounded-full bg-neutral-10" /><span className="absolute right-1 top-6 size-3 rounded-full bg-neutral-10" /></span>}<p className="text-base font-medium text-neutral-60 lg:text-lg">{title}</p>{text && <p className="max-w-[448px] text-sm text-neutral-60">{text}</p>}{children && <div className="mt-2">{children}</div>}</div>
export const Hero = ({ title, text, img, w }: any) => <section className="grad relative hidden h-[140px] overflow-hidden rounded-2xl px-8 pt-8 lg:block"><i className="dots absolute bottom-0 right-[calc(31%+10px)] h-[58px] w-[132px] opacity-30" /><i className="absolute right-[70px] top-6 size-48 rounded-full border border-secondary/15" /><i className="absolute right-0 top-1 size-48 rounded-full border border-secondary/15" /><div className="relative"><h1 className="text-2xl font-semibold leading-9 text-black">{title}</h1><p className="mt-1 text-sm font-medium leading-[21px] text-neutral-60">{text}</p></div><img src={img} alt="" style={{ width: w }} className="absolute bottom-0 right-4" /></section>
export const MobileTop = ({ title, onBack, right }: any) => <div className="sticky top-0 z-20 flex h-[50px] items-center bg-white px-4 lg:hidden"><span className="w-10">{onBack && <button aria-label="Back" onClick={onBack} className="p-1"><ArrowLeft size={24} /></button>}</span><h1 className="flex-1 truncate text-center text-xl text-black">{title}</h1><span className="flex w-10 justify-end">{right}</span></div>
export const Crumb = ({ to, onClick, children }: any) => <nav aria-label="Breadcrumb" className="hidden items-center gap-3 text-sm font-medium lg:flex"><button onClick={onClick} className="text-primary">{to}</button><ArrowRight2 data-chev size={16} aria-hidden className="text-black" /><span className="text-neutral-60">{children}</span></nav>
export const DateBox = ({ d, m, className }: any) => <div className={cx('flex w-20 shrink-0 flex-col items-center justify-center self-stretch rounded-xl bg-neutral-10 px-3 py-2 lg:w-[89px]', className)}><span className="text-lg font-medium">{d}</span><span className="text-sm font-medium text-neutral-60">{m}</span></div>
export const Skel = ({ className }: any) => <div className={cx('animate-pulse rounded-xl bg-neutral-5', className)} />
export function Menu({ trigger, items, align = 'right' }: any) {
  const [o, s] = useState(false), ref = useOutside(() => s(false))
  return <div ref={ref} className="relative">{trigger(() => s(!o), o)}{o && <div role="menu" className={cx('absolute top-full z-30 mt-2 min-w-40 animate-fade overflow-hidden rounded-lg border border-neutral-20 bg-white shadow-soft', align === 'right' ? 'right-0' : 'left-0')}>{items.filter(Boolean).map((i: any) => <button role="menuitem" key={i.t} onClick={() => { s(false); i.on() }} className={cx('flex w-full items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm hover:bg-neutral-3', i.red && 'text-error')}>{i.icon}{i.t}</button>)}</div>}</div>
}
