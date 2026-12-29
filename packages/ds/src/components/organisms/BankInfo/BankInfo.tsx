import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, InputHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Avatar } from '@/components/atoms/Avatar';
import { Skeleton } from '@/components/atoms/Skeleton';

/* Bank Info (17 – 20 Dec 2026): the pieces of the bank accounts and e-wallets screens — cards, list head, messages, add / edit form parts, activity log.
   One component set for Settings › Bank Info, My Profile › Bank Info and Partner / Sub-agent › Financial Details. Rules and data live in the app. */

/** One label / value pair of a card (`dt` / `dd`). */
export interface BankCell {
  label: ReactNode;
  value: ReactNode;
  /** Extra classes of the value (`tnum truncate`, `bk-wrap`). */
  className?: string;
}
/** A block of the opened card: a title and its cells (`Financial Details`, `Bank Address`); no title for an e-wallet. */
export interface BankDetailSection { title?: string; cells: BankCell[] }

/** Country flag as the Bank Info screens draw it: the emoji of the two-letter code. */
export function BankFlag({ code }: { code: string }) {
  return <span className="shrink-0 text-base leading-none" aria-hidden="true">{String.fromCodePoint(...[...code].map((x) => 127397 + x.charCodeAt(0)))}</span>;
}

/** Country name with its flag, for a card cell. */
export function BankCountry({ code, name }: { code: string; name: string }) {
  return <span className="inline-flex items-center gap-1.5 min-w-0 max-w-full"><BankFlag code={code} /><span className="truncate" data-tip={name}>{name}</span></span>;
}

/** The logo tile: the uploaded logo, else the bank / wallet icon. */
export function BankTile({ wallet, logo, className = 'w-10 h-10' }: { wallet?: boolean; logo?: string; className?: string }) {
  return (
    <span className={clsx(className, 'rounded-xl bg-primary-50 flex items-center justify-center shrink-0 overflow-hidden')}>
      {logo ? <img src={logo} alt="" className="w-full h-full object-contain" /> : <Icon name={wallet ? 'vx:wallet-money' : 'vx:bank'} size={20} color="var(--c-primary-1000)" />}
    </span>
  );
}

export interface BankCardProps {
  /** Record id (`bkd-<id>` panel id). */
  id: string;
  /** E-wallet card: tile and title centred, two cells. */
  wallet?: boolean;
  /** Account label or wallet name. */
  name: string;
  /** Bank name under the label (bank accounts). */
  bank?: string;
  logo?: string;
  isDefault?: boolean;
  /** The card is open in place. */
  open?: boolean;
  /** Three cells (bank account) or two (wallet) in the closed card. */
  brief: BankCell[];
  /** What the open card shows. */
  details: BankDetailSection[];
  /** Student Portal line: `true` / `false`, or `undefined` for no line (only the organization shows it). */
  portal?: boolean;
  /** The person may edit: the menu and the Edit button show. */
  canEdit?: boolean;
  /** Card pressed (or its title): open / close it. */
  onToggle?: () => void;
  /** The ⋮ button. */
  onMenu?: (button: HTMLButtonElement) => void;
  onEdit?: () => void;
}

const Cell = ({ c }: { c: BankCell }) => (
  <div className="min-w-0"><dt className="text-xs text-grey-600 truncate">{c.label}</dt><dd className={clsx('text-sm text-grey-900 font-medium mt-0.5', c.className)}>{c.value}</dd></div>
);

