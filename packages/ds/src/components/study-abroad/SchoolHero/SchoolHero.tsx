import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Tag } from '@/components/atoms/Tag';
import { SaFlag } from '../_shared/SaFlag';
import { SaIcon } from '../_shared/SaIcon';
import { SaLogo } from '../_shared/SaLogo';
import coverImg from '../_shared/assets/cover.webp';
import { COUNTRIES, type School } from '../_shared/saData';
import '../_shared/sa-base.css';
import './SchoolHero.css';

const COVERS: Record<string, string> = { cover: coverImg };

export interface SchoolHeroProps {
  /** School shown. A school with `cover` draws its photo, any other a plain tinted band. */
  school: School;
  /** Called by the warning button ("Report incorrect info"). */
  onReport?: () => void;
  /** Content under the card, e.g. the "not in your catalog" notice. */
  children?: ReactNode;
}

/** School header: cover photo, logo, name, location and accreditation / ranking / recognition tags (`ScreenSchool` header). */
export function SchoolHero({ school: sch, onReport, children }: SchoolHeroProps) {
  return (
    <div className="sa-root">
      <div className="ihead">
        <div className={clsx('cover', !sch.cover && 'gen')} style={sch.cover ? { backgroundImage: 'url(' + COVERS[sch.cover] + ')' } : undefined} />
        <div className="idn">
          <span className="tumbox"><SaLogo school={sch} size={52} /></span>
          <div className="col g6 f1 minw0">
            <h1 className="sname">{sch.name}</h1>
            <div className="row g8 wrap">
              <span className="mt row g4">
                <SaIcon name="bold/location" size={16} color="var(--c-grey-600)" />
                {sch.city}, {COUNTRIES[sch.country].name} <SaFlag code={sch.country} size={16} />
              </span>
              <Tag tone="green-dark" size="xs" className="!text-xs !px-2">{sch.accreditation}</Tag>
              {sch.ranking && <Tag tone="grey" size="xs" className="!text-xs !px-2">{sch.ranking}</Tag>}
              {sch.recognised && <Tag tone="green-dark" size="xs" className="!text-xs !px-2">✓ Recognised in Egypt</Tag>}
            </div>
          </div>
          <button type="button" aria-label="Report incorrect info" className="repbtn w-12 h-12 inline-flex items-center justify-center rounded-xl border border-primary-200" onClick={onReport}><SaIcon name="outline/danger" size={24} /></button>
        </div>
      </div>
      {children}
    </div>
  );
}
