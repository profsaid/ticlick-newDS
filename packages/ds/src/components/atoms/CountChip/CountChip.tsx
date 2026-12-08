import { Icon } from '@/components/atoms/Icon';
import { Tag, type TagTone } from '@/components/atoms/Tag';

export interface CountChipProps {
  /** The number shown. */
  count: number;
  /** Colour pair: the prototype uses `secondary` for Responses and `primary` for Partners. */
  tone?: TagTone;
  className?: string;
}

/** Large count pill with the people icon (prototype `cntC`, e.g. Responses / Partners in the programs tables). */
export function CountChip({ count, tone = 'primary', className }: CountChipProps) {
  return (
    <Tag size="lg" tone={tone} className={className}>
      {count} <Icon name="v:p2u" size={16} />
    </Tag>
  );
}
