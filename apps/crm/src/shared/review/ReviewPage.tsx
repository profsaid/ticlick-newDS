/**
 * The full-screen Review application page (prototype `saReview`; Cultural Exchange uses the same page since 29 Dec, note 48): the sections with n/m and
 * their state on the left, the questions of the open section on the right (editable), comments per section, Save Changes and the module's footer buttons.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';

export interface ReviewSection { k: string; title: string; qs: { key: string; q: string; val: string }[] }
export interface ReviewComment { id: string; key: string; text: string; notify: boolean; by: string; at: string; resolved: boolean }
export const reviewAnswered = (s: ReviewSection) => s.qs.filter((q) => q.val !== '' && q.val !== '—').length;
/** The frozen "today" of the sample data, `YYYY-MM-DD`. */
export const reviewToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const reviewDate = (v: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v); return m ? `${+m[3]} ${MS[+m[2] - 1]} ${m[1]}` : v || '—'; };

/** The comments drawer of one section (`cmDrawer`). */
function Comments({ all: C, setAll, section, titleOf, add, onAdd, onClose }: { all: ReviewComment[]; setAll: (next: ReviewComment[]) => void; section: { k: string; title: string }; titleOf: (key: string) => string; add: boolean; onAdd: (c: ReviewComment) => void; onClose: () => void }) {
  const [writing, setWriting] = useState(add);
  const [filter, setFilter] = useState<'Unresolved' | 'Resolved'>('Unresolved');
  const [text, setText] = useState(''), [notify, setNotify] = useState(true), [error, setError] = useState('');
  const count = (f: string) => C.filter((c) => (f === 'Unresolved' ? !c.resolved : c.resolved)).length;
  const list = C.filter((c) => (filter === 'Unresolved' ? !c.resolved : c.resolved));
  const confirm = () => {
    if (!text.trim()) { setError('Write a comment first'); return; }
    onAdd({ id: `c${Date.now()}`, key: section.k, text: text.trim(), notify, by: 'Saeed Gamal', at: reviewToday(), resolved: false });
    setWriting(false); setText(''); setError(''); setFilter('Unresolved');
  };
  return (
    <DrawerDialog title="Comments" onClose={onClose} actions={writing ? [{ label: 'Confirm', variant: 'primary', className: 'flex-1 justify-center', onClick: confirm }] : [{ label: 'Add comment', variant: 'primary', className: 'flex-1 justify-center', onClick: () => setWriting(true) }]}>
      {C.length ? (
        <>
          <div className="flex flex-wrap gap-2 mb-4" aria-label="Show">
            {(['Unresolved', 'Resolved'] as const).map((x) => <button key={x} type="button" aria-pressed={filter === x} className={clsx('fu-chip whitespace-nowrap', filter === x && 'on')} onClick={() => setFilter(x)}>{x} <span className="fu-n">{count(x)}</span></button>)}
          </div>
          <div className="flex flex-col gap-3">
            {list.length ? list.map((c) => (
              <div key={c.id} className="rounded-xl border border-primary-200 p-3">
                <div className="flex items-start gap-2">
                  <span className="w-8 h-8 rounded-full bg-secondary-100 text-secondary-1100 text-xs font-semibold grid place-items-center shrink-0">SG</span>
                  <div className="flex-1 min-w-0"><div className="text-sm font-medium text-grey-1000 flex items-center gap-1">{c.by}{c.notify ? <Icon name="v:bell" size={14} color="#584777" /> : null}</div><div className="text-xs text-grey-600">{reviewDate(c.at)} · {titleOf(c.key)}</div></div>
                  <Tooltip content="Delete"><button type="button" className="iconbtn !w-8 !h-8" aria-label="Delete comment" onClick={() => setAll(C.filter((x) => x.id !== c.id))}><Icon name="v:trash" size={16} color="#584777" /></button></Tooltip>
                </div>
                <p className="text-sm text-grey-800 mt-2">{c.text}</p>
                <div className="flex justify-end mt-2">
                  <button type="button" className={clsx('h-9 px-3 rounded-lg text-sm font-medium inline-flex items-center gap-2', c.resolved ? 'bg-green-100 text-green-700' : 'bg-green-600 text-white')} aria-pressed={c.resolved} onClick={() => setAll(C.map((x) => (x.id === c.id ? { ...x, resolved: !x.resolved } : x)))}>
                    {c.resolved ? <Icon name="vx:tick-square" size={18} color="#0E9F6E" /> : <span className="w-4 h-4 rounded border-2 border-white" />}Resolved
                  </button>
                </div>
              </div>
            )) : <div className="py-12 text-center text-sm text-grey-600">{filter === 'Unresolved' ? 'No unresolved comments.' : 'No comments yet.'}</div>}
          </div>
        </>
      ) : <div className="py-12 text-center text-sm text-grey-600">No comments yet.</div>}
      {writing ? (
        <div className="mt-4 pt-4 border-t border-primary-200 flex flex-col gap-2">
          <label className="text-sm font-medium text-grey-900" htmlFor="rvd-t">Comment on {section.title} <span className="text-red-600" aria-hidden="true">*</span></label>
          <textarea id="rvd-t" autoFocus className={clsx('w-full rounded-xl border px-3 py-2 text-sm font-normal focus:border-primary-1000 focus:ring-0 focus:outline-none', error ? 'border-red-600' : 'border-primary-200')} rows={3} placeholder="Write your comment" aria-invalid={error ? true : undefined} value={text} onChange={(e) => setText(e.target.value)} />
          {error ? <span className="text-xs text-red-600" role="alert">{error}</span> : null}
          <label className="flex items-center gap-2 text-sm text-grey-800 cursor-pointer"><input type="checkbox" className="ck" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Notify the student with this comment</label>
        </div>
      ) : null}
    </DrawerDialog>
  );
}

