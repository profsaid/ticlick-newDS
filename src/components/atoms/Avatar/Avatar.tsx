import { clsx } from 'clsx';
import { AV_PHOTO } from './avatarPhotos';

export { AV_PHOTO };

/** Initials tones, picked by the sum of the name's character codes (prototype `AV_TONES`). */
export const AV_TONES = [
  'bg-primary-100 text-primary-1000',
  'bg-secondary-100 text-secondary-1100',
  'bg-teal-100 text-teal-700',
  'bg-pink-100 text-pink-700',
  'bg-blue-100 text-blue-700',
] as const;

/** First letters of the first two words, upper-case (prototype `inits`). */
export const inits = (name: string): string =>
  String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();

/** First letters of the first two space-separated words, as drawn inside the avatar circle. */
const letters = (name: string): string => name.split(' ').map((x) => x[0]).slice(0, 2).join('');

export interface AvatarProps {
  /** Person's full name. Drives the initials and the tone. */
  name?: string;
  /** Diameter in px. The prototype uses 20 (cells), 22 (cards), 24, 32 (rows). Font size = 40 % of it, min 9 px. */
  size?: number;
  /** Photo URL. When omitted the photo registered for `name` in `AV_PHOTO` is used, otherwise initials. */
  src?: string;
  className?: string;
}

/** Round avatar: photo when one exists, otherwise initials on one of five tones (prototype `avatar(name, size)`). */
export function Avatar({ name = '', size = 20, src, className }: AvatarProps) {
  const n = String(name || '');
  const photo = src ?? AV_PHOTO[n];
  if (photo) {
    return <img src={photo} alt="" className={clsx('rounded-full object-cover shrink-0', className)} style={{ width: size, height: size }} />;
  }
  const tone = AV_TONES[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_TONES.length];
  return (
    <span
      className={clsx('inline-flex items-center justify-center rounded-full font-semibold shrink-0', tone, className)}
      style={{ width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.4)) }}
    >
      {letters(n)}
    </span>
  );
}

export interface NameAvatarProps {
  /** Person's full name. */
  name: string;
  className?: string;
}

/** Fixed 32 px primary-tone initials circle used in the Notes/Participants tables (prototype `npAv`). */
export function NameAvatar({ name, className }: NameAvatarProps) {
  return (
    <span className={clsx('w-8 h-8 rounded-full bg-primary-100 text-primary-1000 text-xs font-semibold inline-flex items-center justify-center shrink-0', className)}>
      {letters(name)}
    </span>
  );
}

export interface AssigneeAvatarProps {
  /** Assignee name. Empty or '—' renders the em dash. */
  name?: string;
  className?: string;
}

/** Avatar (20 px) followed by the truncated name (prototype `asgAv`). */
export function AssigneeAvatar({ name, className }: AssigneeAvatarProps) {
  if (!name || name === '—') return <>—</>;
  return (
    <span className={clsx('inline-flex items-center gap-1.5 max-w-full align-bottom', className)}>
      <Avatar name={name} size={20} />
      <span className="truncate">{name}</span>
    </span>
  );
}
