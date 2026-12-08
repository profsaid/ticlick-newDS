import headImg from '../_shared/assets/tia-head.webp';
import '../_shared/sa-base.css';
import './TiaPanel.css';

/** State of Tia's ring: it spins while she works and glows while she waits for the user. */
export type TiaState = 'idle' | 'thinking' | 'typing' | 'doing' | 'waiting' | 'success';

export interface TiaRingProps {
  /** Ring animation. */
  state?: TiaState;
  /** Diameter in px. */
  size?: number;
}

/** Round Tia head with the purple and orange ring (`.tia-ring`). */
export function TiaRing({ state = 'idle', size = 28 }: TiaRingProps) {
  return (
    <span className="tia-ring" data-state={state} style={{ width: size, height: size }}>
      <span className="tia-ring-in"><img src={headImg} alt="" /></span>
    </span>
  );
}

export interface TiaStatusProps {
  /** Ring state. */
  state?: TiaState;
  /** Text next to the ring. */
  label: string;
  /** Tone of the text: busy is greyed and breathing, warn is orange, ok is green. */
  tone?: 'busy' | 'warn' | 'ok' | 'normal';
  /** Show the animated dots after the label. */
  dots?: boolean;
}

/** Ring plus status text above each Tia message, e.g. "Thinking..." (`TiaStatusAvatar`). */
export function TiaStatus({ state = 'idle', label, tone = 'normal', dots }: TiaStatusProps) {
  return (
    <span className="tia-status">
      <TiaRing state={state} size={28} />
      <span className="tia-label" data-tone={tone === 'normal' ? undefined : tone}>{label}{dots && <span className="tia-dots"><i /><i /><i /></span>}</span>
    </span>
  );
}
