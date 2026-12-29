import { useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { FC_CODES } from '@/components/molecules/CountryCodePicker';
import { DropdownMenu, type DropdownItem } from '@/components/molecules/DropdownMenu';
import { Modal } from '@/components/molecules/Modal';
import { ruleType } from '@/components/molecules/RuleCard';
import { formatInfo } from '@/utils/docFormats';
import { citiesOf, CountryFlag, countryItems } from '@/utils/geo';

export interface PreviewQuestion {
  id: string;
  title: string;
  type?: string;
  answers?: string[];
  required?: boolean;
  note?: string;
  file?: string;
  parent?: string;
  when?: number;
  /** A fixed question (29 Dec): its system name, option system names and switched-off options. */
  fixed?: boolean;
  sysName?: string;
  sys?: string[];
  off?: boolean[];
}
export interface PreviewDocument { name?: string; sysName?: string; note?: string; required?: boolean; file?: string; fixed?: boolean; type?: string }
export interface PreviewRule {
  name?: string;
  desc?: string;
  type?: string;
  required?: boolean;
  opts?: string[];
  flight?: string;
  amount?: string;
  /** Program question: the linked question. */
  question?: PreviewQuestion | null;
  /** Document type: the linked document. */
  document?: PreviewDocument | null;
}

type Val = unknown;
type Address = Partial<Record<'c' | 'y' | 's' | 'l2' | 'st' | 'z', string>>;
const DIAL = FC_CODES.map(([c, , n]) => ({ c, n: n === 'UAE' ? 'United Arab Emirates' : n === 'UK' ? 'United Kingdom' : n === 'USA' ? 'United States' : n }));
const Chev = () => <Icon name="v:chevD" size={16} color="#666666" />;
const invalid = (t: string, v: string) => (!v ? ''
  : t === 'Email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Enter a valid email, like name@mail.com'
    : t === 'URL Link' && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v) ? 'Enter a full link, like https://site.com'
      : t === 'Numbers' && !/^-?\d+([.,]\d+)?$/.test(v) ? 'Enter numbers only'
        : t === 'Phone Number' && !/^[\d\s-]{6,15}$/.test(v) ? 'Enter a valid phone number' : '');

interface Menu { anchor: HTMLElement; items: DropdownItem[]; current?: string; search?: boolean; fit?: boolean; create?: boolean; empty?: string; pick: (label: string, i: number) => void }

/** What the student has typed in the preview (nothing is saved). */
function useAnswers() {
  const [a, setA] = useState<Record<string, Val>>({});
  const [menu, setMenu] = useState<Menu | null>(null);
  const set = (k: string, v: Val) => setA((x) => ({ ...x, [k]: v }));
  const node = menu ? <DropdownMenu anchor={menu.anchor} items={menu.items} current={menu.current} search={menu.search} fit={menu.fit} create={menu.create} empty={menu.empty} onPick={menu.pick} onClose={() => setMenu(null)} /> : null;
  return { a, set, open: setMenu, node };
}
type Answers = ReturnType<typeof useAnswers>;

