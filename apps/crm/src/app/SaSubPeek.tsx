/**
 * The side profile of one university application opened from another side profile's university tag (prototype `saSubOpen`): the Tracker's panel on any page,
 * "1 of 1". Lives in `app/`: it joins the shared profile tags with the Study Abroad tracker.
 */
import { lazy, Suspense, useEffect, useState } from 'react';

const Panel = lazy(() => import('./SaSubPanel'));

export function SaSubPeek() {
  const [open, setOpen] = useState<{ program: string; id: string; n: number } | null>(null);
  useEffect(() => {
    const on = (e: Event) => { const d = (e as CustomEvent<{ program: string; id: string }>).detail; setOpen((o) => ({ ...d, n: (o?.n ?? 0) + 1 })); };
    const away = () => setOpen(null);
    window.addEventListener('sa-sub-open', on);
    window.addEventListener('hashchange', away);
    return () => { window.removeEventListener('sa-sub-open', on); window.removeEventListener('hashchange', away); };
  }, []);
  return open ? <Suspense fallback={null}><Panel key={open.n} program={open.program} id={open.id} onClose={() => setOpen(null)} /></Suspense> : null;
}
