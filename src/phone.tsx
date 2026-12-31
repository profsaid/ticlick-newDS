/* Narrow browser window on a computer: the portal opens inside a phone, at phone size, so it looks and behaves like the mobile app.
   The phone is an iframe of the same page: fixed bars, sheets and media queries all see a real phone width. Real phones and tablets get the page itself. */
import { useEffect, useRef, useState } from 'react'
import dayjs from 'dayjs'

const W = 402, H = 874, inPhone = window.self !== window.top
const fits = () => !inPhone && matchMedia('(min-width:480px) and (max-width:1023.98px) and (hover:hover) and (pointer:fine)').matches
export const usePhone = () => {
  const [p, s] = useState(fits)
  useEffect(() => { const f = () => s(fits()); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return p
}
/* Inside the phone: tell the page outside where we are, so widening the window goes on from the same screen. */
export const follow = () => {
  if (!inPhone) return
  document.documentElement.classList.add('in-phone')
  const tell = () => { try { window.top!.postMessage({ portal: location.pathname + location.search + location.hash }, location.origin) } catch { } }
  for (const k of ['pushState', 'replaceState'] as const) { const f = history[k]; history[k] = function (this: History, ...a: any) { f.apply(this, a); tell() } as any }
  addEventListener('popstate', tell); tell()
}
export function Phone() {
  const [src] = useState(location.pathname + location.search + location.hash), [now, sn] = useState(dayjs()), [h, sh] = useState(innerHeight), ref = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const t = setInterval(() => sn(dayjs()), 10000), r = () => sh(innerHeight)
    const m = (e: MessageEvent) => { if (e.origin === location.origin && e.source === ref.current?.contentWindow && typeof e.data?.portal === 'string' && e.data.portal.startsWith('/')) history.replaceState(null, '', e.data.portal) }
    addEventListener('resize', r); addEventListener('message', m)
    return () => { clearInterval(t); removeEventListener('resize', r); removeEventListener('message', m) }
  }, [])
  /* Bezel 10 on each side; the phone gets shorter in a short window, never narrower. */
  const tall = Math.min(H, h - 44)
  return <div className="flex min-h-dvh items-center justify-center bg-neutral-10"><div className="rounded-[56px] bg-neutral-90 p-2.5 shadow-[0_24px_64px_rgba(0,0,0,.28)]"><div className="relative flex flex-col overflow-hidden rounded-[46px] bg-white" style={{ width: W, height: tall }}>
    <div aria-hidden className="relative flex h-[50px] shrink-0 items-center justify-between px-8 pt-2 text-base font-semibold text-black"><span className="tabular-nums">{now.format('H:mm')}</span><i className="absolute left-1/2 top-[11px] h-[34px] w-[118px] -translate-x-1/2 rounded-full bg-black" /><svg width="68" height="14" viewBox="0 0 68 14" fill="currentColor"><rect x="0" y="9" width="3" height="4" rx="1" /><rect x="5" y="6.500" width="3" height="6.500" rx="1" /><rect x="10" y="3.500" width="3" height="9.500" rx="1" /><rect x="15" y="0.500" width="3" height="12.500" rx="1" /><path d="M31.500 3c2.300 0 4.400.900 6 2.400l1-1.100A10.200 10.200 0 0 0 31.500 1.400c-2.700 0-5.200 1.100-7 2.900l1 1.100A8.700 8.700 0 0 1 31.500 3Zm0 3.700c1.300 0 2.500.500 3.400 1.300l1-1.100a6.600 6.600 0 0 0-8.800 0l1 1.100c.900-.800 2.100-1.300 3.400-1.300Zm0 3.500c-.700 0-1.300.300-1.700.700l1.700 1.900 1.700-1.900c-.400-.400-1-.700-1.700-.700Z" /><rect x="43.500" y="1" width="21" height="11.500" rx="3.500" fill="none" stroke="currentColor" opacity=".4" /><rect x="45" y="2.500" width="18" height="8.500" rx="2" /><path d="M66 5v3.500c.700-.300 1.200-1 1.200-1.750S66.700 5.300 66 5Z" opacity=".5" /></svg></div>
    <iframe ref={ref} src={src} title="Student Portal, mobile" className="w-full flex-1 border-0" />
    <span aria-hidden className="flex h-5 shrink-0 items-center justify-center bg-white"><i className="h-[5px] w-[134px] rounded-full bg-black" /></span></div></div></div>
}
