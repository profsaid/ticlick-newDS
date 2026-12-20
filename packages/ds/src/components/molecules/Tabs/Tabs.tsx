import { useLayoutEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon, iconNames } from '@/components/atoms/Icon';

/** One tab of a `.tabrow`. */
export interface TabItem {
  /** Visible label (also the value when `value` is not given). */
  label: string;
  /** Optional unique value, defaults to `label`. */
  value?: string;
  /** Orange count after the label, no brackets (prototype `tabN`). Leave out for no count. */
  count?: number | string;
  /** Optional icon (`vx:` / `tc:` name, drawn at 18 px). The prototype adds these to module tabs only; stage tabs never have one (T-010). */
  icon?: string;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Tabs to render (`tabsRow`, `npTabs`, `leadTabs`, `schTabs`). */
  tabs: TabItem[];
  /** Value of the active tab. */
  value?: string;
  /** Called with the tab value when a tab is clicked. */
  onChange?: (value: string) => void;
  /** Extra content at the end of the row (the Follow-ups `fu-chips`, see PillTabs). */
  children?: ReactNode;
  /** Add the icon the prototype's `decorateTabs` gives a tab by its label (`TAB_ICO`) when the tab has none of its own. Default `true`.
   *  Turn off for stage tabs (`paxTab`, `trkStage`): they are the program's own stages and never carry an icon (T-010). */
  autoIcons?: boolean;
}

/** Prototype `TAB_ICO` (v1.2.0), in its order: the first rule whose icon exists wins. Label = tab text without its count, lower case. */
const TAB_ICO: Array<[RegExp, string]> = [
  [/^schools?$/, 'tc-schools-catalog'], [/^majors?$/, 'tc-course'], [/^leads?$/, 'tc-leads'], [/exchange programs/, 'tc-exchange-program'],
  [/study abroad programs/, 'tc-study-abroad-program'], [/universit/, 'tc-university'], [/^application|^applied$/, 'tc-application'],
  [/ticket/, 'tc-flight-ticket'], [/interview/, 'tc-embassy-interview'], [/^visa/, 'tc-visa'], [/travel|flight/, 'tc-flight-info'],
  [/^offer/, 'tc-offer-letter'], [/proposal/, 'tc-program-compare'], [/payment/, 'tc-tuition-fee'], [/placement/, 'tc-placement'],
  [/document/, 'tc-required-documents'], [/appointment/, 'tc-appointment'], [/resume|cv/, 'tc-cv'], [/shortlist/, 'tc-shortlist'],
  [/^stages?$/, 'tc-stages'], [/programs interested/, 'tc-program-catalog'], [/^profile$/, 'tc-student'],
  [/^schools?$|universit/, 'building'], [/^majors?$|programs interested|study abroad programs/, 'teacher'], [/^leads?$/, 'profile'],
  [/follow/, 'calendar-tick'], [/exchange programs/, 'global'], [/^profile$/, 'profile'], [/^application|^applied$/, 'task-square'],
  [/ticket/, 'ticket'], [/interview/, 'video'], [/^visa/, 'airplane-square'], [/travel|flight/, 'airplane'], [/^offer|proposal/, 'document-text'],
  [/payment/, 'wallet-money'], [/placement/, 'briefcase'], [/document/, 'document-upload'], [/activity|log/, 'clock'], [/appointment/, 'calendar'],
  [/resume|cv/, 'personalcard'], [/shortlist/, 'tick-square'], [/^stages?$/, 'layer'], [/^tasks?$/, 'task-square'], [/^all\b/, 'layer'],
  [/pending|in progress/, 'clock'], [/approved|accepted|enrolled|completed/, 'tick-square'], [/rejected|declined|closed/, 'close-circle'],
];
const HAS = new Set(iconNames);
const ref = (n: string) => (n.startsWith('tc-') ? `tc:${n.slice(3)}` : `vx:${n}`);

/** The icon `decorateTabs` adds to a tab with this label, or `undefined`. Labels that start with a digit get none. */
export function tabIcon(label: string): string | undefined {
  if (/^\d/.test(label.trim())) return undefined;
  const l = label.trim().replace(/\s*\(?\d+\)?\s*$/, '').toLowerCase();
  const hit = TAB_ICO.find(([re, n]) => re.test(l) && HAS.has(ref(n)));
  return hit && ref(hit[1]);
}

/** Page / card tab row (`.tabrow`): label + orange count, 64 px high, active tab has a 2 px primary underline. Scrolls horizontally when it overflows. */
export function Tabs({ tabs, value, onChange, children, autoIcons = true, className, ...rest }: TabsProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => glideTabRow(ref.current));
  return (
    <div ref={ref} className={clsx('tabrow', className)} role="tablist" {...rest}>
      {tabs.map((t) => {
        const v = t.value ?? t.label;
        const on = v === value;
        const icon = t.icon ?? (autoIcons ? tabIcon(t.label) : undefined);
        return (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={on}
            className={clsx(on && 'on', icon && 'has-tico')}
            data-tico={icon ? '1' : undefined}
            onClick={() => onChange?.(v)}
          >
            {icon && (
              <span className="tico">
                <Icon name={icon} size={18} />
              </span>
            )}
            {t.label}
            {t.count != null && t.count !== '' && (
              <>
                {' '}
                <span className="tab-n">{t.count}</span>
              </>
            )}
          </button>
        );
      })}
      {children}
    </div>
  );
}

/* 16 Dec (prototype `showSubs`, Saeed 12:09): the table page's tab row keeps its last sideways position across renders,
   then glides to the sub-tabs (`.pst-subs`) when they show, or to the active tab when it is cut off on the left. */
let tabX = 0;
const glued = new WeakSet<HTMLElement>();
function glideTabRow(row: HTMLDivElement | null) {
  if (!row || row !== document.querySelector('.tbl-page .tabrow')) return;
  if (!glued.has(row)) { glued.add(row); row.addEventListener('scroll', () => { tabX = row.scrollLeft; }, { passive: true }); }
  row.style.scrollBehavior = 'auto';
  row.scrollLeft = tabX;
  const rr = row.getBoundingClientRect();
  const s = row.querySelector('.pst-subs');
  let to = row.scrollLeft;
  if (s) {
    const sr = s.getBoundingClientRect();
    if (sr.right > rr.right - 8) to = row.scrollLeft + sr.right - rr.right + 16;
    else if (sr.left < rr.left) to = row.scrollLeft + sr.left - rr.left - 16;
  } else {
    const a = row.querySelector('[aria-selected="true"],.on,[aria-current="true"]');
    if (a) { const ar = a.getBoundingClientRect(); if (ar.left < rr.left) to = row.scrollLeft + ar.left - rr.left - 16; }
  }
  if (to !== row.scrollLeft) row.scrollTo({ left: to, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
