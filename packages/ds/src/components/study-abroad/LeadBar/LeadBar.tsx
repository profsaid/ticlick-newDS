import { Avatar } from '@/components/atoms/Avatar';
import { SaIcon } from '../_shared/SaIcon';
import '../_shared/sa-base.css';
import '../_shared/sa-app.css';

export interface LeadBarProps {
  /** Student the finder is searching for. */
  name: string;
  /** Title line. Default "Finding programs for <name>". */
  title?: string;
  /** Grey line under the title: degree, GPA, English test, budget, nationality joined with " · ". */
  info?: string;
  /** Called by the clear (×) button. */
  onClear?: () => void;
}

/** Bar under the search bar that says who the results are for and clears the student (`leadBar` of `ScreenFinder`). */
export function LeadBar({ name, title, info, onClear }: LeadBarProps) {
  return (
    <div className="sa-root lead">
      <Avatar name={name} size={32} />
      <div className="col f1"><span className="t16 b5 c1000">{title ?? 'Finding programs for ' + name}</span><span className="t14 leadsub">{info}</span></div>
      <button type="button" className="icbtn icbtn-plain" aria-label="Stop finding for this student" title="Clear student" onClick={onClear}><SaIcon name="outline/add" size={24} className="rot45" /></button>
    </div>
  );
}
