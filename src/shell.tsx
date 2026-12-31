import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom'
import { Category, Teacher, Lamp, ReceiptDisscount, DocumentText, Setting2, SidebarLeft, TaskSquare, Notification, ArrowDown2, Home2, HamburgerMenu, Logout, CloseSquare, TickCircle, Calendar, Receipt } from 'iconsax-reactjs'
import dayjs from 'dayjs'
import { IDoc } from './icons'
import { useDB, prog, upcoming } from './store'
import { cx, IconBtn, Pill, useOutside, useDesktop, MobileTop, Menu, Confirm, Empty } from './ui'

export const ORG = 'levntura-eg'
export const L = (p: string) => `/${ORG}/${p}`
export const NAV = [['home', 'Home', Category], ['programs', 'Programs', Teacher], ['appointments', 'Appointments', Lamp], ['invoices', 'Payments', ReceiptDisscount], ['cv-builder', 'CV Builder', (q: any) => <IDoc {...q} tone={false} />], ['settings', 'Settings', Setting2]] as any[]
const BOT = [['home', 'Home', Home2], ['programs', 'Programs', Teacher], ['appointments', 'Appointments', Lamp], ['invoices', 'Payments', ReceiptDisscount], ['more', 'More', HamburgerMenu]] as any[]
export const useGo = () => { const n = useNavigate(); return (p: string, o?: any) => n(L(p), o) }
export const useLogout = () => { const { set } = useDB(), go = useGo(); return () => { set(d => { d.authed = false }); go('login') } }

