import { PageFrame, type PageFrameProps } from '../PageFrame';
import { ProfileHeader, type ProfileHeaderProps } from '@/components/organisms/ProfileHeader';

export interface ProfilePageProps extends Omit<PageFrameProps, 'children'> {
  /** Everything `ProfileHeader` takes: header, status pipeline, tab strip and the tab body (`children`). */
  profile: ProfileHeaderProps;
}

/** Profile page (`profShell`): lead, participant and student profiles — header, status card with stage pipeline, tabs and tab body. */
export function ProfilePage({ profile, ...frame }: ProfilePageProps) {
  return (
    <PageFrame {...frame}>
      <ProfileHeader {...profile} />
    </PageFrame>
  );
}
