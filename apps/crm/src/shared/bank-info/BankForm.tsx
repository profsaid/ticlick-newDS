import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { DrawerDialog } from '@/components/organisms/DrawerDialog';
import { Modal } from '@/components/molecules/Modal';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import type { DropdownItem } from '@/components/molecules/DropdownMenu';
import {
  BankCountryNote, BankError, BankField, BankFlag, BankFold, BankHelp, BankInput, BankLabelRow, BankLogoField, BankNote, BankPortalRow, BankSelect, BankWarning,
} from '@/components/organisms/BankInfo';
import { toast } from '@crm/shared/toast/toast';
import {
  ADR, BK_RULES, COUNTRY, CUR, FIN, ORG_CC, WAL, autoLabel, cName, check, curName, def, ident, ruleKey, type BankKey, type BankRec,
} from './rules';
import { byId, dupOf, diff, live, list, log, nm, relabel, setOpen, setTab, touch, type Owner } from './store';

/** What the add / edit drawer keeps while it is open (prototype `F`). */
interface FState {
  /** Values being edited / values when the form opened. */
  f: BankRec; o: BankRec;
  id: string | null;
  err: Partial<Record<BankKey, string>>;
  /** "Some fields changed for this country." */
  note: boolean;
  /** The label follows the bank and currency until the person types one. */
  auto: boolean;
  /** Folds that are open. */
  open: { more?: boolean; adr?: boolean; label?: boolean };
  busy: boolean;
  ask: boolean;
  /** What each field shows under it, as of the last time that area was redrawn (`under(k)`): the error and the duplicate's name. */
  u: Partial<Record<BankKey, { err: string; dup: string }>>;
  /** Bumped by `draw()`: the whole body starts again from the values. */
  dk: number;
  /** Selector to focus after the next draw. */
  focus?: string;
}

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
const R = (x: BankRec) => x as unknown as Record<string, unknown>;
const ALL_KEYS: BankKey[] = [...FIN, ...ADR, ...WAL, 'label'];

export interface BankFormProps {
  owner: Owner;
  /** The record to edit; none = a new one. */
  rec?: BankRec;
  /** A new e-wallet (an existing record says for itself). */
  wallet?: boolean;
  /** The drawer has gone: the form is over. */
  onDone: () => void;
}

