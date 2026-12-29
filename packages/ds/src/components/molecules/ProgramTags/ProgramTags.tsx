import { useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { Tooltip } from '@/components/atoms/Tooltip';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';

/** One enrolled program: one participant record per program. */
export interface ProgramTagItem {
  /** Record id. */
  id: string;
  /** Program name. */
  label: string;
  /** Tooltip in place of the label (the Study Abroad university tags: priority, major, school). */
  tip?: string;
}

export interface ProgramTagsProps {
  /** The enrolled programs, in order. */
  tabs: ProgramTagItem[];
  /** Id of the chosen program. It always stays visible. */
  currentId: string;
  /** How many tags show before "+n more". Default 4. */
  max?: number;
  /** A program was chosen (tag or "+n more" menu). */
  onSelect?: (id: string) => void;
  /** Open the "+n more" menu from the start (stories). */
  defaultMoreOpen?: boolean;
  /** "Lead" tag first (13 Dec): the person has a lead record. `selected` = the lead view is shown (no program tag is then chosen). */
  lead?: { selected: boolean; onSelect?: () => void };
  className?: string;
}

/**
 * Program tags at the top of the side profile (prototype `pvTabs`, `.pv-ptags`): a person enrolled in 2+ programs gets one tag per program,
 * up to 4 shown, the rest behind a searchable "+n more" menu; the chosen one always stays visible.
 */
export function ProgramTags({ tabs, currentId, max = 4, onSelect, defaultMoreOpen = false, lead, className }: ProgramTagsProps) {
  const [moreOpen, setMoreOpen] = useState(defaultMoreOpen);
  const [btn, setBtn] = useState<HTMLButtonElement | null>(null);
  if (!tabs.length && !lead) return null;
  let vis = tabs.slice(0, max);
  let rest = tabs.slice(max);
  const sel = rest.find((t) => t.id === currentId);
  if (sel) {
    rest = [...rest.filter((t) => t !== sel), vis[max - 1]];
    vis = [...vis.slice(0, max - 1), sel];
  }
  return (
    <div data-v1="" className={clsx('pv-ptags', className)} role="tablist" aria-label={lead ? 'Lead and enrolled programs' : 'Enrolled programs'}>
      {lead ? (
        <button type="button" role="tab" aria-selected={lead.selected} className={clsx('pv-ptag', lead.selected && 'on')} data-tico="1" onClick={lead.onSelect}>
          <Icon name="vx:profile-2user" size={16} color="currentColor" /><span className="truncate">Lead</span>
        </button>
      ) : null}
      {vis.map((t) => {
        const on = !lead?.selected && t.id === currentId;
        const tag = (
          <button key={t.id} type="button" role="tab" aria-selected={on} className={clsx('pv-ptag', on && 'on')} data-tico="1" onClick={() => onSelect?.(t.id)}>
            <span className="truncate">{t.label}</span>
          </button>
        );
        return t.tip || t.label.length > 20 ? <Tooltip key={t.id} content={t.tip ?? t.label}>{tag}</Tooltip> : tag;
      })}
      {rest.length ? (
        <>
          <button ref={setBtn} type="button" className="pv-ptag more" data-tico="1" aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>
            +{rest.length} more<Icon name="v:chevD" size={14} />
          </button>
          {moreOpen && btn ? (
            <DropdownMenu
              data-v1=""
              anchor={btn}
              items={rest.map((x) => x.label)}
              search
              field="programs"
              onPick={(label) => { const x = rest.find((y) => y.label === label); if (x) onSelect?.(x.id); }}
              onClose={() => setMoreOpen(false)}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
