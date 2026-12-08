import '../_shared/sa-base.css';
import './StatBars.css';

export interface StatBarItem {
  /** Name of the discipline or level. */
  k: string;
  /** Number of programs. */
  n: number;
  /** Share in percent. */
  pct: number;
}

export interface StatBarsProps {
  /** Card title, e.g. "Top Disciplines". */
  title: string;
  /** One bar per item. */
  items: StatBarItem[];
}

/** Card with a title and one thin progress bar per discipline / level (`Bars`). */
export function StatBars({ title, items }: StatBarsProps) {
  return (
    <section className="sa-root card2 col g16">
      <h3 className="h18">{title}</h3>
      {items.map((i) => (
        <div key={i.k} className="col g8">
          <div className="row jsb">
            <span className="k14 cap">{i.k}</span>
            <span className="k14 tnum">({i.n}) {i.pct}%</span>
          </div>
          <div className="bar4" role="img" aria-label={i.k + ' ' + i.pct + '%'}>
            <i style={{ width: i.pct + '%' }} />
          </div>
        </div>
      ))}
    </section>
  );
}
