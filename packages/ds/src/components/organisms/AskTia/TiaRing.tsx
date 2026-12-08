import { clsx } from 'clsx';
import headImg from '@/components/study-abroad/_shared/assets/tia-head.webp';
import fullImg from '@/components/study-abroad/_shared/assets/tia-full.webp';

export interface TiaRingProps {
  /** The ring spins while Tia works (`.live`). */
  live?: boolean;
  /** The orange pulse while Tia reads her reply aloud (`.speak`). */
  speak?: boolean;
}

/** Tia's head inside the purple / orange ring, 32 px (`.tx-ring`), in front of every reply and in the daily peek. The 3D head is not ported yet: the head image is used (gap batch-10). */
export function TiaRing({ live, speak }: TiaRingProps) {
  return (
    <span className={clsx('tx-ring', live && 'live', speak && 'speak')}>
      <span><img src={headImg} alt="" draggable={false} /></span>
    </span>
  );
}

/** The 160 px Tia of the greeting (`.tx-hero`). The interactive 3D avatar is not ported yet: the full-body image is used (gap batch-10). */
export function TiaHero({ enter = true }: { enter?: boolean }) {
  return (
    <div className={clsx('tx-hero', enter && 'tx-enter')} role="img" aria-label="Tia">
      <img src={fullImg} alt="" draggable={false} />
    </div>
  );
}
