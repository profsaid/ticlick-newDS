import type { School } from '../_shared/saData';
import { COUNTRIES } from '../_shared/saData';
import '../_shared/sa-base.css';
import './MapCard.css';

export interface MapCardProps {
  /** School whose location is shown. */
  school: Pick<School, 'name' | 'city' | 'country'>;
  /** Selected campus; `All` or empty shows the city. */
  campus?: string;
}

/** Illustrated map with a purple pin, the campus name and an "Open in Maps" link (`MapCard`). */
export function MapCard({ school, campus }: MapCardProps) {
  const q = encodeURIComponent((campus && campus !== 'All' ? campus + ' ' : '') + school.name + ' ' + school.city);
  return (
    <div className="sa-root mapcard">
      <svg viewBox="0 0 600 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="600" height="200" fill="var(--c-app-bg)" />
        <path d="M0 140 C120 120 180 170 300 150 S480 110 600 130 L600 200 L0 200Z" fill="var(--c-blue-100)" />
        <g stroke="var(--c-white)" strokeWidth="10" fill="none"><path d="M-10 60 L620 90" /><path d="M180 -10 L240 210" /><path d="M420 -10 L380 210" /></g>
        <g stroke="var(--c-white)" strokeWidth="4" fill="none" opacity=".9"><path d="M0 30 L600 20" /><path d="M80 0 L60 200" /><path d="M520 0 L560 200" /><path d="M300 0 L320 120" /></g>
        <rect x="250" y="40" width="70" height="40" rx="4" fill="var(--c-green-100)" />
        <rect x="440" y="100" width="60" height="30" rx="4" fill="var(--c-green-100)" />
      </svg>
      <span className="pin">
        <svg width="27" height="40" viewBox="0 0 27 40" fill="none" aria-hidden="true">
          <ellipse cx="13.5" cy="37" rx="5" ry="2" fill="var(--c-black)" opacity=".25" />
          <path d="M13.5 0C6 0 0 6 0 13.4 0 23.5 13.5 36 13.5 36S27 23.5 27 13.4C27 6 21 0 13.5 0Z" fill="var(--c-primary-1000)" />
          <circle cx="13.5" cy="13.4" r="5" fill="var(--c-white)" />
        </svg>
      </span>
      <div className="maplbl">
        <span className="col">
          <b>{campus && campus !== 'All' ? campus + ' campus' : school.city}</b>
          <span className="mut">{school.city}, {COUNTRIES[school.country].name}</span>
        </span>
        <a className="btn btn-w h-10 px-4 !text-sm" href={'https://www.google.com/maps/search/?api=1&query=' + q} target="_blank" rel="noopener noreferrer">Open in Maps</a>
      </div>
    </div>
  );
}
