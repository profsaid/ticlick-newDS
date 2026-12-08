import type { ComponentProps, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { PillTabs } from '@/components/molecules/PillTabs';
import { ProposalCard } from '@/components/molecules/ProposalCard';
import { DataTable } from '@/components/organisms/DataTable';
import type { DataTableColumn, TableRow } from '@/components/organisms/DataTable';

export type ProposalProgram = Omit<ComponentProps<typeof ProposalCard>, 'className'> & { id: string };
interface CompareRow extends TableRow { program: string; recommended?: boolean; tuition: string; intake: string; fees: string; answer: string }
export interface ProposalsTabProps {
  /** Number of proposals in the switcher (`Proposal 1 … 5`) and the selected one (0-based). */
  proposalCount?: number;
  current: number;
  onProposalChange?: (index: number) => void;
  /** Title of the proposal. */
  title: string;
  /** Counsellor who sent it. */
  counsellor: { initials: string; name: string; role: string; whatsappUnread?: number; unreadReplies?: number };
  /** The counsellor's message. */
  message: string;
  /** Programs / Compare. */
  tab: 'Programs' | 'Compare';
  onTabChange?: (tab: 'Programs' | 'Compare') => void;
  programs: ProposalProgram[];
  /** Statistics column. */
  stats: { link: string; sent: string; expire: string; opened: string };
  onNewProposal?: () => void;
  onMore?: () => void;
  onCopyLink?: () => void;
}
const T = DataTable as unknown as <R extends TableRow>(p: React.ComponentProps<typeof DataTable<R>>) => JSX.Element;
const Badge = ({ n, title }: { n?: number; title: string }) => (n ? <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-semibold inline-flex items-center justify-center" title={title}>{n}</span> : null);

/** Proposals tab (`proposalsTab`): proposal switcher with New Proposal, title, counsellor message, Programs / Compare and the statistics column. */
export function ProposalsTab({ proposalCount = 5, current, onProposalChange, title, counsellor, message, tab, onTabChange, programs, stats, onNewProposal, onMore, onCopyLink }: ProposalsTabProps) {
  const answerText = (p: ProposalProgram) => (p.applied ? 'Applied' : p.answer === 'yes' ? "I'm interested" : p.answer === 'no' ? 'Not for me' : '—');
  const rows: CompareRow[] = programs.map((p) => ({ id: p.id, program: `${p.program ?? 'MSc Mechanical Engineering'} · ${p.logo ?? 'TUM'}`, recommended: p.recommended, tuition: p.tuition ?? '', intake: p.nextIntake ?? '', fees: p.fees ?? '', answer: answerText(p) }));
  const cols: DataTableColumn<CompareRow>[] = [
    { key: 'program', label: 'Program', render: (r) => <><span className="cell text-grey-1000">{r.program}</span>{r.recommended ? <> <span className="pill !h-6 !text-[11px] bg-secondary-100 text-secondary-1100">Recommended</span></> : null}</> },
    { key: 'tuition', label: 'Tuition / year', render: (r) => <span className="cell">{r.tuition}</span> },
    { key: 'intake', label: 'Next intake', render: (r) => <span className="cell">{r.intake}</span> },
    { key: 'fees', label: 'Application Fees', render: (r) => <span className="cell">{r.fees}</span> },
    { key: 'answer', label: 'Your answer', render: (r) => <span className="cell">{r.answer}</span> },
  ];
  const body: ReactNode = tab === 'Programs' ? programs.map(({ id, ...p }) => <ProposalCard key={id} {...p} />) : <T<CompareRow> variant="compact" columns={cols} rows={rows} />;
  return (
    <div className="flex gap-4 items-start">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-4">
          <PillTabs tabs={Array.from({ length: proposalCount }, (_, i) => ({ label: `Proposal ${i + 1}`, value: String(i) }))} value={String(current)} onChange={(v) => onProposalChange?.(Number(v))} />
          <span className="flex-1" />
          <button type="button" className="btn btn-o h-10 px-3 !text-sm" onClick={onNewProposal}><Icon name="v:note" size={16} color="var(--c-secondary-1000)" />New Proposal</button>
          <button type="button" className="iconbtn" aria-label="More" onClick={onMore}><Icon name="v:kebab" size={18} /></button>
        </div>
        <h2 className="text-3xl font-semibold text-grey-1000 mb-3">{title}</h2>
        <div className="rounded-xl border border-primary-200 bg-white p-4 mb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-primary-100 text-primary-1000 text-sm font-semibold flex items-center justify-center">{counsellor.initials}</span>
            <div className="leading-tight">
              <div className="text-base text-grey-1000 flex items-center gap-2">{counsellor.name}<Badge n={counsellor.whatsappUnread} title={`${counsellor.whatsappUnread} Messages on WhatsApp on this proposal`} /><Badge n={counsellor.unreadReplies} title="Unread replies" /></div>
              <div className="text-xs text-grey-600">{counsellor.role}</div>
            </div>
          </div>
          <p className="text-sm text-grey-900 mt-3 leading-relaxed">{message}</p>
        </div>
        <PillTabs className="mb-4" tabs={[{ label: 'Programs' }, { label: 'Compare' }]} value={tab} onChange={(v) => onTabChange?.(v as 'Programs' | 'Compare')} />
        {body}
      </div>
      <div className="w-[360px] shrink-0 rounded-xl border border-primary-200 bg-white p-4">
        <div className="text-lg font-medium text-grey-1000 mb-3">Statistics</div>
        <div className="h-10 rounded-lg border border-primary-200 bg-grey-50 px-3 flex items-center gap-2 text-sm text-grey-800">
          <Icon name="v:link" size={16} /><span className="flex-1 truncate">{stats.link}</span>
          <button type="button" className="p-1 rounded hover:bg-primary-100" aria-label="Copy link" onClick={onCopyLink}><Icon name="v:copy" size={18} /></button>
        </div>
        {([['v:export', 'Sent', stats.sent], ['v:link', 'Expire', stats.expire], ['v:eye', 'Opened', stats.opened]] as const).map(([i, l, v]) => (
          <div key={l} className={clsx('flex items-center gap-3 mt-4')}><span className="w-10 h-10 rounded-xl bg-grey-100 text-grey-600 flex items-center justify-center"><Icon name={i} size={20} /></span><div className="leading-tight"><div className="text-xs text-grey-600">{l}</div><div className="text-base text-grey-1000">{v}</div></div></div>
        ))}
      </div>
    </div>
  );
}
