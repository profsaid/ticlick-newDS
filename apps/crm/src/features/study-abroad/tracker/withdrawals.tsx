/**
 * Study Abroad withdrawal requests in the bell (prototype `bellWd` / `data-ntf="wd…"`, 15 Dec): "Review and accept" opens the exit dialog and Reject the reject
 * dialog on the page you are on; the name opens Tracker › Exited › Pending on that application.
 */
import { useEffect, useRef } from 'react';
import { useTracker } from './store';
import { useTrackerActs } from './useTrackerActs';

const nothing = () => undefined;

export default function SaWithdrawalDialog({ program, id, action }: { program: string; id: string; action: 'accept' | 'reject' }) {
  const { data } = useTracker(program);
  const { acts, layer } = useTrackerActs({ program, data, card: nothing, review: nothing, stepReview: nothing });
  const done = useRef(false);
  useEffect(() => {
    const r = data?.rows.find((x) => x.id === id);
    if (!r || done.current) return;
    done.current = true;
    acts.step(r, action === 'accept' ? 'wAccept' : 'wReject');
  });
  return <div id="layer" style={{ display: 'contents' }}>{layer}</div>;
}
