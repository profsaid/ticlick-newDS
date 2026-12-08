import { clsx } from 'clsx';
import { useState } from 'react';
import { SaIcon } from '../_shared/SaIcon';
import { fmtDate, freshness } from '../_shared/saData';
import '../_shared/sa-base.css';
import './FreshnessTag.css';

export interface FreshnessTagProps {
  /** ISO date the information was last verified. Colour: fresh up to 90 days, "check soon" up to 200, then outdated. */
  date: string;
  /** Replaces the default "Fresh: 12 Sep 2026" wording. */
  label?: string;
  className?: string;
}

/** Dot + date that says how recent a program's or school's data is (`Fresh`). */
export function FreshnessTag({ date, label, className }: FreshnessTagProps) {
  const f = freshness(date);
  return (
    <span className={clsx('sa-root fresh', f.k !== 'f' && f.k, className)} title={'Last verified ' + fmtDate(date)}>
      <i />
      {label || f.label}
    </span>
  );
}

export interface FreshnessBarProps {
  /** ISO date of the last verification. */
  date: string;
  /** Text after the dot; default "Verified by Ticlick data team". */
  label?: string;
  /** Called by "Report incorrect info" (the app opens its report dialog). */
  onReport?: () => void;
}

/** Row under a school / program header: freshness + who verified + "Report incorrect info" (`FreshBar`). */
export function FreshnessBar({ date, label, onReport }: FreshnessBarProps) {
  const [r, setR] = useState(false);
  return (
    <div className="sa-root fbar">
      <span className="row g8 wrap">
        <FreshnessTag date={date} label={'Last verified ' + fmtDate(date)} />
        <span>·</span>
        <span>{label || 'Verified by Ticlick data team'}</span>
      </span>
      <button type="button" className="row g6 mutbtn" aria-pressed={r} onClick={() => { setR(true); onReport?.(); }}>
        <SaIcon name="outline/danger" size={16} />
        Report incorrect info
      </button>
    </div>
  );
}
