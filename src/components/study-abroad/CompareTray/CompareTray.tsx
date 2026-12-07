import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import type { School } from '../_shared/saData';
import '../_shared/sa-base.css';
import './CompareTray.css';

export interface CompareTrayProps {
  /** `proposal` = the proposal tray (Build Proposal) · `compare` = the compare tray (up to 3). */
  kind: 'proposal' | 'compare';
  /** Number of programs picked. */
  count: number;
  /** First picked program: its name and school (shown as a chip). */
  first: { name: string; school: Pick<School, 'id' | 'name' | 'short' | 'logo'> };
  /** Name of the student the proposal is for ("Proposal to Omar Hassan · 2"). */
  leadName?: string;
  /** Removes the first program. */
  onRemoveFirst?: () => void;
  /** "Clear Selection". */
  onClear?: () => void;
  /** "Compare" button. */
  onCompare?: () => void;
  /** "Build Proposal" button (proposal tray). */
  onBuild?: () => void;
}

/** Dark bar fixed to the bottom of the finder with the programs picked for a proposal or a comparison (`Tray`). */
export function CompareTray({ kind, count, first, leadName, onRemoveFirst, onClear, onCompare, onBuild }: CompareTrayProps) {
  const proposal = kind === 'proposal';
  return (
    <div className="sa-root tray" role="region" aria-label={proposal ? 'Proposal tray' : 'Compare tray'}>
      <div className="row g12 f1 wrap">
        <span className="tt">
          <SaIcon name={proposal ? 'bold/document-text' : 'bold/pause'} size={24} color="var(--c-white)" />
          {proposal ? (leadName ? 'Proposal to ' + leadName + ' · ' : 'Proposal · ') + count : <>Compare · {count}<span className="t12 op7">/ 3</span></>}
        </span>
        <span className="sa-chip">
          <SaLogo school={first.school} size={24} />
          <span className="ell">{first.name}</span>
          <button type="button" onClick={onRemoveFirst} aria-label={'Remove ' + first.name}><SaIcon name="outline/add" size={20} className="rot45" /></button>
        </span>
        {count > 1 && <span className="sa-chip tnum">+{count - 1}</span>}
      </div>
      <button type="button" className="btn-dark row g4" onClick={onClear}><SaIcon name="outline/add" size={20} className="rot45" />Clear Selection</button>
      {proposal ? (
        <>
          <button type="button" className="btn-dark" disabled={count < 2} onClick={onCompare}>Compare{count > 1 ? ' (' + Math.min(3, count) + ')' : ''}</button>
          <button type="button" className="btn-light" onClick={onBuild}>Build Proposal</button>
        </>
      ) : (
        <button type="button" className="btn-light" disabled={count < 2} onClick={onCompare}>Compare ({count})</button>
      )}
    </div>
  );
}
