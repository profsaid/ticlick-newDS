import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** One template of the start page. The numbers are what the template holds. */
export interface TemplateCardData {
  id: string;
  name: string;
  /** Your own template (has the ⋮ menu, "Saved <date>") or a ready-made one by Ticlick. */
  mine?: boolean;
  /** Line under the name: "Saved 29 Nov 2026" for your own, "Work and Travel · United States" for Ticlick's. */
  sub: string;
  /** Two-line description; empty shows "No description". */
  desc: string;
  /** Tooltip of the description (may have several lines). */
  tip?: string;
  stages: number;
  questions: number;
  documents: number;
  /** What the search looks in (name, description, program type, country), lower case not needed. */
  keywords: string;
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

export interface TemplateCardProps extends Omit<TemplateCardData, 'keywords'> {
  /** The ⋮ button of your own template (anchor for the Rename / Delete menu). */
  onMore?: (anchor: HTMLButtonElement) => void;
  onUse?: () => void;
}

/** A template of the program start page (prototype `card`): icon, name, line, description, counts, Use template. */
export function TemplateCard({ id, name, mine, sub, desc, tip, stages, questions, documents, onMore, onUse }: TemplateCardProps) {
  return (
    <div className="wcard p-4 flex flex-col min-h-[196px] hover:border-primary-300 transition" data-key={id} data-pt={id}>
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl bg-primary-100 inline-flex items-center justify-center shrink-0"><Icon name="vx:layer" size={20} color="var(--c-primary-1000)" /></span>
        <div className="flex-1 min-w-0">
          <div className="text-base font-semibold text-grey-1000 leading-snug line-clamp-2" title={name}>{name}</div>
          <div className="text-xs text-grey-600 mt-0.5 truncate">{sub}</div>
        </div>
        {mine ? (
          <button type="button" className="iconbtn !w-8 !h-8 !border-0" aria-haspopup="menu" aria-expanded="false" aria-label={`More actions for ${name}`} onClick={(e) => onMore?.(e.currentTarget)}><Icon name="v:kebab" size={18} /></button>
        ) : null}
      </div>
      <div className="text-sm text-grey-700 mt-3 line-clamp-2 min-h-[40px]" data-tip={tip || undefined}>{desc || 'No description'}</div>
      <div className="text-xs text-grey-600 mt-2">{plural(stages, 'stage')} · {plural(questions, 'question')} · {plural(documents, 'document')}</div>
      <div className="flex gap-2 mt-auto pt-4">
        <button type="button" className="btn btn-p h-10 px-4 flex-1 justify-center" onClick={onUse}>Use template</button>
      </div>
    </div>
  );
}

const Grid = ({ children }: { children: ReactNode }) => <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))' }}>{children}</div>;
const Head = ({ title, n }: { title: string; n?: number }) => (
  <div className="flex items-center gap-2 mt-8 mb-3">
    <h2 className="text-base font-semibold text-grey-1000">{title}</h2>
    {n != null ? <span className="pill !h-6 !px-2.5 !text-xs bg-primary-100 text-primary-1000">{n}</span> : null}
  </div>
);

export interface ProgramTemplatesProps {
  /** `loading` skeleton · `error` "Templates didn't load" with Try again · `ready` the lists. */
  status?: 'loading' | 'error' | 'ready';
  /** Every template (your own first, then Ticlick's). */
  templates: TemplateCardData[];
  /** Search text. The search field shows when there are more than 5 templates. */
  query?: string;
  onQuery?: (q: string) => void;
  onBlank?: () => void;
  onRetry?: () => void;
  onClearSearch?: () => void;
  onMore?: (t: TemplateCardData, anchor: HTMLButtonElement) => void;
  onUse?: (t: TemplateCardData) => void;
}

