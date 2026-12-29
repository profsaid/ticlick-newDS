/** Ring colour per application status (prototype `APP_HEX`), as colour tokens. */
export const APP_STATUS_COLORS: Record<string, string> = {
  'Waiting screening': 'var(--c-grey-600)',
  'In progress': 'var(--c-primary-1000)',
  'Under review': 'var(--raw-ff5a1f)',
  Returned: 'var(--c-red-600)',
  'Approved by partner': 'var(--raw-1c64f2)',
  'Returned to partner': 'var(--c-yellow-600)',
  Approved: 'var(--c-green-500)',
  Withdraw: 'var(--c-red-600)',
  Archive: 'var(--c-grey-600)',
};

export interface ProgressRingProps {
  /** 0–100. Drawn as the arc and as the number in the middle. */
  percent: number;
  /** Arc colour, a CSS colour. Use one of `APP_STATUS_COLORS` for a status colour. Default primary. */
  color?: string;
}

const R = 12;
const C = 2 * Math.PI * R;

/** 30 px ring with the percentage inside, shown beside the application status (prototype `appRing`, `.app-ring`). */
export function ProgressRing({ percent, color = 'var(--c-primary-1000)' }: ProgressRingProps) {
  return (
    <span className="app-ring inline-block" aria-hidden="true">
      <svg width="30" height="30" viewBox="0 0 30 30">
        <circle cx="15" cy="15" r={R} fill="none" stroke="var(--raw-ede9f5)" strokeWidth="3" />
        <circle
          cx="15" cy="15" r={R} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"
          strokeDasharray={`${((C * percent) / 100).toFixed(1)} ${C.toFixed(1)}`}
          style={{ transform: 'rotate(-90deg)', transformOrigin: '15px 15px', transformBox: 'view-box' }}
        />
      </svg>
      <b>{percent}</b>
    </span>
  );
}
