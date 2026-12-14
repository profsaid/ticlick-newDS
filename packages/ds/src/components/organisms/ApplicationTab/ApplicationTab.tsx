import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { ApplicationHead } from '@/components/molecules/ApplicationStatusCell';
import type { ApplicationHeadProps } from '@/components/molecules/ApplicationStatusCell';

/** One answer / field of a section. */
export interface ApplicationField {
  label: string;
  value?: ReactNode;
  /** Spans both columns (long answers). */
  wide?: boolean;
  /** Question is required: red asterisk after the label. */
  required?: boolean;
  /** Editor shown in place of the value while the section is in edit mode (`fields` layout, prototype `lpSection`). */
  edit?: ReactNode;
}
/** A collapsible section of the application. */
export interface ApplicationSection {
  key: string;
  title: string;
  fields: ApplicationField[];
  /** Expanded. Default true. */
  open?: boolean;
  /** Pill after the title (`Core Application`, `Program questions`): `review` layout. */
  tag?: string;
  /** Small count after the title (`11 questions`): `questions` layout. */
  count?: string;
  /** Edit mode (`fields` layout, lead profile): a "Done" button, two columns, the fields' editors. */
  editing?: boolean;
}
export interface ApplicationTabProps {
  /**
   * `fields` = Main / Personal Information sections, one column, edit + collapse buttons (`appSection`) ·
   * `questions` = the program's own application sections, two columns, count after the title (`wtAppTab`) ·
   * `review` = Study Abroad application: status pill, banner, sections and a side column (`saAppTab`).
   */
  layout?: 'fields' | 'questions' | 'review';
  sections: ApplicationSection[];
  /** `questions`: "11 sections · 140 questions". */
  summary?: string;
  /** `fields` and `questions`: what follows the title — `(n%)` · application code · status pill that opens the status menu (prototype `appHead`, v1.1.0). Same percent and code as the table's Application cell. Omit for no head. */
  head?: ApplicationHeadProps;
  /** `fields`: the lead profile's Application tab (`lpApplication` / `lpSection`) — title row without the head wrapper, grey Download button (40 px), 2 px under each label. */
  lead?: boolean;
  /** `fields` and `questions`: no title row — just the section cards (the participant profile's Main Info tab, `appSection` alone). */
  hideHeader?: boolean;
  /** `review`: status pill (already a `.pill`). */
  statusPill?: ReactNode;
  /** `review`: "Submitted 17 Nov 2026". */
  submitted?: string;
  /** `review`: decision banner above the title. */
  banner?: ReactNode;
  /** `review`: side column (Documents and School applications cards). */
  aside?: ReactNode;
  /** `review`: the sticky decision bar (`sa-dbar`). When set the tab gets bottom padding. */
  decisionBar?: ReactNode;
  onToggle?: (key: string, open: boolean) => void;
  onEditSection?: (key: string) => void;
  onDownload?: () => void;
  onMore?: () => void;
}

const Chev = ({ open, turn }: { open: boolean; turn: 'up' | 'down' }) => (
  <span style={{ display: 'inline-flex', transition: 'transform 200ms', transform: `rotate(${turn === 'up' ? (open ? 0 : 180) : open ? 0 : -90}deg)` }}><Icon name={turn === 'up' ? 'v:chevU' : 'v:chevD'} size={18} /></span>
);

/**
 * The Application tab of a profile. Three layouts of the prototype: `fields` (`exProfBody` / `appSection`), `questions` (`wtAppTab`, the program's own questions) and `review` (`saAppTab`, Study Abroad).
 * Sections collapse; the caller owns which are open.
 */
