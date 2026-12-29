// `ScreenCompare`: up to three programs side by side.
import { useState } from 'react';
import { CompareTable } from '@/components/study-abroad/CompareTable';
import { SaEmptyState } from '@/components/study-abroad/SaEmptyState';
import { SaIcon } from '@/components/study-abroad/_shared/SaIcon';
import { PROGRAM, SCHOOL, compareRows } from '@/components/study-abroad/_shared/saData';
import { effectiveStudent } from '../finder/logic';
import { act, useSaApp } from '../finder/store';
import { Crumbs, Toggle, copyText } from './saUi';

export function ComparePage() {
  const s = useSaApp();
  const ps = s.compare.map((id) => PROGRAM[id]).filter(Boolean);
  const lead = effectiveStudent(s.finder);
  const [diff, setDiff] = useState(false);
  const copy = () => copyText([['Programs', ...ps.map((p) => p.name + ' — ' + SCHOOL[p.schoolId].name)], ...compareRows(ps, lead).map((r) => [r.k, ...(r.elig ? r.elig.map((e) => e.label) : r.vals)])].map((r) => r.join('\t')).join('\n'), 'Comparison copied. Paste it into Excel, Docs or an email.');
  return (
    <div className="sa-screens">
      <div className="page soft col pb0">
        <Crumbs items={[{ label: 'Schools', to: 'finder' }, { label: 'Program Finder', to: 'finder' }, { label: 'Compare' }]} right={ps.length > 1 && <Toggle checked={diff} onChange={setDiff} tone="p" label="Show only difference" />} />
        {ps.length < 2 ? (
          <div className="card">
            <SaEmptyState compact icon="bold/pause" title="Pick at least two programs" text="Use “Compare” on program cards in Program Finder. You can compare up to three.">
              <button type="button" className="btn btn-primary" onClick={() => act.go('finder')}>Open Program Finder</button>
            </SaEmptyState>
          </div>
        ) : (
          <>
            <CompareTable programs={ps} student={lead} onlyDifferences={diff} onRemove={act.compare} />
            {!lead && <span className="mut">Tip: choose a lead in Program Finder to add an eligibility row.</span>}
          </>
        )}
        <div className="f1 minh80" />
      </div>
      <div className="wfoot">
        <button type="button" className="btn btn-ghost" onClick={() => act.go('finder')}><SaIcon name="outline/arrow-left" size={20} />Back to Finder</button>
        <div className="row g16 wrap je">
          <button type="button" className="btn btn-tint" disabled={ps.length < 2} onClick={copy}><SaIcon name="linear/copy" size={20} color="var(--c-primary-1000)" />Copy table</button>
          <button type="button" className="btn btn-primary" disabled={ps.length < 1} onClick={() => act.startDraft(s.compare)}>Build Proposal</button>
        </div>
      </div>
    </div>
  );
}
