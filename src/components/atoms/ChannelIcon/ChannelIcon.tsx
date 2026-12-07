import { Icon } from '@/components/atoms/Icon';

export type Channel = 'WhatsApp' | 'SMS' | 'Email' | 'Call' | 'Facebook' | 'Instagram';

export interface ChannelIconProps {
  /** Channel. `brand` supports WhatsApp, Facebook, Instagram, Email; `glyph` supports WhatsApp, Call, SMS (any other name draws the SMS glyph, as in the prototype). */
  channel: Channel;
  /** `brand` = coloured logo of the Omni Channel inbox and chat (`chIcon`) · `glyph` = small 12 px line icon inside a follow-up chip (`chIco`). */
  variant?: 'brand' | 'glyph';
  /** Size in px. Prototype: brand 16 / 20 / 24, glyph 12. */
  size?: number;
}

/** Messaging-channel icon (prototype `chIcon` and `chIco`). */
export function ChannelIcon({ channel, variant = 'brand', size }: ChannelIconProps) {
  if (variant === 'glyph') {
    const s = size ?? 12;
    if (channel === 'WhatsApp') {
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 20l1.3-3.8A8 8 0 1 1 8 19z" />
        </svg>
      );
    }
    // vx icons carry no stroke of their own in the registry; the prototype's vx() draws them with stroke=currentColor.
    return <Icon name={channel === 'Call' ? 'vx:call' : 'vx:sms'} size={s} className="[stroke:currentColor]" />;
  }
  const s = size ?? 18;
  if (channel === 'Email') {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="var(--c-primary-1000)" />
        <path d="M7 8.5h10v7H7z" fill="none" stroke="var(--c-white)" strokeWidth="1.4" />
        <path d="M7 9l5 3.5L17 9" fill="none" stroke="var(--c-white)" strokeWidth="1.4" />
      </svg>
    );
  }
  return <Icon name={`fg:${channel}`} size={s} />;
}