function Field({ q, s }: { q: PreviewQuestion; s: Answers }) {
  const { a, set, open } = s;
  const id = q.id, t = q.type ?? 'Short Answer', v = a[id];
  const str = typeof v === 'string' ? v : '';
  const answers = q.answers ?? [];
  const O = answers.map((x, j) => x.trim() || q.sys?.[j] || `Answer ${j + 1}`);
  /* switched-off options are hidden */
  const V = O.map((l, j) => [l, j] as const).filter(([, j]) => !q.off?.[j]);
  const err = a[`e${id}`] ? invalid(t, str) : '';
  const er = err ? <div className="sp-e" role="alert">{err}</div> : null;
  const sel = (label: string, value: string | undefined, ph: string, onClick: (b: HTMLElement) => void, flag?: boolean, disabled?: boolean) => (
    <button type="button" className="sp-in" aria-haspopup="menu" aria-expanded="false" disabled={disabled} aria-label={label} onClick={(e) => onClick(e.currentTarget)}>
      {flag && value ? <CountryFlag name={value} /> : null}<span className={clsx('flex-1 truncate', !value && 'sp-ph')}>{value || ph}</span><Chev />
    </button>
  );
  const text = (key: string, ph: string, value: string, o: { bad?: boolean; mode?: 'text' | 'numeric' | 'tel' | 'email' | 'url' | 'decimal'; on: (x: string) => void; blur?: () => void }) => (
    <input key={key} className={clsx('sp-in', o.bad && 'bad')} value={value} placeholder={ph} inputMode={o.mode} aria-label={ph} autoComplete="off" onChange={(e) => o.on(e.target.value)} onBlur={o.blur} />
  );
  if (t === 'Paragraph') return <textarea className="sp-in" value={str} placeholder="Type your answer" aria-label="Your answer" onChange={(e) => set(id, e.target.value)} />;
  if (t === 'Radio' || t === 'Checklist') {
    const m = t === 'Checklist';
    const list = Array.isArray(v) ? (v as number[]) : [];
    const on = (j: number) => (m ? list.includes(j) : v === j);
    /* Other Nationality › Yes opens the country list; each ticked social account gets a field for the link or username */
    const more = !q.fixed ? null : q.sysName === 'Other Nationality' && v === 0
      ? sel('Country', (a[`${id}c`] as string) || '', 'Select a country', (b) => open({ anchor: b, items: countryItems(), current: a[`${id}c`] as string, fit: true, search: true, pick: (x) => set(`${id}c`, x) }), true)
      : q.sysName === 'Social Media Accounts' ? [...list].sort((x, y) => x - y).map((j) => text(`${id}_s${j}`, `${O[j]} link or username`, (a[`${id}_s${j}`] as string) || '', { on: (x) => set(`${id}_s${j}`, x) })) : null;
    return (
      <>
      <div className="flex flex-col gap-2" role={m ? 'group' : 'radiogroup'}>
        {V.length ? V.map(([l, j]) => (
          <button key={j} type="button" className={clsx('sp-o', on(j) && 'on')} role={m ? 'checkbox' : 'radio'} aria-checked={on(j)} onClick={() => set(id, m ? (list.includes(j) ? list.filter((x) => x !== j) : [...list, j]) : j)}>
            <span className={clsx('sp-m', m ? 'c' : 'r')}>{m && on(j) ? <Icon name="v:check" size={12} color="#fff" strokeWidth={3} /> : null}</span>{l}
          </button>
        )) : <span className="sp-n">No answers added yet</span>}
      </div>
      {more}
      </>
    );
  }
  if (t === 'Dropdown') {
    const cur = typeof v === 'number' ? O[v] : undefined;
    return sel('Answer', cur, 'Select an answer', (b) => open({ anchor: b, items: V.map(([l]) => l), current: cur, fit: true, empty: 'No answers added yet', pick: (_l, n) => set(id, V[n][1]) }));
  }
  if (t === 'Date') return <input type="date" className="sp-in" value={str} aria-label="Date" onChange={(e) => set(id, e.target.value)} />;
  if (t === 'Country') return sel('Country', str, 'Select a country', (b) => open({ anchor: b, items: countryItems(), current: str, fit: true, search: true, pick: (x) => set(id, x) }), true);
  if (t === 'Multi Country') {
    const L = Array.isArray(v) ? (v as string[]) : [];
    return (
      <>
        {sel('Countries', undefined, 'Select countries', (b) => open({ anchor: b, items: countryItems().filter((x) => !L.includes(x.label)), fit: true, search: true, pick: (x) => set(id, [...L, x]) }))}
        {L.length ? (
          <div className="flex flex-wrap gap-2">
            {L.map((n, j) => <span key={n} className="sp-t"><CountryFlag name={n} />{n}<button type="button" className="p-1" aria-label={`Remove ${n}`} onClick={() => set(id, L.filter((_, k) => k !== j))}><Icon name="v:x" size={12} /></button></span>)}
          </div>
        ) : null}
      </>
    );
  }
  if (t === 'Address') {
    const ad = (v ?? {}) as Address;
    const put = (p: Address) => set(id, { ...ad, ...p });
    return (
      <>
        <div className="grid grid-cols-2 gap-2">
          {sel('Country', ad.c, 'Country', (b) => open({ anchor: b, items: countryItems(), current: ad.c, fit: true, search: true, pick: (x) => put({ c: x, y: ad.c === x ? ad.y : '' }) }), true)}
          {sel('City', ad.y, 'City', (b) => open({ anchor: b, items: citiesOf(ad.c!), current: ad.y, fit: true, search: true, create: true, pick: (x) => put({ y: x }) }), false, !ad.c)}
        </div>
        {text('s', 'Address line 1', ad.s ?? '', { on: (x) => put({ s: x }) })}
        {text('l2', 'Address line 2 (optional)', ad.l2 ?? '', { on: (x) => put({ l2: x }) })}
        <div className="grid grid-cols-2 gap-2">
          {text('st', 'State / Province', ad.st ?? '', { on: (x) => put({ st: x }) })}
          {text('z', 'Postal code', ad.z ?? '', { mode: 'numeric', on: (x) => put({ z: x }) })}
        </div>
      </>
    );
  }
  const blur = () => set(`e${id}`, 1);
  if (t === 'Phone Number') {
    const d = (a[`d${id}`] as (typeof DIAL)[number]) || DIAL[0];
    return (
      <>
        <div className="flex gap-2">
          <button type="button" className="sp-in !w-[112px] shrink-0" aria-haspopup="menu" aria-expanded="false" aria-label="Country code" onClick={(e) => open({ anchor: e.currentTarget, items: DIAL.map((x) => ({ label: `${x.n} ${x.c}`, svg: <CountryFlag name={x.n} /> })), search: true, pick: (_l, n) => set(`d${id}`, DIAL[n]) })}>
            <CountryFlag name={d.n} /><span className="flex-1">{d.c}</span><Chev />
          </button>
          {text(id, 'Phone number', str, { bad: !!err, mode: 'tel', on: (x) => set(id, x), blur })}
        </div>
        {er}
      </>
    );
  }
  const ph = ({ Email: 'name@mail.com', 'URL Link': 'https://', Numbers: '0' } as Record<string, string>)[t] || 'Type your answer';
  const mode = ({ Email: 'email', 'URL Link': 'url', Numbers: 'decimal' } as const)[t as 'Email' | 'URL Link' | 'Numbers'];
  const checked = t === 'Email' || t === 'URL Link' || t === 'Numbers';
  return <>{text(id, ph, str, { bad: !!err, mode, on: (x) => set(id, x), blur: checked ? blur : undefined })}{er}</>;
}

