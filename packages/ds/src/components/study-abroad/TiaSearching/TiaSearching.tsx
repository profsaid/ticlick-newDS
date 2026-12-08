import { TiaRing } from '../TiaPanel/TiaRing';
import '../_shared/sa-base.css';
import './TiaSearching.css';

export interface TiaSearchingProps {
  /** Number of placeholder rows. The app draws 8. */
  rows?: number;
  /** Height in px. The app fits it to the window; stories give it a fixed one. */
  height?: number;
}

/** Results area while Tia is working: spinning ring, "Tia is searching for you..." and skeleton rows (`TiaSearching`). */
export function TiaSearching({ rows = 8, height }: TiaSearchingProps) {
  return (
    <div className="sa-root tk-searching" role="status" aria-live="polite" style={height ? { height } : undefined}>
      <div className="tk-sh">
        <TiaRing state="doing" size={48} />
        <div className="col">
          <span className="t16 b6 c1000">Tia is searching for you<i className="tk-dots"><b>.</b><b>.</b><b>.</b></i></span>
          <span className="mut t14">Answer Tia’s questions. Your best matches will show up here.</span>
        </div>
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="tk-skel" style={{ animationDelay: i * 120 + 'ms' }}>
          <span className="sk a" /><span className="col g8 f1"><span className="sk b" /><span className="sk c" /></span>
        </div>
      ))}
    </div>
  );
}
