import { SaFlag } from '../_shared/SaFlag';
import { SaIcon } from '../_shared/SaIcon';
import '../_shared/sa-base.css';
import './RecognitionTag.css';

export interface RecognitionTagProps {
  /** Whether the school is recognised in Egypt. When false nothing is drawn (as in the app). */
  recognised?: boolean;
}

/** Green chip "Recognised in Egypt" with the Egyptian flag (`RecTag`). */
export function RecognitionTag({ recognised = true }: RecognitionTagProps) {
  if (!recognised) return null;
  return (
    <span className="sa-root chipTag">
      <SaIcon name="bold/verify" size={20} />
      Recognised in Egypt <SaFlag code="EG" size={16} />
    </span>
  );
}
