import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms/Icon';

export interface PhoneLockProps {
  /** App the notification comes from. */
  app: string;
  title: ReactNode;
  children?: ReactNode;
}

/** Lock screen of a phone with one push notification (prototype `pushPhone`). */
export function PhoneLock({ app, title, children }: PhoneLockProps) {
  return (
    <div className="mx-auto w-[240px] h-[440px] rounded-[32px] border-[6px] border-grey-1000 bg-primary-200 overflow-hidden flex flex-col" data-phone>
      <div className="text-center pt-9 pb-7 text-grey-1000"><div className="text-[11px]">Tuesday, 12 January</div><div className="text-[40px] leading-tight font-medium">10:00</div></div>
      <div className="mx-2 rounded-2xl bg-white p-2.5 shadow-sm break-words">
        <div className="flex items-center gap-1.5 text-[10px] text-grey-600">
          <span className="w-4 h-4 rounded bg-primary-1000 text-white inline-flex items-center justify-center"><Icon name="vx:notification-bing" size={10} /></span>
          <span className="truncate">{app}</span><span className="ml-auto shrink-0">now</span>
        </div>
        <div className="text-[12px] font-semibold text-grey-1000 mt-1.5 leading-snug">{title}</div>
        <div className="text-[12px] text-grey-900 leading-snug mt-0.5">{children}</div>
      </div>
    </div>
  );
}