/** Bank account / e-wallet card (`card` in the prototype's Bank Info script): tile, label + Default pill, menu, details, Student Portal line, chevron. A card opens in place. */
export function BankCard({ id, wallet, name, bank, logo, isDefault, open, brief, details, portal, canEdit, onToggle, onMenu, onEdit }: BankCardProps) {
  const toggle = () => { if (String(window.getSelection?.() ?? '').trim()) return; onToggle?.(); }; /* selecting a value to copy does not close the card */
  return (
    <article className={clsx('card bk-card !rounded-xl p-4 min-w-0', open && 'is-open')} onClick={toggle} data-bk={id}>
      <div className={clsx('flex gap-3', wallet ? 'items-center' : 'items-start')}>
        <BankTile wallet={wallet} logo={logo} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <button type="button" className="text-base font-medium text-grey-1000 truncate text-left focus:outline-none" aria-expanded={!!open} aria-controls={`bkd-${id}`} data-tip={name}
              onClick={(e) => { e.stopPropagation(); toggle(); }}>{name}</button>
            {isDefault ? <span className="pill !h-6 !px-2.5 !text-xs bg-primary-100 text-primary-1000 shrink-0">Default</span> : null}
          </div>
          {!wallet ? <div className="text-sm text-grey-600 truncate" data-tip={bank}>{bank}</div> : null}
        </div>
        {canEdit ? (
          <button type="button" className="iconbtn !w-8 !h-8 !rounded-lg shrink-0" aria-haspopup="menu" aria-expanded="false" aria-label="More actions"
            onClick={(e) => { e.stopPropagation(); onMenu?.(e.currentTarget); }}><Icon name="v:kebab" size={18} /></button>
        ) : null}
      </div>
      <div id={`bkd-${id}`} className="mt-4 pt-4 border-t border-primary-100">
        {open ? (
          <div className="bk-in flex flex-col gap-5" data-bkview>
            {details.map((s, i) => (s.title
              ? <section key={i}><h4 className="text-sm font-semibold text-grey-1000 mb-3">{s.title}</h4><dl className="grid grid-cols-2 gap-x-4 gap-y-4">{s.cells.map((c, j) => <Cell key={j} c={c} />)}</dl></section>
              : <dl key={i} className="grid grid-cols-2 gap-4">{s.cells.map((c, j) => <Cell key={j} c={c} />)}</dl>))}
          </div>
        ) : <dl className={wallet ? 'grid grid-cols-2 gap-4' : 'grid grid-cols-3 gap-3'}>{brief.map((c, j) => <Cell key={j} c={c} />)}</dl>}
      </div>
      <div className={clsx('flex items-center gap-1.5 mt-4 text-xs min-h-[32px]', portal ? 'text-green-800' : 'text-grey-600')}>
        {portal !== undefined
          ? <>{portal ? <Icon name="v:tickCircle" size={16} color="var(--c-green-500)" /> : <Icon name="v:closeC" size={16} color="var(--c-grey-600)" />}<span className="flex-1">{portal ? 'Shown in Student Portal' : 'Not shown in Student Portal'}</span></>
          : <span className="flex-1" />}
        {open && canEdit ? <button type="button" className="btn btn-s2 h-8 px-3 !text-xs !rounded-lg" onClick={(e: MouseEvent) => { e.stopPropagation(); onEdit?.(); }}><Icon name="v:edit" size={16} />Edit</button> : null}
        <span className="bk-chev inline-flex" aria-hidden="true"><Icon name="v:chevD" size={16} color="var(--c-grey-800)" /></span>
      </div>
    </article>
  );
}

export interface BankSectionHeadProps {
  /** Current chip: e-wallets instead of bank accounts. */
  wallet: boolean;
  /** How many are saved of each. */
  counts: { bank: number; wallet: number };
  onTab: (wallet: boolean) => void;
  /** The Add button (its menu offers both kinds); leave out to hide it (view only). */
  onAdd?: (button: HTMLButtonElement) => void;
}

/** One section with two chips (Bank accounts · E-Wallets, with their counts) and one Add button. */
export function BankSectionHead({ wallet, counts, onTab, onAdd }: BankSectionHeadProps) {
  return (
    <div className="flex items-center justify-between gap-4 mb-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Bank info">
        {([['Bank accounts', false], ['E-Wallets', true]] as const).map(([label, w]) => {
          const on = w === wallet;
          return (
            <button key={label} type="button" className={clsx('h-9 px-4 rounded-full text-sm inline-flex items-center gap-2 transition', on ? 'bg-primary-100 text-primary-1000 font-medium' : 'bg-white border border-primary-200 text-grey-700 hover:bg-primary-50')} aria-pressed={on} onClick={() => onTab(w)}>
              <Icon name={w ? 'vx:wallet-money' : 'vx:bank'} size={16} color={on ? 'var(--c-primary-1000)' : 'var(--c-grey-800)'} />{label}<span className={clsx('tnum', !on && 'text-secondary-1100')}>{w ? counts.wallet : counts.bank}</span>
            </button>
          );
        })}
      </div>
      {onAdd ? (
        <button type="button" className="btn btn-p h-10 px-4 shrink-0" aria-haspopup="menu" aria-expanded="false" onClick={(e) => { e.stopPropagation(); onAdd(e.currentTarget); }}>
          <Icon name="v:plus" size={18} color="#fff" />Add<Icon name="v:chevD" size={16} color="#fff" />
        </button>
      ) : null}
    </div>
  );
}

