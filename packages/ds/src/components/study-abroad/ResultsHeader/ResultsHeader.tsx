import type { ReactNode } from 'react';
import '../_shared/sa-base.css';
import '../_shared/sa-app.css';

export interface ResultsHeaderProps {
  /** "380 programs at 100 institutions". */
  title: string;
  /** Grey line: "Your agency catalog only · 3 meet requirements · 5 close". */
  subtitle: string;
  /** Right side: the Sort select (and the Filters button on narrow screens). */
  children?: ReactNode;
}

/** Heading of the results list with the count of programs and institutions and the sort control (`ScreenFinder`). */
export function ResultsHeader({ title, subtitle, children }: ResultsHeaderProps) {
  return (
    <div className="sa-root row g12 jsb wrap">
      <div className="col"><span className="tnum t16 b6 c1000" aria-live="polite">{title}</span><span className="tnum mut">{subtitle}</span></div>
      <div className="row g8">{children}</div>
    </div>
  );
}