export function ReviewPage({ name, sub, pill, data, comments, setComments, onAddComment, onSave, footer, showComments, onClose }: {
  name: string; sub: string; pill: ReactNode;
  /** The sections with the answers not saved yet. */ data: (draft: Record<string, string>) => ReviewSection[];
  comments: ReviewComment[]; setComments: (next: ReviewComment[]) => void; onAddComment: (c: ReviewComment) => void;
  onSave: (draft: Record<string, string>) => void; footer: (api: { askComment: () => void }) => ReactNode; showComments?: boolean; onClose: () => void;
}) {
  const [sec, setSec] = useState(0);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [drawer, setDrawer] = useState<null | 'add' | 'list'>(showComments ? 'list' : null);
  useEffect(() => {
    document.body.classList.add('rv-open');
    const o = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.body.classList.remove('rv-open'); document.body.style.overflow = o; };
  }, []);
  useEffect(() => {
    /* Escape closes the whole page, with the comments drawer on it; another popup on top keeps the page */
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && ![...document.querySelectorAll('.overlay')].some((o) => !o.querySelector('[aria-label="Comments"]'))) onClose(); };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onClose]);
  const D = data(draft), S0 = D[sec];
  const all = D.flatMap((s) => s.qs).length, pct = all ? Math.round((D.reduce((n, s) => n + reviewAnswered(s), 0) * 100) / all) : 0;
  const openOf = (k: string) => comments.filter((c) => c.key === k && !c.resolved).length;
  const answered = reviewAnswered;
  const open = openOf(S0.k), total = comments.filter((c) => c.key === S0.k).length;
  const titleOf = (key: string) => D.find((s) => s.k === key.split(':')[0])?.title ?? '';
  const save = () => { onSave(draft); setDraft({}); };

  return createPortal(
    <>
      <div className="fixed inset-0 z-[90] flex bg-white" role="dialog" aria-modal="true" aria-label={`Review application · ${name}`}>
        <aside className="w-[300px] xl:w-[360px] 2xl:w-[425px] shrink-0 flex flex-col p-6 xl:p-8 2xl:p-10 overflow-y-auto" style={{ background: 'linear-gradient(160deg,#EEE9F7 0%,#FBF5F2 60%,#FDF1E7 100%)' }}>
          <h1 className="text-xl xl:text-2xl font-semibold text-grey-1000 leading-tight">{name}’s application</h1>
          <p className="text-sm text-grey-700 mt-2">{sub}</p>
          <div className="mt-3">{pill}</div>
          <nav className="mt-6 xl:mt-10 flex flex-col gap-2" aria-label="Sections">
            {D.map((s, i) => {
              const ok = answered(s), n = s.qs.length, iss = openOf(s.k), on = i === sec;
              const done = ok === n && !iss, bad = iss > 0 || (ok < n && ok > 0);
              return (
                <button key={s.k} type="button" aria-current={on} className={clsx('w-full flex items-center gap-3 rounded-2xl px-3 xl:px-4 py-3 xl:py-4 text-left', on ? 'bg-white shadow-sm' : 'hover:bg-white/50')} onClick={() => setSec(i)}>
                  {on ? <span className="w-9 h-9 rounded-full bg-secondary-200 shrink-0" />
                    : done ? <span className="w-9 h-9 rounded-full bg-green-100 grid place-items-center shrink-0"><Icon name="vx:tick-circle" size={18} color="#0E9F6E" /></span>
                    : bad ? <span className="w-9 h-9 rounded-full bg-red-100 grid place-items-center shrink-0"><Icon name="v:info" size={18} color="#E02424" /></span>
                    : <span className="w-9 h-9 rounded-full bg-white/70 shrink-0" />}
                  <span className="flex-1 min-w-0">
                    <span className={clsx('block text-sm xl:text-base', on ? 'font-semibold text-grey-1000' : 'text-grey-800')}>{s.title} ({ok}/{n})</span>
                    {!on && bad && ok < n ? <span className="block text-xs text-grey-600">Please complete this section</span> : !on && iss ? <span className="block text-xs text-red-600">{iss} open comment{iss > 1 ? 's' : ''}</span> : null}
                  </span>
                  {iss ? <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center justify-center shrink-0 tabular-nums" aria-label={`${iss} open comment${iss > 1 ? 's' : ''}`}>{iss}</span> : null}
                  {on ? <Icon name="v:chevR" size={20} color="#5B31AA" /> : null}
                </button>
              );
            })}
          </nav>
          <button type="button" className="mt-auto iconbtn !w-11 !h-11 self-start" aria-label="Close the application" title="Close" onClick={onClose}><Icon name="vx:logout" size={24} color="#5B31AA" /></button>
        </aside>
        <main className="flex-1 min-w-0 flex flex-col">
          <div className="flex-1 overflow-y-auto px-6 xl:px-10 pt-8 xl:pt-10 pb-6">
            <div className="flex items-center gap-6"><div className="flex-1 h-1.5 rounded-full bg-secondary-100 overflow-hidden"><div className="h-full bg-secondary-1000 rounded-full" style={{ width: `${pct}%` }} /></div><span className="text-sm font-semibold text-grey-1000 tabular-nums">{pct}%</span></div>
            <div className="flex items-center gap-3 mt-8 xl:mt-10">
              <h2 className="text-xl font-semibold text-grey-1000 min-w-0 truncate">{S0.title}</h2><span className="flex-1" />
              <button type="button" className="btn btn-w h-10 px-3 !text-sm" aria-haspopup="dialog" onClick={() => setDrawer(total ? 'list' : 'add')}>
                {total ? <><Icon name="vx:message-text" size={18} color="#5B31AA" />Comments<span className={clsx('ml-1 min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-semibold inline-flex items-center justify-center tabular-nums', open ? 'bg-red-100 text-red-700' : 'bg-primary-100 text-primary-1000')}>{total}</span></>
                  : <><Icon name="vx:message-question" size={18} color="#5B31AA" />Add comment</>}
              </button>
            </div>
            <div className="mb-6" />
            <div className="flex flex-col gap-5">
              {S0.qs.map((q) => (
                <div key={q.key} className="flex flex-col gap-2">
                  <label className="text-sm text-grey-900" htmlFor={`rvq-${q.key}`}>{q.q}</label>
                  <input id={`rvq-${q.key}`} className="inp !h-12 !bg-grey-50" value={q.val} placeholder="Not answered" onChange={(e) => setDraft({ ...draft, [q.key]: e.target.value })} />
                </div>
              ))}
            </div>
          </div>
          <footer className="shrink-0 border-t border-primary-200 px-4 xl:px-6 py-4 flex items-center gap-2 xl:gap-3">
            <button type="button" className="iconbtn !w-12 !h-12 !rounded-xl" disabled={sec === 0} aria-label="Previous section" onClick={() => setSec(Math.max(0, sec - 1))}><Icon name="v:chevL" size={18} /></button>
            <button type="button" className="iconbtn !w-12 !h-12 !rounded-xl" disabled={sec === D.length - 1} aria-label="Next section" onClick={() => setSec(sec + 1)}><Icon name="v:chevR" size={18} /></button>
            <button type="button" className="btn h-12 px-4 !bg-secondary-100 !text-secondary-1100 !border-secondary-100" onClick={save}>Save Changes</button>
            <span className="flex-1" />
            {footer({ askComment: () => setDrawer('add') })}
          </footer>
        </main>
      </div>
      {drawer ? <Comments key={drawer} all={comments} setAll={setComments} section={S0} titleOf={titleOf} add={drawer === 'add'} onAdd={onAddComment} onClose={() => setDrawer(null)} /> : null}
    </>, document.body);
}
