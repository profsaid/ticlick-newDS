import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Icon } from '@/components/atoms/Icon';
import { ProfileTabs } from '@/components/molecules/ProfileTabs';
import { StagePipeline } from '@/components/molecules/StagePipeline';

export interface ProfileHeaderProps {
  /** Banner above the header (archived notice). */
  banner?: ReactNode;
  /** Tags at the top of the header card (13 Dec, prototype `ppTags`: "Lead" + the enrolled programs, `ProgramTags className="pp-ptags"`). */
  tags?: ReactNode;
  /** Shown at the top of the status card block, above the stage card (prototype `wdBanPage`: the withdrawal request banner, `WithdrawalBanner`). */
  statusBanner?: ReactNode;
  /** Label of the back button, e.g. `Back to Leads`. */
  backLabel: string;
  onBack?: () => void;
  /** Avatar: default is the 64 px initials circle of `name`. */
  avatar?: ReactNode;
  /** Used for the default avatar. */
  avatarName?: string;
  /** The name line (name, code, copy button). */
  name: ReactNode;
  /** The grey line under the name (header dropdowns separated by a dot). */
  sub?: ReactNode;
  /** Right side of the header: actions and channel buttons. */
  right?: ReactNode;
  /** Extra space above the status card (lead profile). */
  gap?: boolean;
  /** Small label left of the status, e.g. `Current Status`. */
  statusLabel: string;
  /** The current status; the status dropdown trigger renders it. */
  status: string;
  onStatusClick?: () => void;
  /** Right end of the status line (Assigned to …). */
  assigned?: ReactNode;
  /** Pipeline stages and the index of the current one. */
  stages: string[];
  current: number;
  onStage?: (index: number) => void;
  /** Info row under the pipeline inside the status card. */
  info?: ReactNode;
  /** Tab names, the selected one and the icon map. */
  tabs: string[];
  tab: string;
  onTab?: (tab: string) => void;
  tabIcons?: Record<string, string>;
  /** Tab body. */
  children?: ReactNode;
  className?: string;
}

/**
 * Profile page shell (prototype `profShell`): back button + avatar + name line + actions, a status card with the stage pipeline,
 * the tab strip (`ptabs-f`) and the tab body (`prof-body`). Lead, participant and student profiles all use it.
 */
export function ProfileHeader({ banner, statusBanner, tags, backLabel, onBack, avatar, avatarName, name, sub, right, gap, statusLabel, status, onStatusClick, assigned, stages, current, onStage, info, tabs, tab, onTab, tabIcons, children, className }: ProfileHeaderProps) {
  return (
    <div className={clsx('bg-grey-50 min-h-full flex flex-col gap-1', className)}>
      {banner}
      <div className="bg-white">
        {tags}
        <div className="px-6 py-4 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <button type="button" className="w-10 h-10 rounded-full border border-primary-200 bg-white flex items-center justify-center text-grey-800 hover:bg-primary-50 shrink-0" aria-label={backLabel} title={backLabel} onClick={onBack}>
              <Icon name="vx:arrow-left" size={24} />
            </button>
            {avatar ?? <Avatar name={avatarName ?? ''} size={64} />}
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-2 text-base font-medium text-grey-800 leading-6">{name}</div>
              <div className="flex items-center gap-0.5 leading-[21px]">{sub}</div>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">{right}</div>
        </div>
        <div className={clsx('px-6 pb-4', gap ? 'pt-4' : 'pt-0')}>
          {statusBanner}
          <div className="rounded-xl border border-primary-200 p-4 flex flex-col gap-1">
            <div className="h-[27px] flex items-center gap-1 text-sm text-grey-600">
              {statusLabel}{' '}
              <button type="button" className="inline-flex items-center gap-1 font-medium text-grey-800 hover:text-primary-1000" aria-haspopup="menu" aria-expanded="false" onClick={onStatusClick}>
                {status}<Icon name="vx:arrow-square-down" size={16} />
              </button>
              {assigned}
            </div>
            <StagePipeline stages={stages} current={current} onSelect={onStage} aria-label={statusLabel} />
          </div>
          {info}
        </div>
      </div>
      <div className="bg-white flex-1">
        <ProfileTabs tabs={tabs} value={tab} onChange={onTab} icons={tabIcons} />
        <div className="px-6 py-4 prof-body">{children}</div>
      </div>
    </div>
  );
}