export function Shell() {
  const { db } = useDB(), loc = useLocation(), go = useGo(), [mini, sm] = useState(false), [out, so] = useState(false), logout = useLogout()
  const key = loc.pathname.split('/')[2]
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  if (!db.authed) return <Navigate to={L('login')} replace />
  const sky = ['home', 'programs'].includes(key)
  const need = db.appts.filter(a => a.status === 'PENDING_CONFIRMATION' && upcoming(a)).length
  return <div className="min-h-dvh lg:flex">
    <aside className={cx('sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-neutral-10 bg-white transition-[width] duration-300 lg:flex', mini ? 'w-20' : 'w-[264px]')}>
      <button onClick={() => go('home')} aria-label="Levntura home" className={cx('flex h-20 shrink-0 items-center overflow-hidden border-b border-neutral-20', mini ? 'pl-[17px]' : 'pl-4')}><img src="/img/logo.webp" alt="levntura" className="h-12 w-[193px] max-w-none object-cover object-left" style={mini ? { width: 44 } : undefined} /></button>
      <nav aria-label="Primary" className="flex-1 overflow-y-auto p-4">{NAV.map(([k, t, I]) => { const on = key === k || (k === 'programs' && key === 'my-programs'); return <button key={k} title={mini ? t : undefined} aria-current={on ? 'page' : undefined} onClick={() => go(k)} className={cx('flex h-12 w-full items-center gap-2 rounded-xl border px-[11px] text-sm font-medium transition-colors', on ? 'border-primary bg-primary-10 text-primary' : 'border-transparent text-neutral-60 hover:bg-neutral-3', mini && 'justify-center')}><I size={20} />{!mini && <><span className="flex-1">{t}</span>{k === 'appointments' && need > 0 && <span className="flex size-5 items-center justify-center rounded-md bg-error text-xs text-white">{need}</span>}</>}</button> })}</nav>
      <a href="https://ticlickcrm.com/" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 pb-4 text-xs text-neutral-60">{!mini && 'Powered By'}<img src="/img/ticlick.webp" alt="Ticlick" className="h-[17px]" /></a>
    </aside>
    <div className={cx('relative min-w-0 flex-1', key === 'home' && loc.search.includes('tab=placement') ? 'pb-40 lg:pb-0' : 'pb-24 lg:pb-0')}>
      <img src="/img/sky.webp" alt="" className={cx('pointer-events-none absolute inset-x-0 top-0 -z-10 h-[274px] w-full object-cover object-top lg:block lg:h-[352px]', (!sky || loc.search.includes('placementId')) && 'hidden', key === 'programs' && loc.pathname.split('/')[3] && 'max-lg:hidden', key === 'invoices' && loc.pathname.split('/')[3] && 'lg:hidden')} />
      <header className="sticky top-0 z-30 hidden h-20 items-center gap-3 border-b border-neutral-20 bg-white px-6 lg:flex">
        <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"><img src="/img/sky.webp" alt="" className={cx('h-[352px] w-full max-w-none object-cover object-top', key === 'invoices' && loc.pathname.split('/')[3] && 'hidden')} /></span>
        <button aria-label="Toggle Sidebar" onClick={() => sm(!mini)} className="mr-1 text-neutral-60"><SidebarLeft size={24} className={cx('transition-transform', mini && 'rotate-180')} /></button>
        <div className="flex-1"><p className="text-base font-semibold text-black">Hey {db.user.first} 👋</p><p className="text-sm font-medium text-neutral-60">Let’s keep moving forward.</p></div>
        <IconBtn size={48} aria-label="My tasks" className="!rounded-2xl !bg-white/40" onClick={() => go('home#tasks')}><TaskSquare size={24} /></IconBtn>
        <Bell />
        <Menu trigger={(t: any) => <button onClick={t} aria-label="Account menu" className="flex h-14 items-center gap-2 rounded-2xl border border-neutral-20 bg-white/40 px-3"><Avatar size={40} /><span><span className="block text-sm font-medium leading-5">{db.user.first} {db.user.last}</span><span className="block max-w-[130px] truncate text-xs font-medium text-secondary">{db.flags.noProgram ? db.user.email : prog(db.subs.find(s => s.id === db.current)!.program).name}</span></span><ArrowDown2 data-chev size={16} className="text-black" /></button>} items={[{ t: 'Settings', icon: <Setting2 size={18} />, on: () => go('settings') }, { t: 'Logout', red: true, icon: <Logout size={18} />, on: () => so(true) }]} />
      </header>
      <main><Outlet /></main>
    </div>
    <nav aria-label="Primary mobile" className="pb-safe fixed inset-x-0 bottom-0 z-30 bg-white shadow-up lg:hidden"><div className="flex h-16 gap-1 px-4 py-3">{BOT.map(([k, t, I]) => { const on = key === k || (k === 'more' && ['cv-builder', 'settings'].includes(key)); return <button key={k} aria-current={on ? 'page' : undefined} onClick={() => go(k)} className={cx('flex min-w-0 flex-1 flex-col items-center gap-1 text-[10px]', on ? 'text-primary' : 'text-neutral-60')}><I size={24} variant={on ? 'Bold' : 'Linear'} /><span className="w-full truncate text-center leading-3">{t}</span></button> })}</div></nav>
    <Confirm open={out} onClose={() => so(false)} title="Logout" text="Are you sure you want to log out?" ok="Logout" danger icon={<span className="mb-2 flex size-20 items-center justify-center rounded-full bg-error-10 text-error"><Logout size={40} variant="Bulk" /></span>} onOk={logout} />
  </div>
}
export function Avatar({ size = 48, r = 999 }: any) {
  const { db } = useDB()
  return db.user.photo ? <img src={db.user.photo} alt="" style={{ width: size, height: size, borderRadius: r }} className="border border-neutral-20 object-cover" /> : <span style={{ width: size, height: size, borderRadius: r }} className="flex items-center justify-center bg-secondary-20 font-semibold">{db.user.first[0]}</span>
}
const NI: any = { hi: <span className="text-lg">👋</span>, program: <Teacher size={24} variant="Bulk" />, doc: <DocumentText size={24} variant="Bulk" />, pay: <Receipt size={24} variant="Bulk" />, cal: <Calendar size={24} variant="Bulk" /> }
export function NotifList() {
  const { db, set } = useDB(), go = useGo(), [un, su] = useState(false)
  const l = db.notifs.filter(n => !un || n.unread), day = (n: any) => dayjs(n.at).isSame(dayjs(), 'day') ? 'Today' : dayjs(n.at).isSame(dayjs().subtract(1, 'day'), 'day') ? 'Yesterday' : dayjs(n.at).format('D MMM YYYY')
  const groups = [...new Set(l.map(day))]
  return <><div className="flex items-center gap-2 px-4 pb-2"><Pill active={!un} onClick={() => su(false)}>All</Pill><Pill active={un} onClick={() => su(true)}>Unread</Pill><button disabled={!db.notifs.some(n => n.unread)} onClick={() => set(d => { d.notifs.forEach(n => { n.unread = false }) })} className="ml-auto flex items-center gap-1 text-sm text-primary disabled:text-neutral-40"><TickCircle size={16} />Mark all as read</button></div>
    <div className="overflow-y-auto px-4 pb-4">{groups.map(g => <div key={g}><p className="py-2 text-sm">{g}</p>{l.filter(n => day(n) === g).map(n => <button key={n.id} onClick={() => { set(d => { d.notifs.find(x => x.id === n.id)!.unread = false }); go(n.to) }} className="flex w-full items-start gap-2 py-3 text-left"><span className={cx('flex size-10 shrink-0 items-center justify-center rounded-full', n.unread ? 'bg-primary-10 text-primary' : 'bg-neutral-3 text-neutral-60')}>{NI[n.k]}</span><span className="min-w-0 flex-1 text-sm leading-[18px]"><span className={cx('block font-medium', n.unread && 'text-black')}>{n.t}</span><span className={cx('mt-0.5 block', !n.unread && 'text-neutral-60')}>{n.d}</span><span className={cx('mt-0.5 block', n.unread ? 'text-primary' : 'text-neutral-60')}>{dayjs(n.at).format('h:mm A')}</span></span>{n.unread && <i aria-label="Unread" className="mt-5 size-2 rounded-full bg-primary" />}</button>)}</div>)}
      {!l.length && <Empty icon={<Notification size={72} variant="Bulk" />} title={un ? 'No Unread Notifications' : 'No Notifications Yet'} />}</div></>
}
export function Bell() {
  const { db } = useDB(), d = useDesktop(), go = useGo(), [o, s] = useState(false), ref = useOutside(() => s(false)), n = db.notifs.filter(x => x.unread).length, loc = useLocation()
  useEffect(() => s(false), [loc])
  return <div ref={ref} className="relative"><IconBtn size={48} aria-label={`Notifications${n ? `, ${n} unread` : ''}`} aria-expanded={o} className="relative !rounded-2xl !bg-white/40" onClick={() => d ? s(!o) : go('notifications')}><Notification size={24} variant={o ? 'Bold' : 'Linear'} className={o ? 'text-primary' : ''} />{n > 0 && <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-md bg-error text-xs text-white">{n}</span>}</IconBtn>
    {o && <div role="dialog" aria-label="Notifications" className="absolute right-0 top-14 z-40 flex max-h-[min(809px,85vh)] w-[416px] animate-fade flex-col rounded-2xl border border-neutral-20 bg-white shadow-soft"><div className="flex items-center justify-between p-4"><h2 className="text-lg font-medium text-black">Notifications</h2><button aria-label="Close notifications" onClick={() => s(false)}><CloseSquare size={20} /></button></div><NotifList /></div>}</div>
}
export function NotifPage() { const go = useGo(); return <><MobileTop title="Notifications" onBack={() => go('home')} /><div className="pt-2 lg:p-6"><NotifList /></div></> }
export function More() {
  const go = useGo()
  return <><MobileTop title="More" /><div className="space-y-4 p-4 lg:p-6"><h1 className="hidden text-2xl font-semibold text-black lg:block">More</h1>{[['cv-builder', 'CV Builder', (q: any) => <IDoc {...q} tone={false} />], ['settings', 'Settings', Setting2]].map(([k, t, I]: any) => <button key={k} onClick={() => go(k)} className="flex h-12 w-full items-center gap-2 rounded-xl border border-neutral-20 bg-white px-3 text-sm font-medium"><I size={20} />{t}<ArrowDown2 size={18} className="ml-auto -rotate-90" /></button>)}</div></>
}
