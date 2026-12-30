import { useState } from 'react';
import { useLedger } from '@crm/shared/ledger/store';
import { useTracker } from '@crm/features/study-abroad/tracker/store';
import { usePeople } from '@crm/features/study-abroad/tracker/people';
import { useTrackerActs } from '@crm/features/study-abroad/tracker/useTrackerActs';
import { SaSideProfile } from '@crm/features/study-abroad/tracker/side';
import { ReviewApplication } from '@crm/features/study-abroad/tracker/review';
import { hasCom, stageName, type SaRec } from '@crm/features/study-abroad/tracker/model';

export default function SaSubPanel({ program, id, onClose }: { program: string; id: string; onClose: () => void }) {
  const { data } = useTracker(program);
  useLedger();
  const people = usePeople(program);
  const [open, setOpen] = useState<{ section?: string } | null>({});
  const [review, setReview] = useState<{ id: string; comments?: boolean } | null>(null);
  const card = (r: SaRec, section?: string) => setOpen({ section: section ?? (r.pst === 'Exited' ? 'Exit' : r.pst === 'Completed' ? (hasCom(r) ? 'Commission' : 'Join') : stageName(r.stg)) });
  const { acts, setDialog, layer } = useTrackerActs({ program, data, card, review: (r) => { setOpen(null); setReview({ id: r.id }); }, stepReview: () => setOpen({}) });
  if (!data || !people) return null;
  return (
    <>
      {open ? <SaSideProfile program={program} file={data} people={people.people} id={id} ids={[id]} section={open.section} acts={acts}
        onDialog={setDialog} onReview={(r, comments) => { setOpen(null); setReview({ id: r.id, comments }); }} onChange={() => undefined} onClose={onClose} onOpenFull={(r) => { window.location.hash = `#sa/profile/${r.id}`; }} /> : null}
      {layer}
      {review ? <ReviewApplication program={program} file={data} people={people.people} id={review.id} comments={review.comments} acts={acts} onDialog={setDialog} onClose={() => { setReview(null); onClose(); }} /> : null}
    </>
  );
}
