import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionsCell, EnrollCell, ScreeningInterviewCell } from '@/components/organisms/DataTable/cells';
import { DropdownMenu, type DropdownItem } from '@/components/molecules/DropdownMenu';
import { EnrollPopover } from '@/components/organisms/EnrollPopover';
import { ScheduleAppointmentDrawer } from '@/components/organisms/ScheduleAppointmentDrawer';
import type { LeadRow } from '@/components/organisms/DataTable/samples';
import { useRowOps } from '@crm/shared/table/fc';
import { deletedToast, toast } from '@crm/shared/toast/toast';

const EXP = ['Travel in Turkey', 'WT USA', 'English in UK', 'Internship', 'Camp Counselor', 'Summer Work & Travel', 'Au Pair USA', 'Teach Abroad', 'Volunteer in Spain', 'Hospitality in Dubai'];
const SAP = ['Engineering in Germany', 'Business in the UK', 'Medicine in Hungary', 'Design in Italy', 'Computer Science in the Netherlands', 'Fashion in France', 'Law in Ireland', 'Architecture in Spain'];
const code = (v: string) => `#PRG-${2600 + Math.max(0, [...EXP, ...SAP].indexOf(v)) * 7}`;
const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

/** Screening Interviews cell (prototype `siDlg`): the Schedule appointment drawer; saving sets the date on the row ("Screening interview scheduled / updated" + Undo). */
export function LeadScreenCell({ r }: { r: LeadRow }) {
  const ops = useRowOps<LeadRow>('leads');
  const [open, setOpen] = useState(false);
  const had = !!r.f.screen;
  return (
    <span onClick={stop}>
      <span onClickCapture={(e) => { if ((e.target as HTMLElement).closest('.fc,button')) { e.stopPropagation(); setOpen(true); } }}>
        <ScreeningInterviewCell value={r.f.screen} time={r.si?.time} />
      </span>
      {open ? (
        <ScheduleAppointmentDrawer open title={had ? 'Reschedule screening interview' : 'Schedule screening interview'} submitLabel={had ? 'Save' : 'Schedule'}
          values={{ date: /^\d{4}-/.test(r.f.screen) ? r.f.screen : '' }}
          onClose={() => setOpen(false)}
          onSubmit={(v) => {
            setOpen(false);
            const undo = ops.write(String(r.id), (x) => ({ ...x, f: { ...x.f, screen: v.date }, si: { time: `${v.time} · ${v.tz}` } }));
            toast(had ? 'Screening interview updated' : 'Screening interview scheduled', undo);
          }} />
      ) : null}
    </span>
  );
}

/** Enroll cell (prototype `enroll` → `enrItems` → `enrollPop`): pick a program, confirm, the lead becomes Enrolled. */
export function LeadEnrollCell({ r }: { r: LeadRow }) {
  const ops = useRowOps<LeadRow>('leads');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [pop, setPop] = useState<{ program: string; step: 'ask' | 'enrolling' | 'done' } | null>(null);
  const mark = (x: string) => (r.progs.includes(x) ? { label: x, disabled: true, badge: 'Enrolled', tip: 'Already enrolled in this program' } : x);
  const items: DropdownItem[] = [{ group: 'Cultural Exchange' }, ...EXP.map(mark), { group: 'Study Abroad' }, ...SAP.map(mark)];
  return (
    <span onClick={stop}>
      <span onClickCapture={(e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (b) { e.stopPropagation(); setAnchor(anchor ? null : b); } }}>
        <EnrollCell enrolled={!!r.progs.length} />
      </span>
      {anchor ? <DropdownMenu open anchor={anchor} items={items} search onClose={() => setAnchor(null)} onPick={(v) => { setAnchor(null); setPop({ program: v, step: 'ask' }); }} /> : null}
      {pop ? (
        <EnrollPopover name={r.name} email={r.email} program={pop.program} programCode={code(pop.program)} step={pop.step} onClose={() => setPop(null)}
          onEnroll={() => {
            setPop({ ...pop, step: 'enrolling' });
            window.setTimeout(() => { ops.write(String(r.id), (x) => ({ ...x, progs: x.progs.includes(pop.program) ? x.progs : [...x.progs, pop.program], upd: 'Just now' })); setPop({ program: pop.program, step: 'done' }); }, 900);
          }}
          onOpenProfile={() => { setPop(null); window.location.hash = '#profile'; }} />
      ) : null}
    </span>
  );
}

/** Actions cell (prototype `rowEdit` / `rowDel` / `openLead`). */
export function LeadActionsCell({ r }: { r: LeadRow }) {
  const ops = useRowOps<LeadRow>('leads');
  const go = useNavigate();
  return (
    <span onClick={stop}>
      <ActionsCell variant="full" onEdit={() => toast('Edit — not part of this flow')}
        onDelete={() => deletedToast(r.name, ops.remove(String(r.id)))} onView={() => go(`/lead/${encodeURIComponent(String(r.id))}`)} />
    </span>
  );
}