export function ApplicationTab({ layout = 'fields', lead, sections, summary, head, hideHeader, statusPill, submitted, banner, aside, decisionBar, onToggle, onEditSection, onDownload, onMore }: ApplicationTabProps) {
  const dl = <button type="button" className={lead ? 'btn btn-g !bg-grey-100 !text-secondary-1100 h-10 px-4' : clsx('btn btn-o px-4', layout === 'review' ? 'h-10' : 'h-12')} onClick={onDownload}>{layout === 'review' ? 'Download' : 'Download Application'}</button>;
  const more = <button type="button" className="iconbtn" aria-label="More" onClick={onMore}><Icon name="v:kebab" size={20} /></button>;
  const body = sections.map((s) => {
    const open = s.open !== false;
    if (layout === 'fields') {
      return (
        <div key={s.key} className="card !rounded-xl overflow-hidden mb-3">
          <div className="h-14 px-4 flex items-center justify-between">
            <h2 className="text-base font-medium text-grey-1000">{s.title}</h2>
            <div className="flex items-center gap-1">
              {s.editing
                ? <button type="button" className="btn btn-p h-9 px-4 !text-sm" onClick={() => onEditSection?.(s.key)}><Icon name="v:tick-circle" size={16} color="#fff" />Done</button>
                : <button type="button" className="p-1 rounded hover:bg-primary-100" aria-label={lead ? `Edit ${s.title}` : 'Edit'} title={lead ? 'Edit' : undefined} onClick={() => onEditSection?.(s.key)}><Icon name="v:edit" size={18} color="var(--c-grey-800)" /></button>}
              <button type="button" className="p-1 rounded hover:bg-primary-100" aria-expanded={open} aria-label="Toggle section" onClick={() => onToggle?.(s.key, !open)}><Chev open={open} turn="up" /></button>
            </div>
          </div>
          {open ? (
            <div className={clsx('px-4 pb-4 fade-in', s.editing ? 'grid grid-cols-2 gap-x-6 gap-y-3' : 'flex flex-col gap-3')}>
              {s.fields.map((f) => <div key={f.label} className="min-w-0"><div className={clsx('text-sm text-grey-600', lead && 'mb-0.5')}>{f.label}</div>{s.editing && f.edit ? <div className="lp-edit">{f.edit}</div> : <div className="text-sm font-medium text-grey-1000">{f.value || '—'}</div>}</div>)}
            </div>
          ) : null}
        </div>
      );
    }
    return (
      <section key={s.key} className="card !rounded-xl overflow-hidden mb-3" aria-label={s.title}>
        {layout === 'questions' ? (
          <button type="button" className="w-full h-14 px-4 flex items-center justify-between gap-3 text-left" aria-expanded={open} onClick={() => onToggle?.(s.key, !open)}>
            <span className="flex items-center gap-2 min-w-0"><span className="text-base font-medium text-grey-1000 truncate">{s.title}</span><span className="text-xs text-grey-500 shrink-0">{s.count}</span></span>
            <Chev open={open} turn="down" />
          </button>
        ) : (
          <div className="h-14 px-4 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 min-w-0"><span className="text-base font-medium text-grey-1000">{s.title}</span>{s.tag ? <span className="pill !h-6 !text-[11px] bg-primary-100 text-primary-1000">{s.tag}</span> : null}</span>
            <button type="button" className="p-1 rounded hover:bg-primary-100" aria-expanded={open} aria-label={`${open ? 'Collapse' : 'Expand'} ${s.title}`} onClick={() => onToggle?.(s.key, !open)}><Chev open={open} turn="down" /></button>
          </div>
        )}
        {open ? (
          <div className="px-4 pb-4 grid grid-cols-2 gap-x-6 gap-y-3 fade-in">
            {s.fields.map((f) => (
              <div key={f.label} className={clsx('min-w-0', (f.wide || (layout === 'review' && String(f.value ?? '').length > 60)) && 'col-span-2')}>
                <div className="text-sm text-grey-600" dir={layout === 'questions' ? 'auto' : undefined}>{f.label}{f.required ? <> <span className="text-red-600">*</span></> : null}</div>
                <div className={clsx('text-sm font-medium text-grey-1000', layout === 'questions' && 'break-words')} dir={layout === 'questions' ? 'auto' : undefined}>{f.value || '—'}</div>
              </div>
            ))}
          </div>
        ) : null}
      </section>
    );
  });
  const h2 = <h2 className="text-xl font-medium text-grey-1000">Application</h2>;
  const title = head ? <div className="flex items-center">{h2}<ApplicationHead {...head} /></div> : h2;
  if (layout === 'review') {
    return (
      <div className={decisionBar ? 'pb-24' : undefined}>
        {banner}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0"><h2 className="text-xl font-medium text-grey-1000">Application</h2>{statusPill}</div>
          <div className="flex items-center gap-2"><span className="text-sm text-grey-600 hidden lg:inline">Submitted {submitted ?? '—'}</span>{dl}</div>
        </div>
        <div className="grid gap-4" style={{ gridTemplateColumns: 'minmax(0,1fr) 360px' }}>
          <div className="min-w-0">{body}</div>
          <div className="flex flex-col gap-4 min-w-0">{aside}</div>
        </div>
        {decisionBar}
      </div>
    );
  }
  return (
    <>
      {hideHeader ? null : <div className="flex items-center justify-between mb-4">
        {layout === 'questions' ? <div className="flex items-center gap-3">{title}<span className="text-sm text-grey-600">{summary}</span></div> : title}
        <div className="flex items-center gap-2">{dl}{more}</div>
      </div>}
      {body}
    </>
  );
}