/** Body of the start page of a new program (`#create/start`, prototype `pgStart`): Blank program, My templates, Ticlick templates, search, and the loading / error / no templates / no results states. */
export function ProgramTemplates({ status = 'ready', templates, query = '', onQuery, onBlank, onRetry, onClearSearch, onMore, onUse }: ProgramTemplatesProps) {
  const k = query.trim().toLowerCase();
  const hit = templates.filter((t) => !k || `${t.name} ${t.keywords}`.toLowerCase().includes(k));
  const mine = hit.filter((t) => t.mine);
  const tc = hit.filter((t) => !t.mine);
  const card = (t: TemplateCardData) => (
    <TemplateCard key={t.id} {...t} onMore={(a) => onMore?.(t, a)} onUse={() => onUse?.(t)} />
  );
  let b: ReactNode;
  if (status === 'loading') {
    b = (
      <div aria-busy="true" aria-label="Loading templates" className="mt-8">
        <div className="skel h-5 w-40 mb-3" />
        <Grid>{[0, 1, 2].map((n) => (
          <div key={n} className="wcard p-4 min-h-[196px]">
            <div className="flex gap-3"><span className="skel w-10 h-10" /><div className="flex-1"><div className="skel h-4 w-2/3" /><div className="skel h-3 w-1/3 mt-2" /></div></div>
            <div className="skel h-3 w-full mt-5" /><div className="skel h-3 w-1/2 mt-2" />
          </div>
        ))}</Grid>
      </div>
    );
  } else if (status === 'error') {
    b = (
      <div className="wcard mt-8 py-12 flex flex-col items-center gap-2 text-center" role="alert">
        <span className="w-14 h-14 rounded-full bg-red-50 inline-flex items-center justify-center"><Icon name="v:info" size={24} color="var(--c-red-600)" /></span>
        <div className="font-semibold text-grey-1000">Templates didn't load</div>
        <div className="text-sm text-grey-600">You can try again, or start from a blank program.</div>
        <button type="button" className="btn btn-w h-10 px-4 mt-2" onClick={onRetry}>Try again</button>
      </div>
    );
  } else if (!templates.length) {
    b = (
      <div className="wcard mt-8 py-12 flex flex-col items-center gap-2 text-center">
        <span className="w-14 h-14 rounded-full bg-primary-100 inline-flex items-center justify-center"><Icon name="vx:layer" size={24} color="var(--c-primary-1000)" /></span>
        <div className="font-semibold text-grey-1000">No templates yet</div>
        <div className="text-sm text-grey-600 max-w-[420px]">Start from a blank program. Then use "Save as template" to reuse it next time.</div>
      </div>
    );
  } else if (!hit.length) {
    b = (
      <div className="wcard mt-8 py-12 flex flex-col items-center gap-2 text-center">
        <div className="font-semibold text-grey-1000">No templates match "{query}"</div>
        <button type="button" className="btn btn-w h-10 px-4 mt-2" onClick={onClearSearch}>Clear search</button>
      </div>
    );
  } else {
    b = (
      <>
        {mine.length || !k ? (
          <>
            <Head title="My templates" n={mine.length} />
            {mine.length ? <Grid>{mine.map(card)}</Grid> : <div className="rounded-xl border border-primary-100 bg-white px-4 py-5 text-sm text-grey-600">No templates of your own yet. Use "Save as template" on any program to add one here.</div>}
          </>
        ) : null}
        {tc.length ? <><Head title="Ticlick templates" n={tc.length} /><Grid>{tc.map(card)}</Grid></> : null}
      </>
    );
  }
  return (
    <div className="p-6 pb-10 max-w-[1240px] mx-auto">
      <div className="flex items-end justify-between gap-4 flex-wrap mb-5">
        <div>
          <div className="text-lg font-semibold text-grey-1000">How do you want to start?</div>
          <div className="text-sm text-grey-600 mt-0.5">Pick a template to fill in the steps for you, or start from a blank program.</div>
        </div>
        {status === 'ready' && templates.length > 5 ? (
          <label className="h-10 w-[280px] rounded-xl border border-primary-200 bg-white flex items-center gap-2 px-3 text-grey-600 focus-within:border-primary-1000">
            <Icon name="v:search" size={16} />
            <input data-ptq value={query} onChange={(e) => onQuery?.(e.target.value)} placeholder="Search templates" className="flex-1 min-w-0 bg-transparent outline-none text-sm text-grey-900" style={{ border: 0, padding: 0, boxShadow: 'none' }} aria-label="Search templates" />
          </label>
        ) : null}
      </div>
      {k ? null : (
        <Grid>
          <button type="button" className="dash p-4 flex flex-col items-center justify-center gap-2 text-center min-h-[196px] w-full hover:!border-primary-1000" data-key="pt-blank" onClick={onBlank}>
            <span className="w-12 h-12 rounded-full bg-white border border-primary-200 inline-flex items-center justify-center"><Icon name="v:plus" size={22} color="var(--c-primary-1000)" /></span>
            <span className="text-base font-semibold text-grey-1000">Blank program</span>
            <span className="text-sm text-grey-600 font-normal">Set up everything yourself, step by step.</span>
          </button>
        </Grid>
      )}
      {b}
    </div>
  );
}

/* ---------------------------------------------------------------- save / edit */

export interface SaveTemplateFormProps {
  /** Template name (controlled). */
  name: string;
  /** Description (optional, 200 characters). */
  about: string;
  /** Red line under the name ("Enter a template name", "You already have a template with this name"). */
  error?: string;
  onName?: (v: string) => void;
  onAbout?: (v: string) => void;
  /** Enter in the name field. */
  onEnter?: () => void;
}

/** Body of the "Save as template" / "Edit template" dialog (prototype `ask`): name with its error, and a description. */
export function SaveTemplateForm({ name, about, error, onName, onAbout, onEnter }: SaveTemplateFormProps) {
  return (
    <>
      <label className="block text-sm font-medium text-grey-1000">
        Template name
        <input
          id="pt-n"
          className={clsx('inp mt-1.5', error && '!border-red-600')}
          maxLength={60}
          value={name}
          placeholder="e.g. Summer program"
          autoFocus
          autoComplete="off"
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => onName?.(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter?.(); } }}
        />
      </label>
      <div className="text-xs text-red-600 mt-1.5" role="alert" hidden={!error}>{error}</div>
      <label className="block text-sm font-medium text-grey-1000 mt-4">
        <span className="flex items-center justify-between">Description <span className="text-xs font-normal text-grey-600">Optional · {200 - about.length} left</span></span>
        <textarea className="inp mt-1.5 resize-none" rows={3} maxLength={200} placeholder="e.g. Our summer program in the US with 3 installments" value={about} onChange={(e) => onAbout?.(e.target.value)} />
      </label>
    </>
  );
}