/** Add / edit drawer for a bank account or an e-wallet: required fields first, optional ones folded; checks, duplicate warning, unsaved-changes question. */
export function BankForm({ owner, rec, wallet, onDone }: BankFormProps) {
  const W = !!(rec ? rec.w : wallet);
  const F = useRef<FState>(null as unknown as FState);
  if (!F.current) {
    const first = !live(owner, W).length;
    const f: BankRec = rec ? { ...rec } : W ? { id: '', w: 1, wname: '', rec: '', num: '', logo: '', logoN: '', portal: owner === 'org' && first } : { id: '', cc: ORG_CC, bank: '', ben: '', cur: '', acc: '', nat: '', alias: '', tax: '', swift: '', a1: '', a2: '', city: '', state: '', zip: '', label: '', portal: owner === 'org' && first };
    if (!rec) delete (f as Partial<BankRec>).id;
    F.current = { f, o: { ...f }, id: rec?.id ?? null, err: {}, note: false, auto: !rec, open: {}, busy: false, ask: false, u: {}, dk: 0 };
    if (!W) openFolds(F.current);
    F.current.u = snapAll(F.current);
  }
  const s = F.current;
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  const [show, setShow] = useState(true);
  const body = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  const [menu, setMenu] = useState<{ k: 'cc' | 'cur'; anchor: HTMLElement } | null>(null);
  useEffect(() => () => { alive.current = false; }, []);

  /* ----- helpers of the prototype's script */
  function openFolds(x: FState) {
    const has = (k: BankKey) => String(x.f[k] ?? '').trim() || x.err[k];
    if (MORE(x).some(has)) x.open.more = true;
    if (ADR.some(has)) x.open.adr = true;
    if (x.err.label) x.open.label = true;
  }
  function MAIN(x: FState): BankKey[] { return (['acc', 'nat'] as BankKey[]).filter((k) => def(k, x.f.cc)?.req); }
  function MORE(x: FState): BankKey[] { return FIN.slice(4).filter((k) => def(k, x.f.cc) && !def(k, x.f.cc)!.req); }
  function dupName(x: FState, k: BankKey) { const d = ident(x.f).k === k && !check(k, x.f) && dupOf(owner, x.f); return d ? nm(d) : ''; }
  function snapU(x: FState, k: BankKey) { return { err: x.err[k] || '', dup: dupName(x, k) }; }
  function snapAll(x: FState) { const u: FState['u'] = {}; ALL_KEYS.forEach((k) => { u[k] = snapU(x, k); }); return u; }
  /** Draws the area under one field again (and its red border). */
  const under = (k: BankKey) => { s.u[k] = snapU(s, k); };
  /** Draws the whole form again from the values. */
  const draw = (focus?: string) => { s.u = snapAll(s); s.dk += 1; if (focus) s.focus = focus; rerender(); };
  const inputOf = (k: string) => body.current?.querySelector<HTMLInputElement>(`#bk-${k}`) ?? null;
  const norm = (k: BankKey) => {
    const d = def(k, s.f.cc);
    let v = String(s.f[k] ?? '');
    v = k === 'acc' ? v : v.trim();
    if (d?.norm && v && !check(k, s.f)) v = d.norm(v);
    R(s.f)[k] = v;
    const i = inputOf(k);
    if (i) i.value = d?.fmt ? d.fmt(v) : v;
  };
  const setAuto = () => {
    if (!s.auto) return;
    s.f.label = autoLabel({ bank: s.f.bank ?? '', cur: s.f.cur });
    const key = `${(s.f.bank || '').trim().toLowerCase()}|${s.f.cur}`;
    const same = list(owner).filter((a) => !a.arch && a.id !== s.id && `${(a.bank || '').trim().toLowerCase()}|${a.cur}` === key);
    if (same.length && s.f.label) s.f.label += ` ${same.length + 1}`;
    const i = inputOf('label');
    if (i) i.value = s.f.label;
    if (s.f.label && s.err.label) { delete s.err.label; under('label'); }
    rerender();
  };
  const dirty = () => Object.keys(s.f).some((k) => String(R(s.f)[k] || '') !== String(R(s.o)[k] || ''));
  const first = !live(owner, W).some((a) => a.id !== s.id);

  /* ----- leaving */
  const closeForm = () => setShow(false);
  const ask = () => { s.ask = true; rerender(); };
  const back = () => { s.ask = false; draw(); };
  const leave = () => { if (s.busy) return; if (s.ask) { back(); return; } if (dirty()) ask(); else closeForm(); };

  /* ----- save */
  const save = () => {
    if (s.busy) return;
    const ks = (W ? WAL : [...FIN, ...ADR, 'label'] as BankKey[]).filter((k) => def(k, s.f.cc));
    s.err = {};
    ks.forEach((k) => { const m = check(k, s.f); if (m) s.err[k] = m; else if (k !== 'cc' && k !== 'cur') norm(k); under(k); });
    const order: BankKey[] = W ? WAL : ['cc', 'cur', 'bank', 'ben', ...MAIN(s), ...MORE(s), ...ADR, 'label'];
    const bad = order.find((k) => s.err[k]);
    if (bad) {
      if (!W) { if (!(s.f.bank || '').trim() || !s.f.cur) delete s.err.label; openFolds(s); }
      draw();
      requestAnimationFrame(() => {
        const c = body.current?.querySelector<HTMLElement>(`[data-bkf="${bad}"]`);
        if (!c) return;
        c.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
        c.querySelector<HTMLElement>('input,button')?.focus({ preventScroll: true });
      });
      return;
    }
    s.busy = true;
    const dup = dupOf(owner, s.f), id = s.id, vals = s.f;
    rerender();
    setTimeout(() => {
      const f: BankRec = { ...vals };
      if (id) {
        const cur = byId(owner, id)!, was = { ...cur }, d = diff(was, f);
        Object.assign(cur, f);
        if (!W) { relabel(owner); f.label = cur.label; }
        if (d.length) log(owner, `edited ${nm(f)}`, d);
      } else {
        f.id = (W ? 'WL' : 'BK') + Date.now();
        f.def = !live(owner, W).length;
        list(owner, W).push(f);
        if (!W) relabel(owner);
        log(owner, `added ${nm(f)}`, diff({ id: '', cc: f.cc }, f).concat(W ? [] : [['Bank country', '', cName(f.cc)]]));
      }
      s.busy = false;
      setTab(owner, W) /* saving switches to that chip */;
      setOpen(owner, null);
      touch();
      toast(`${nm(f)} ${id ? 'saved' : 'added'}${dup ? ` · same ${ident(f).l} as ${nm(dup)}` : ''}`);
      if (alive.current) closeForm(); else onDone();
    }, 450);
  };

  /* ----- events on the fields */
  const onType = (k: BankKey, value: string) => {
    R(s.f)[k] = value;
    if (k === 'label') s.auto = !value;
    if (k === 'bank') setAuto();
    const i = ident(s.f).k;
    if ((k === i || k === 'wname') && s.u[i]?.dup) { under(i); rerender(); }
    if (s.err[k]) { s.err[k] = check(k, s.f); if (!s.err[k]) { delete s.err[k]; under(k); rerender(); } }
  };
  const onBlur = (k: BankKey, el: HTMLElement) => {
    if (s.busy || !el.isConnected || !def(k, s.f.cc)) return;
    const m = String(s.f[k] ?? '').trim() ? check(k, s.f) : '';
    if (m) s.err[k] = m; else { delete s.err[k]; norm(k); }
    under(k);
    if (k === 'wname') under('num');
    rerender();
  };

  /* focus requested by the last draw / the first paint */
  useLayoutEffect(() => {
    if (!s.focus) return;
    const sel = s.focus; s.focus = undefined;
    body.current?.querySelector<HTMLElement>(sel)?.focus();
  });
  useEffect(() => {
    const t = setTimeout(() => body.current?.querySelector<HTMLElement>(W ? '#bk-wname' : rec ? '#bk-cc' : '#bk-cur')?.focus(), 30);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* while saving, nothing in the drawer can be used (prototype: `.mdrawer.inert = true`) */
  useEffect(() => { const m = body.current?.closest('.mdrawer') as (HTMLElement & { inert: boolean }) | null; if (m) m.inert = s.busy; });

  /* ----- pieces */
  const under_ = (k: BankKey): ReactNode => {
    const d = def(k, s.f.cc), u = s.u[k];
    if (u?.err) return <BankError>{u.err}</BankError>;
    if (u?.dup) return <BankWarning>Already saved as “{u.dup}”. You can still save it.</BankWarning>;
    return d?.help ? <BankHelp>{d.help}</BankHelp> : null;
  };
  const field = (k: BankKey): ReactNode => {
    const d = def(k, s.f.cc);
    if (!d) return null;
    const v = String(s.f[k] ?? ''), bad = !!s.u[k]?.err;
    const mark = d.req ? 'required' : ADR.includes(k) ? 'none' : 'optional';
    const ctl = k === 'cc' || k === 'cur'
      ? <BankSelect name={k} flag={k === 'cc' ? v : undefined} value={v ? (k === 'cc' ? cName(v) : v + (curName(v) ? ` · ${curName(v)}` : '')) : ''} placeholder={k === 'cc' ? 'Choose a country' : 'Choose a currency'} aria-invalid={bad || undefined}
          onClick={(e) => { e.stopPropagation(); setMenu({ k, anchor: e.currentTarget }); }} />
      : <BankInput key={`${k}-${s.dk}`} id={`bk-${k}`} defaultValue={d.fmt ? d.fmt(v) : v} autoComplete="off" placeholder={d.ph || ''} maxLength={d.max} aria-required={d.req ? true : undefined} aria-invalid={bad || undefined} aria-describedby={`bk-${k}-u`}
          onInput={(e) => onType(k, e.currentTarget.value)} onBlur={(e) => onBlur(k, e.currentTarget)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } }} />;
    return <BankField key={k} name={k} label={d.label} mark={mark} under={under_(k)}>{ctl}</BankField>;
  };
  const fold = (id: 'more' | 'adr', title: string, ks: BankKey[], inner: ReactNode) => (
    <BankFold id={id} title={title} summary={ks.map((k) => def(k, s.f.cc)!.label).join(', ')} open={!!s.open[id]}
      onToggle={(open, el) => { const was = !!s.open[id]; s.open[id] = open; if (open && !was) el.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); }}>{inner}</BankFold>
  );

  /* ----- menus of the two selects */
  const menuItems = (): { items: DropdownItem[]; current: string; field: string; pick: (label: string, i: number) => void } => {
    if (menu?.k === 'cc') {
      const top = COUNTRY.filter((x) => x.c === ORG_CC || x.c === 'AR'), rest = COUNTRY.filter((x) => !top.includes(x)), L = [...top, ...rest];
      return {
        items: L.map((x) => ({ label: x.label, svg: <BankFlag code={x.c} /> })), current: cName(s.f.cc), field: 'countries',
        pick: (_v, i) => {
          const n = L[i].c, was = s.f.cc;
          s.f.cc = n; delete s.err.cc;
          if (ruleKey(was) !== ruleKey(n)) { (['acc', 'nat', 'alias', 'tax'] as BankKey[]).forEach((x) => delete s.err[x]); s.note = !!was && (!!s.id || (['acc', 'nat', 'alias', 'tax'] as BankKey[]).some((x) => s.f[x])); }
          openFolds(s); draw('#bk-cc');
        },
      };
    }
    const pr = BK_RULES[ruleKey(s.f.cc)].curs || [];
    const items: DropdownItem[] = pr.length
      ? [{ group: `Usual for ${cName(s.f.cc)}` }, ...pr.map((c) => ({ label: c, sub: curName(c) })), { group: 'Other currencies' }, ...CUR.filter((c) => !pr.includes(c)).map((c) => ({ label: c, sub: curName(c) }))]
      : CUR.map((c) => ({ label: c, sub: curName(c) }));
    return { items, current: s.f.cur ?? '', field: 'currencies', pick: (v) => { s.f.cur = v; delete s.err.cur; setAuto(); draw('#bk-cur'); } };
  };
  const mi = menu ? menuItems() : null;

  /* ----- the body */
  const portal = owner === 'org' ? (hint: string) => <BankPortalRow checked={!!s.f.portal} hint={hint} onChange={(on) => { s.f.portal = on; rerender(); }} /> : () => null;
  const form = W ? (
    <div className="flex flex-col gap-4" data-bkform>
      {field('wname')}
      <BankLogoField logo={s.f.logo} fileName={s.f.logoN} error={s.err.logo as string | undefined}
        onRemove={() => { s.f.logo = s.f.logoN = ''; draw('input[type=file]'); }}
        onFile={(x) => {
          const me = s, done = () => draw('input[type=file]');
          if (!x) return;
          if (!/^image\//.test(x.type)) { s.err.logo = 'Choose an image file.'; done(); return; }
          delete s.err.logo;
          const rd = new FileReader();
          rd.onload = () => { if (F.current !== me || s.busy || s.ask) return; s.f.logo = rd.result as string; s.f.logoN = x.name; done(); };
          rd.readAsDataURL(x);
        }} />
      {field('rec')}{field('num')}
      {portal('Students see it when they pay by wallet.')}
      {!s.id && first ? <BankNote>This is your first e-wallet, so it becomes the default.</BankNote> : null}
    </div>
  ) : (
    <div className="flex flex-col gap-4" data-bkform>
      <div className="grid grid-cols-2 gap-3">{field('cc')}{field('cur')}</div>
      {s.note ? <BankCountryNote /> : null}
      {(['bank', 'ben', ...MAIN(s)] as BankKey[]).map(field)}
      {portal('Students see it when they pay by bank transfer.')}
      {!s.id && first ? <BankNote>This is your first account, so it becomes the default.</BankNote> : null}
      <div>
        {s.open.label ? <div className="pb-4">{field('label')}</div> : <BankLabelRow label={s.f.label || ''} />}
        {fold('more', 'Optional details', MORE(s), MORE(s).map(field))}
        {fold('adr', 'Bank Address', ADR, <>{field('a1')}{field('a2')}{field('city')}<div className="grid grid-cols-2 gap-3">{field('state')}{field('zip')}</div></>)}
      </div>
    </div>
  );

  return (
    <>
      {!s.ask ? (
        <DrawerDialog
          title={s.id ? (W ? 'Edit e-wallet' : 'Edit bank account') : (W ? 'Add e-wallet' : 'Add bank account')}
          open={show} onClose={leave} onClosed={onDone}
          actions={[{ label: 'Cancel', onClick: leave, disabled: s.busy }, { label: s.id ? 'Save changes' : (W ? 'Add e-wallet' : 'Add account'), variant: 'primary', onClick: save, busy: s.busy ? 'Saving…' : undefined }]}
        >
          <div ref={body} key={s.dk}>{form}</div>
        </DrawerDialog>
      ) : null}
      {s.ask ? (
        <Modal title="Discard changes?" focusIndex={0} onClose={back}
          actions={[{ label: 'Keep editing', onClick: back }, { label: 'Discard', variant: 'danger', onClick: () => { s.ask = false; onDone(); } }]}>
          What you entered will be lost.
        </Modal>
      ) : null}
      {menu && mi ? (
        <DropdownMenu open anchor={menu.anchor} items={mi.items} current={mi.current} field={mi.field} fit
          onClose={() => { menu.anchor.focus?.(); setMenu(null); }} onPick={mi.pick} />
      ) : null}
    </>
  );
}
