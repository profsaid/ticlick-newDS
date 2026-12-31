import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { SaCheckbox as Checkbox } from '../_shared/SaCheckbox';
import { SaIcon } from '../_shared/SaIcon';
import { SaFlag } from '../_shared/SaFlag';
import { SchoolRow } from '../SchoolRow';
import { COUNTRIES, VISIBILITY, type School } from '../_shared/saData';
import '../_shared/sa-base.css';
import './VisibilityStep.css';

/** Icon of each visibility level. */
export const VIS_ICON: Record<string, string> = { 'CRM Only': 'outline/monitor', '+ Student App': 'outline/mobile', '+ Website': 'outline/global' };
const LEGEND: Record<string, string> = { 'CRM Only': 'Counsellors only', '+ Student App': 'Also in the student app', '+ Website': 'Also on your public website' };

export interface VisibilityRow { school: School; programCount: number; visibility: string }

export interface VisibilityStepProps {
  /** Countries that have selected schools, with how many (left column). */
  countries: { code: string; selected: number }[];
  /** Country whose schools are listed. */
  current: string;
  /** Schools of that country (or the search matches in all countries). */
  rows: VisibilityRow[];
  /** Ids of the ticked schools. */
  checked?: string[];
  /** Search text in "Search here". */
  query?: string;
  /** Value of the header select: one level, or `Mixed`. */
  headValue: string;
  /** Called when a school's checkbox, the header checkbox or a country card changes. */
  onToggleSchool?: (id: string) => void;
  onToggleAll?: (on: boolean) => void;
  onPickCountry?: (code: string) => void;
  /** Footer line ("12 schools · 3 agreements") and the Publish button are part of the wizard frame and not drawn here. */
  children?: ReactNode;
}

/** Step 4 of the catalog wizard: who can see each school (CRM only, + Student App, + Website), by country (`StepVisibility`). */
export function VisibilityStep({ countries, current, rows, checked = [], query = '', headValue, onToggleSchool, onToggleAll, onPickCountry, children }: VisibilityStepProps) {
  const all = rows.length > 0 && checked.length === rows.length;
  return (
    <div className="sa-root col g16">
      <div className="sa-card col g4"><h2 className="h20">Who can see each school ?</h2><span className="sub14 cap1st">Choose where each school appears. You can change this anytime from the Schools page.</span></div>
      <div className="vislegend">
        {VISIBILITY.map((v) => <span key={v} className="row g6"><SaIcon name={VIS_ICON[v]} size={18} /><b>{v}</b><span className="mut">{LEGEND[v]}</span></span>)}
      </div>
      <div className="split">
        <aside className="sa-card col g16 side-panel">
          <span className="sub14">{countries.length} Selected Countries</span>
          {countries.map((c) => (
            <button type="button" key={c.code} className={clsx('cc', c.code === current && 'on')} onClick={() => onPickCountry?.(c.code)}>
              <SaFlag code={c.code} />
              <span className="col f1"><span className="nm">{COUNTRIES[c.code].name}</span><span className="sb">{c.selected} Selected Schools</span></span>
              {c.code === current && <span className="tri" />}
            </button>
          ))}
        </aside>
        <div className="sa-card col g16 f1">
          <div className="sgrp w100 lsearch">
            <label className="si">
              <SaIcon name="Search" size={16} color="var(--c-grey-800)" />
              <input value={query} readOnly placeholder="Search here" aria-label="Search here" />
            </label>
            <div className="dd">
              <button type="button" className="fb"><SaIcon name="twotone/filter-search" size={24} color="var(--c-grey-800)" />Filter</button>
            </div>
          </div>
          <div className="row g8 wrap vishead">
            <label className="row g8">
              <Checkbox checked={all} onChange={(e) => onToggleAll?.(e.target.checked)} aria-label="Select all" />
              <span className="t14 b5">{checked.length ? checked.length + ' Selected' : 'Select and manage visibility'}</span>
            </label>
            <span className="f1" />
            <span className="row g8">
              <span className="mut">{checked.length ? 'Set for all selected' : 'Visible in (all)'}</span>
              <VisibilityPill value={headValue} />
              <span data-tip="Applies to every school selected in this list." className="mut"><SaIcon name="outline/info-circle" size={16} /></span>
            </span>
          </div>
          <div className="col g16">
            {!rows.length && <span className="mut">No schools match your search or filters.</span>}
            {rows.map((r) => (
              <SchoolRow key={r.school.id} school={r.school} programCount={r.programCount} checked={checked.includes(r.school.id)} onToggle={() => onToggleSchool?.(r.school.id)} right={<VisibilityPill value={r.visibility} />} />
            ))}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

/** Closed "visibility" select of a row (`Select variant="chip"`). */
export function VisibilityPill({ value }: { value: string }) {
  return (
    <div className="dd">
      <button type="button" className="vis-dd" role="combobox" aria-expanded={false} aria-haspopup="listbox">
        {VIS_ICON[value] && <SaIcon name={VIS_ICON[value]} size={20} />}{value}<SaIcon name="outline/arrow-down" size={16} />
      </button>
    </div>
  );
}