function Question({ q, all, s }: { q: PreviewQuestion; all: PreviewQuestion[]; s: Answers }) {
  const v = s.a[q.id];
  const on = (j: number) => (Array.isArray(v) ? (v as number[]).includes(j) : v === j);
  return (
    <>
      <div className="sp-c" data-sp-q={q.id}>
        <div className="sp-q">{q.title || 'Untitled question'}{q.required ? <>{' '}<i aria-label="required">*</i></> : null}</div>
        {q.note ? <div className="sp-n">{q.note}</div> : null}
        {q.file ? <div className="sp-f"><Icon name="v:file" size={18} /><span className="truncate">{q.file}</span></div> : null}
        <Field q={q} s={s} />
      </div>
      {all.filter((k) => k.parent === q.id && on(k.when ?? 0)).sort((x, y) => (x.when ?? 0) - (y.when ?? 0)).map((k) => <Question key={k.id} q={k} all={all} s={s} />)}
      {q.fixed && q.sysName === 'Enrollment Status' && (v === 0 || v === 1) ? all.filter((k) => k.fixed && k.sysName === 'Current Year of Study' && !k.parent).map((k) => <Question key={k.id} q={k} all={all} s={s} />) : null}
    </>
  );
}

const Head = ({ title, desc, required, tag }: { title: string; desc?: string; required?: boolean; tag?: string }) => (
  <>
    <div className="flex items-start gap-2">
      <div className="sp-q flex-1">{title}{required ? <>{' '}<i aria-label="required">*</i></> : null}</div>
      {tag ? <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EEEFFD] text-[#5962ED] shrink-0">{tag}</span> : null}
    </div>
    {desc ? <div className="sp-n">{desc}</div> : null}
  </>
);
const Upload = ({ formats }: { formats: string }) => (
  <div className="rounded-lg border border-dashed border-[#B2B2B2] bg-[#FAFAFA] py-5 flex flex-col items-center gap-1 text-center">
    <Icon name="v:upload" size={22} color="#5962ED" /><div className="text-sm text-[#333]">Tap to upload</div><div className="text-[11px] text-[#999]">{formats} · Max size 10 MB</div>
  </div>
);
const docFormats = (d: PreviewDocument) => (d.fixed ? 'Image or PDF' : formatInfo(d.type).formats);
const PRIMARY = { background: '#5962ED', borderColor: '#5962ED' };
const Fake = ({ ph, icon }: { ph: string; icon?: string }) => <div className="sp-in"><span className="sp-ph flex-1">{ph}</span>{icon ? <Icon name={icon} size={16} color="#666666" /> : null}</div>;

function RuleView({ rule, s, open }: { rule: PreviewRule; s: Answers; open?: boolean }) {
  const T = rule.type ?? 'True/False';
  let f: ReactNode = null;
  if (T === 'True/False') f = <div className="flex flex-col gap-2">{(rule.opts ?? []).map((o, j) => <div key={j} className="sp-o"><span className="sp-m r" />{o || `Option ${j + 1}`}</div>)}</div>;
  else if (T === 'Date') f = <Fake ph="Select a date" icon="v:calendar" />;
  else if (T === 'Meeting') f = <div className="sp-f"><Icon name="v:video" size={18} /><span>Your meeting appears here once it is booked.</span></div>;
  else if (T === 'Program question') f = rule.question ? <Field q={rule.question} s={s} /> : <div className="sp-n">No question linked yet.</div>;
  else if (T === 'Document type') f = rule.document ? <Upload formats={docFormats(rule.document)} /> : <div className="sp-n">No document linked yet.</div>;
  else if (T === 'Application submission') f = <div className="sp-o justify-center !text-white" style={PRIMARY}>Open my application</div>;
  else if (T === 'Flight info') {
    f = (
      <>
        <div className="text-[13px] font-medium text-[#333] mt-1">{rule.flight || 'Destination'} flight</div>
        <Fake ph="Flight number" />
        <div className="grid grid-cols-2 gap-2"><Fake ph="Date" icon="v:calendar" /><Fake ph="Time" icon="v:clock" /></div>
      </>
    );
  } else if (T === 'Payment') f = <><div className="sp-f justify-between"><span>Amount due</span><b>{rule.amount || '0'}</b></div><div className="sp-o justify-center !text-white" style={PRIMARY}>Pay now</div></>;
  return (
    <div className="sp-c" style={open ? { outline: '2px solid #5962ED', outlineOffset: -2 } : undefined}>
      <Head title={rule.name || 'Untitled rule'} desc={rule.desc} required={rule.required} tag="To do" />{f}
    </div>
  );
}

function PreviewModal({ title, note, onClose, children }: { title: string; note: string; onClose: () => void; children: ReactNode }) {
  return (
    <Modal title={title} wide block onClose={onClose} actions={[{ label: 'Close', onClick: onClose }]}>
      <div className="text-sm text-grey-600 mb-4">{note}</div>
      <div className="sp">{children}</div>
    </Modal>
  );
}

/** "Question preview": the question as the student sees it, with its follow-ups; nothing typed is saved (prototype `qPrev`). */
export function QuestionPreview({ question, all = [], onClose }: { question: PreviewQuestion; all?: PreviewQuestion[]; onClose: () => void }) {
  const s = useAnswers();
  const fu = all.some((k) => k.parent === question.id);
  return (
    <>
      <PreviewModal title="Question preview" note={`This is how students see it in the app. Nothing you enter here is saved.${fu ? ' Choose an answer to see its follow-up questions.' : ''}`} onClose={onClose}>
        <Question q={question} all={all} s={s} />
      </PreviewModal>
      {s.node}
    </>
  );
}

/** "Stage preview": stage name, description and its rules as tasks; the rule it was opened from is expanded (prototype `rulePrev`). */
export function StagePreview({ name, desc, rules, current, onClose }: { name: string; desc?: string; rules: PreviewRule[]; current: number; onClose: () => void }) {
  const s = useAnswers();
  const txt = String(desc ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').trim();
  return (
    <>
      <PreviewModal title="Stage preview" note="This is how students see this stage in the app. The rule you opened it from is open. Nothing you enter here is saved." onClose={onClose}>
        <div className="px-1 pb-3">
          <div className="text-[11px] text-[#666]">Stage</div>
          <div className="text-[18px] font-semibold text-[#000]">{name || 'Untitled stage'}</div>
          {txt ? <div className="sp-n mt-1">{txt}</div> : null}
          <div className="text-[12px] text-[#5962ED] mt-2">0 of {rules.length} done</div>
        </div>
        {rules.map((r, i) => (i === current ? <RuleView key={i} rule={r} s={s} open /> : (
          <div key={i} className="sp-c" style={{ flexDirection: 'row', alignItems: 'center' }}>
            <span className="sp-m r" style={{ borderColor: '#B2B2B2' }} />
            <div className="flex-1 min-w-0">
              <div className="text-[14px] text-[#000] truncate">{r.name || 'Untitled rule'}{r.required ? <>{' '}<i style={{ color: '#FF0000', fontStyle: 'normal' }}>*</i></> : null}</div>
              {r.desc ? <div className="sp-n truncate">{r.desc}</div> : null}
            </div>
            <Icon name={`vx:${ruleType(r.type)[1]}`} size={18} color="#999999" />
          </div>
        )))}
      </PreviewModal>
      {s.node}
    </>
  );
}

/** "Document preview": the document request as the student sees it (prototype `docPrev`). */
export function DocumentPreview({ document: d, onClose }: { document: PreviewDocument; onClose: () => void }) {
  return (
    <PreviewModal title="Document preview" note="This is how students see this document request in the app." onClose={onClose}>
      <div className="sp-c">
        <Head title={d.name || d.sysName || 'Untitled document'} desc={d.note} required={d.required} />
        {d.file ? <div className="sp-f"><Icon name="v:file" size={18} /><span className="truncate">Template: {d.file}</span></div> : null}
        <Upload formats={docFormats(d)} />
      </div>
    </PreviewModal>
  );
}
