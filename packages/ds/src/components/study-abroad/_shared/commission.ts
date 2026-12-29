/** The commission part of a school agreement: one value for each year (`rate` stays the Year 1 value). */
export interface CommissionTerms { comm?: string; rate?: string; yrs?: string[] }

export const commissionYears = (a?: CommissionTerms): string[] => (!a || a.comm === 'None' ? [] : a.yrs?.length ? a.yrs : [a.rate ?? '']);

/** "15% of tuition fee · 1 year", "1500 EUR · 2 years", "No commission" or "—" (prototype `commText`). */
export function commissionText(a: CommissionTerms | undefined, currency: string): string {
  if (!a) return '—';
  if (a.comm === 'None') return 'No commission';
  const y = commissionYears(a).filter((v) => v !== '');
  if (!y.length) return '—';
  return `${y.map((v) => (a.comm === 'Percentage' ? `${v}%` : `${v} ${currency}`)).join(' · ')}${a.comm === 'Percentage' ? ' of tuition fee' : ''} · ${y.length}${y.length > 1 ? ' years' : ' year'}`;
}
