import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Avatar } from '@/components/atoms/Avatar';
import { Banner } from '@/components/molecules/Banner';
import { Button } from '@/components/atoms/Button';
import { EmptyState } from '@/components/molecules/EmptyState';
import { IconButton } from '@/components/atoms/IconButton';
import { Tag, type TagTone } from '@/components/atoms/Tag';
import { SaIcon } from '../_shared/SaIcon';
import contactImg from '../_shared/assets/contact.webp';
import { addDays, COUNTRIES, daysFrom, fmtDate, TODAY, type School } from '../_shared/saData';
import '../_shared/sa-base.css';
import './SchoolAgreement.css';

export interface AgreementDoc { name: string; size: string; date: string }
/** One agreement as the app stores it. */
export interface Agreement {
  type: string; aggregator: string; status: string; start: string; end: string; rem: string; comm: string; rate: string; calc: string; term: string;
  docs: AgreementDoc[]; contact: { name: string; pos: string; email: string; phone: string }; terms: string; notes: string; updated: string | null;
}

export interface SchoolAgreementProps {
  /** The school's agreement; without one an empty state with "Add agreement" is shown. */
  agreement?: Agreement | null;
  /** School (its country gives the currency of a fixed commission). */
  school: Pick<School, 'id' | 'name' | 'short' | 'country'>;
  /** Called by "Add agreement" and by the edit pencil. */
  onEdit?: () => void;
  /** Called by the trash button of a document. */
  onDeleteDocument?: (index: number) => void;
  /** Called by "Upload File". */
  onUpload?: () => void;
}

const row = (k: string, v: ReactNode) => (
  <div className="lrow" key={k}><span className="k">{k}</span><span className="v row g8">{v}</span></div>
);
const STATUS_TONE: Record<string, TagTone> = { Active: 'green-dark', Expired: 'red' };

/** "Agreement" tab of a school: contract, commission, documents, contact, key terms and internal notes; agency-only (`SchoolAgreement`). */
export function SchoolAgreement({ agreement: a, school: sch, onEdit, onDeleteDocument, onUpload }: SchoolAgreementProps) {
  if (!a) {
    return (
      <div className="sa-root card">
        <EmptyState
          icon="v:lock"
          title="No agreement yet"
          description={'Record your contract and commission with ' + sch.short + '. Only your team can see it.'}
          actions={<Button iconLeft="v:add" onClick={onEdit}>Add agreement</Button>}
        />
      </div>
    );
  }
  const expired = !!a.end && daysFrom(a.end) < 0;
  const remDate = a.end ? fmtDate(addDays(a.end, -(parseInt(a.rem) || 60))) : null;
  return (
    <div className="sa-root twocol">
      <div className="col g16">
        <Banner tone="hint">Agency-only. Never shown to students, parents, proposals, PDFs or the website. Contract expiry creates a reminder.</Banner>
        <section className="card2 col g8">
          <div className="row jsb"><h3 className="h18">Contract</h3><IconButton variant="ghost" icon="v:edit" aria-label="Edit agreement" onClick={onEdit} /></div>
          {row('Type', a.type)}<hr className="divider" />
          {a.type === 'Aggregator' && <>{row('Aggregator', a.aggregator)}<hr className="divider" /></>}
          {row('Status', <Tag tone={STATUS_TONE[a.status] ?? 'secondary'} size="xs" className="!text-xs !px-2">{a.status}</Tag>)}<hr className="divider" />
          {row('Contract start', fmtDate(a.start))}<hr className="divider" />
          {row('Contract expiry', <><span className={clsx(expired && 'txt-err')}>{fmtDate(a.end)}</span>{remDate && <Tag tone="blue" size="xs" className="!text-xs !px-2">Reminder {a.rem}</Tag>}</>)}
        </section>
        <section className="card2 col g8">
          <h3 className="h18">Commission & terms</h3>
          {row('Rate', a.comm === 'None' ? 'No commission' : a.rate + (a.comm === 'Percentage' ? '%' : ' ' + COUNTRIES[sch.country].currency))}<hr className="divider" />
          {row('Calculated on', a.calc || '—')}<hr className="divider" />
          {row('Payment Term', a.term || '—')}
        </section>
        <section className="card2 col g8">
          <div className="row jsb wrap g8">
            <h3 className="h18">Documents</h3>
            <span className="row g12">
              <Tag tone="grey" size="xs" className="!text-xs !px-2">{a.docs.length} files</Tag>
              <Button variant="orange" size="40" onClick={onUpload}><SaIcon name="bulk/document-upload" size={20} color="var(--c-secondary-1000)" />Upload File</Button>
            </span>
          </div>
          {a.docs.length ? a.docs.map((doc, i) => (
            <div key={i} className="col g8">
              {i > 0 && <hr className="divider" />}
              <div className="row g12">
                <span className="ico40"><SaIcon name="linear/document-text" size={24} /></span>
                <span className="col f1 minw0"><span className="ell t16 b5">{doc.name}</span><span className="mut">{fmtDate(doc.date)} · {doc.size}</span></span>
                <IconButton variant="ghost" danger icon="v:trash" iconSize={18} iconColor="var(--c-red-500)" aria-label={'Delete ' + doc.name} onClick={() => onDeleteDocument?.(i)} />
              </div>
            </div>
          )) : <span className="mut">No documents yet.</span>}
        </section>
      </div>
      <div className="col g16">
        <section className="card2 col g8">
          <h3 className="h18">Contact person</h3>
          {a.contact.name ? (
            <div className="contactbox">
              <Avatar name={a.contact.name} src={sch.id === 'tum' ? contactImg : undefined} size={40} />
              <div className="col g4 f1 minw0">
                <span className="t16 b5">{a.contact.name}</span>
                {a.contact.pos && <span className="row g4"><SaIcon name="linear/briefcase" size={20} />{a.contact.pos}</span>}
                {a.contact.email && <span className="row g4 linkish"><SaIcon name="linear/sms-tracking" size={20} />{a.contact.email}</span>}
                {a.contact.phone && <span className="row g4 linkish"><SaIcon name="outline/call" size={20} />{a.contact.phone}</span>}
              </div>
            </div>
          ) : <span className="mut">No contact yet.</span>}
        </section>
        <section className="card2 col g8"><h3 className="h18">Key terms</h3><span className="t14 b5 pre">{a.terms || '—'}</span></section>
        <section className="card2 col g8">
          <h3 className="h18">Internal notes</h3>
          <span className="t14 b5 pre">{a.notes || '—'}</span>
          <span className="mut t12">Last update {fmtDate(a.updated || TODAY)}</span>
        </section>
      </div>
    </div>
  );
}