export interface BankListProps {
  /** How many are saved (the "n of 10"). */
  count: number;
  max: number;
  /** Line above the cards. */
  hint: string;
  /** The cards: split into two columns, card 1 left, 2 right, 3 left … */
  children: ReactNode[];
}

/** The cards of the current chip: "n of 10 · hint" and the cards in two columns. */
export function BankList({ count, max, hint, children }: BankListProps) {
  return (
    <>
      <p className="text-sm text-grey-600 mb-4"><span className="tnum">{count} of {max}</span> · {hint}</p>
      <div className="grid grid-cols-2 gap-4 items-start">
        {[0, 1].map((c) => <div key={c} className="flex flex-col gap-4 min-w-0">{children.filter((_, i) => i % 2 === c)}</div>)}
      </div>
    </>
  );
}

/** "Add bank account" / "Add e-wallet" button. */
export function BankAddButton({ className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={clsx('btn btn-p h-10 px-4', className)} {...rest}><Icon name="v:plus" size={18} color="#fff" />{children}</button>;
}

export interface BankMessageProps {
  /** Registry icon in the round tile (`vx:bank`, `vx:wallet-money`, `v:info`). */
  icon: string;
  /** Error look: red tile, `role="alert"`. */
  error?: boolean;
  title: string;
  children: ReactNode;
  /** Button under the text. */
  action?: ReactNode;
}

/** Empty / error / no-access message card (`msg`). */
export function BankMessage({ icon, error, title, children, action }: BankMessageProps) {
  return (
    <div className="card !rounded-xl py-14 flex flex-col items-center gap-2 text-center" role={error ? 'alert' : undefined}>
      <div className={clsx('w-14 h-14 rounded-full flex items-center justify-center', error ? 'bg-red-100' : 'bg-primary-100')}><Icon name={icon} size={24} color={error ? 'var(--c-red-600)' : 'var(--c-primary-1000)'} /></div>
      <div className="text-base font-semibold text-grey-1000">{title}</div>
      <div className="text-sm text-grey-600 max-w-md">{children}</div>
      {action}
    </div>
  );
}

/** Loading state: a bar and two card skeletons. */
export function BankSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading bank accounts">
      <Skeleton className="block h-10 w-64 mb-4" />
      <div className="grid grid-cols-2 gap-4">
        {[0, 1].map((i) => (
          <div key={i} className="card !rounded-xl p-4">
            <div className="flex gap-3"><Skeleton className="w-10 h-10" /><span className="flex-1"><Skeleton className="block h-4 w-2/3" /><Skeleton className="block h-3.5 w-1/2 mt-2" /></span></div>
            <Skeleton className="block h-10 mt-6" /><Skeleton className="block h-4 w-1/3 mt-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- add / edit form parts */

export interface BankFieldProps {
  /** Field key (`bank`, `cc`, `wname` …): ids `bk-<key>` and `bk-<key>-u`. */
  name: string;
  label: string;
  /** Required (red *), optional (`(optional)` after the label) or neither (address lines). */
  mark: 'required' | 'optional' | 'none';
  /** What sits under the control: error, duplicate warning or help line. */
  under?: ReactNode;
  children: ReactNode;
}

/** A form field: label, control, and the line under it (`field`). */
export function BankField({ name, label, mark, under, children }: BankFieldProps) {
  return (
    <div className="bk-f flex flex-col gap-1.5 min-w-0" data-bkf={name}>
      <label htmlFor={`bk-${name}`} className="text-sm font-medium text-grey-900">{label}{mark === 'required' ? <> <span className="text-red-600" aria-hidden="true">*</span></> : mark === 'optional' ? <> <span className="font-normal text-grey-600">(optional)</span></> : null}</label>
      {children}
      <div id={`bk-${name}-u`} data-bku className="empty:hidden">{under}</div>
    </div>
  );
}

/** The error line under a field. */
export const BankError = ({ children }: { children: ReactNode }) => (
  <span className="text-xs text-red-600 font-normal flex items-start gap-1" role="alert"><Icon name="v:info" size={14} color="var(--c-red-600)" /><span>{children}</span></span>
);
/** The "Already saved as …" warning under a field. */
export const BankWarning = ({ children }: { children: ReactNode }) => (
  <span className="text-xs text-secondary-1100 font-normal flex items-start gap-1" role="status"><Icon name="v:info" size={14} color="var(--c-secondary-1100)" /><span>{children}</span></span>
);
/** The grey help line under a field. */
export const BankHelp = ({ children }: { children: ReactNode }) => <span className="text-xs text-grey-600 font-normal">{children}</span>;

/** Text input of the form (`uaIn`): 44 px, primary-200 border. */
export const BankInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function BankInput({ className, ...rest }, ref) {
  return <input ref={ref} type="text" className={clsx('h-11 w-full rounded-xl border border-primary-200 bg-white px-3 text-sm text-grey-900 focus:border-primary-1000 focus:ring-0', className)} {...rest} />;
});

export interface BankSelectProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Field key. */
  name: string;
  /** Flag country code to draw before the text (the bank country). */
  flag?: string;
  /** Shown value; empty shows the placeholder. */
  value?: string;
  placeholder: string;
}

/** Drop-down button (`bk-sel`): bank country and currency. */
export const BankSelect = forwardRef<HTMLButtonElement, BankSelectProps>(function BankSelect({ name, flag, value, placeholder, ...rest }, ref) {
  return (
    <button ref={ref} type="button" id={`bk-${name}`} className="bk-sel" aria-haspopup="menu" aria-expanded="false" aria-describedby={`bk-${name}-u`} {...rest}>
      {value && flag ? <BankFlag code={flag} /> : null}
      <span className={clsx('flex-1 truncate', !value && 'text-grey-600')}>{value || placeholder}</span>
      <Icon name="v:chevD" size={16} color="var(--c-grey-800)" />
    </button>
  );
});

export interface BankFoldProps {
  id: string;
  title: string;
  /** Names of the fields inside, shown small after the title. */
  summary: string;
  open?: boolean;
  onToggle?: (open: boolean, el: HTMLDetailsElement) => void;
  children: ReactNode;
}

/** A fold of optional fields (`details`): opens by itself when a field in it holds a value or an error. */
export function BankFold({ id, title, summary, open, onToggle, children }: BankFoldProps) {
  return (
    <details data-bkd={id} open={open} onToggle={(e) => onToggle?.(e.currentTarget.open, e.currentTarget)}>
      <summary className="bk-fold" data-bkfold={id}><span className="shrink-0">{title}</span><span className="flex-1 min-w-0 truncate text-xs font-normal text-grey-600">{summary}</span><span className="bk-chev inline-flex"><Icon name="v:chevD" size={16} color="var(--c-grey-800)" /></span></summary>
      <div className="bk-in flex flex-col gap-4 pt-1 pb-4">{children}</div>
    </details>
  );
}

/** "Show in Student Portal" switch row (only the organization has it). */
export function BankPortalRow({ checked, hint, onChange }: { checked: boolean; hint: string; onChange?: (on: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-primary-200 px-3 py-3">
      <div><div className="text-sm font-medium text-grey-900" id="bk-pl">Show in Student Portal</div><div className="text-xs text-grey-600 mt-0.5">{hint}</div></div>
      <button type="button" className="toggle mt-1" role="switch" aria-checked={checked} aria-labelledby="bk-pl" onClick={() => onChange?.(!checked)} />
    </div>
  );
}

/** The grey note in the form ("This is your first account, so it becomes the default."). */
export const BankNote = ({ children }: { children: ReactNode }) => <div className="rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-grey-700">{children}</div>;

/** The amber note after the country changed ("Some fields changed for this country…"). */
export const BankCountryNote = () => (
  <div className="bk-in rounded-xl bg-secondary-50 border border-secondary-100 px-3 py-2.5 text-xs text-secondary-1100 flex items-start gap-2" role="status">
    <Icon name="v:info" size={16} color="var(--c-secondary-1100)" /><span>Some fields changed for this country. Please review before saving.</span>
  </div>
);

/** One-line "Account label" row of the form (the label is built from the bank and the currency). */
export const BankLabelRow = ({ label }: { label: string }) => (
  <div className="h-11 flex items-center gap-2 text-sm min-w-0"><span className="text-grey-600 shrink-0">Account label</span><span className="flex-1 min-w-0 truncate font-medium text-grey-900" data-bklab>{label || 'Bank Name – Currency'}</span></div>
);

export interface BankLogoFieldProps {
  logo?: string;
  fileName?: string;
  error?: string;
  /** A file was chosen. */
  onFile: (file: File | undefined) => void;
  onRemove: () => void;
}

/** Logo picker of the e-wallet form: tile, "Choose file" and the remove button. */
export const BankLogoField = forwardRef<HTMLInputElement, BankLogoFieldProps>(function BankLogoField({ logo, fileName, error, onFile, onRemove }, ref) {
  return (
    <div className="bk-f flex flex-col gap-1.5">
      <span className="text-sm font-medium text-grey-900">Logo <span className="font-normal text-grey-600">(optional)</span></span>
      <div className="flex items-center gap-3">
        <BankTile wallet logo={logo} className="w-11 h-11" />
        <label className="bk-file"><span>Choose file</span><em className={fileName ? 'text-grey-900' : 'text-grey-600'}>{fileName || 'No file chosen'}</em>
          <input ref={ref} type="file" accept="image/*" className="sr-only" aria-label="Logo" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} /></label>
        {logo ? <button type="button" className="iconbtn !w-9 !h-9 shrink-0" aria-label="Remove logo" onClick={onRemove}><Icon name="v:trash" size={16} /></button> : null}
      </div>
      {error ? <BankError>{error}</BankError> : null}
    </div>
  );
});

/* ---------- activity log */

/** One change of the activity log: a field with its value before and after. */
export type BankLogChange = [label: string, before: string, after: string];
export interface BankLogEntry { by: string; at: string; txt: string; ch: BankLogChange[] }

/** Activity Logs of a profile: every bank / e-wallet change with the value before and after. Empty: the "No activity yet" card. */
export function BankActivityLog({ entries }: { entries: BankLogEntry[] }) {
  return (
    <>
      <h2 className="text-xl font-medium text-grey-1000 mb-4">Activity Logs</h2>
      {entries.length ? (
        <>
          <div className="text-sm font-semibold text-grey-700 mb-2">Today</div>
          <div className="flex flex-col gap-3" data-bklog>
            {entries.map((x, i) => (
              <div key={i} className="card !rounded-xl p-4 text-sm text-grey-900">
                <div className="flex items-center gap-2"><Avatar name={x.by} size={24} /><span className="min-w-0"><b className="font-medium">{x.by}</b> {x.txt}</span><span className="ml-auto text-grey-600 text-xs shrink-0">{x.at}</span></div>
                {x.ch.length ? (
                  <dl className="mt-3 pt-3 border-t border-primary-100 grid gap-2">
                    {x.ch.map(([l, a, b], j) => (
                      <div key={j} className="grid grid-cols-[200px_1fr] gap-4"><dt className="text-grey-600">{l}</dt><dd className="bk-wrap">{a ? <><span className="text-grey-600">{a}</span> <span aria-label="to">→</span> </> : null}<span className="font-medium">{b || 'Empty'}</span></dd></div>
                    ))}
                  </dl>
                ) : null}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="card !rounded-xl">
          <div className="py-14 flex flex-col items-center gap-2 text-center"><div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center"><Icon name="v:note" size={24} color="var(--c-primary-1000)" /></div>
            <div className="text-base font-semibold text-grey-1000">No activity yet</div><div className="text-sm text-grey-600">Changes to bank accounts and e-wallets appear here, with the value before and after.</div></div>
        </div>
      )}
    </>
  );
}
