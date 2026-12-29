import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  AskTiaMessage, TiaBased, TiaChips, TiaConfirmCard, TiaDraftCard, TiaFormCard, TiaListCard, TiaListDate, TiaListOpen, TiaNil, TiaPill, TiaRecordCard, TiaResultCard,
  TiaStatGrid, TiaText, TiaTools, TiaUnsure, TiaUserBubble, TiaUserFiles, setTiaLookAt, type TiaErrors, type TiaValues,
} from '@/components/organisms/AskTia';
import { TiaVi } from '@/components/organisms/AskTia/icons';
import { placements } from '@crm/shared/placements/store';
import { plainOf, sliceRich, richTokens, type Rich } from './data';
import { money } from './flows';
import type { Action, Block, Msg } from './types';

const rich = (r: Rich): ReactNode => r.map((s, i) => (typeof s === 'string' ? s : <b key={i}>{s.b}</b>));

export interface MessageActions {
  act: (a: Action) => void;
  run: (text: string) => void;
  /** A form card was submitted (values checked already). */
  submitForm: (mid: string, bid: string, v: TiaValues) => void;
  validateForm: (b: Extract<Block, { t: 'form' }>, v: TiaValues) => TiaErrors;
  /** Confirm pressed: returns errors per field to show them, or nothing. */
  confirm: (mid: string, b: Extract<Block, { t: 'confirm' }>, v: TiaValues) => TiaErrors | void;
  cancel: (mid: string, b: Extract<Block, { t: 'confirm' }>) => void;
  undo: (mid: string, bid: string) => void;
  download: (label: string) => void;
  feedback: (mid: string, bid: string, v: 'up' | 'down' | null) => void;
  sound: (kind: 'tick') => void;
  total: (v: TiaValues) => number;
  /** v1.11 bulk import. */
  pickFiles: () => void;
  template: (kind: string) => void;
  retryLost: (mid: string, bid: string) => void;
  finishLeft: (mid: string, bid: string) => void;
  downloadLeft: (bulk: string) => void;
}

/** The confirm card of a bulk import: the list and its button label are the prototype's own (`bkDraw`). */
function BulkCard({ b, m, A }: { b: Extract<Block, { t: 'confirm' }>; m: string; A: MessageActions }) {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('Confirm');
  useLayoutEffect(() => {
    const batch = placements.BK[b.bulk!];
    if (batch && ref.current) setLabel(placements.drawInto(ref.current, batch));
  }, [b.bulk, b.rev]);
  return (
    <TiaConfirmCard title={b.title} name={b.name} icon={b.icon} fields={b.fields} saving={b.saving} okLabel={label} onHoverConfirm={setTiaLookAt}
      onConfirm={(v) => A.confirm(m, b, v)} onCancel={() => A.cancel(m, b)}>
      <div ref={ref} className="bk-in" data-bk={b.bulk} />
    </TiaConfirmCard>
  );
}

function BlockView({ b, m, A, textOf }: { b: Block; m: string; A: MessageActions; textOf: string }): ReactNode {
  switch (b.t) {
    case 'text': return <TiaText>{rich(sliceRich(b.rich, b.upto))}</TiaText>;
    case 'stats': return <TiaStatGrid stats={b.stats.map((s) => ({ value: s.value, label: s.label, warn: s.warn, onClick: () => A.act(s.act) }))} />;
    case 'list': return (
      <TiaListCard icon={b.icon} title={b.title} count={b.count}
        rows={b.rows.map((r) => ({ key: r.key, name: r.name, sub: r.sub, right: r.right ? ('pill' in r.right ? <TiaPill>{r.right.pill}</TiaPill> : <TiaListDate>{r.right.late}</TiaListDate>) : undefined, onClick: r.act ? () => A.act(r.act!) : undefined }))}
        footer={b.footer ? <TiaListOpen onClick={() => A.act(b.footer!.act)}>{b.footer.label}</TiaListOpen> : undefined} />
    );
    case 'record': return <TiaRecordCard title={b.title} small={b.small} rows={b.rows} gaps={b.gaps} />;
    case 'draft': return <TiaDraftCard title={b.title} small={b.small} text={b.text} />;
    case 'nil': return <TiaNil title={b.title} text={b.text} icon={b.icon} />;
    case 'unsure': return <TiaUnsure>I won't guess. Try a name, a status or a date range.</TiaUnsure>;
    case 'chips': return <TiaChips items={b.items} follow onPick={A.run} onHover={setTiaLookAt} />;
    case 'based': return <TiaBased scope={b.scope} parts={b.parts.map((p) => (typeof p === 'string' ? p : { label: p.label, onClick: () => A.act(p.act) }))} />;
    case 'tools': return <TiaTools text={textOf} at={b.at} feedback={b.feedback} onFeedback={(v) => A.feedback(m, b.id, v)} onSound={A.sound} />;
    case 'form': return <TiaFormCard title={b.title} fields={b.fields} validate={(v) => A.validateForm(b, v)} onSubmit={(v) => A.submitForm(m, b.id, v)} />;
    case 'pick': return (
      <div className="bk-pick">
        <button type="button" className="btn btn-p h-10 px-4" data-pick="" onClick={A.pickFiles}><TiaVi name="upload" size={16} />Choose files</button>
        <button type="button" className="btn btn-w h-10 px-4" data-tpl={b.kind} onClick={() => A.template(b.kind)}>Download template</button>
      </div>
    );
    case 'lost': return (
      <div className="tx-win t-err" data-k="bulk">
        <div className="tx-win-h"><span className="tx-win-ok"><TiaVi name="warn" size={16} /></span><div><b>{b.count} not saved</b><span className="s">The rest were added. Try {b.one ? 'this one' : 'these'} again.</span></div></div>
        <div className="tx-win-c">{b.names.map((n, i) => <span key={i}>{n}</span>)}</div>
        <div className="tx-win-a"><button type="button" className="o" data-bkretry={b.bulk} onClick={(e) => { e.currentTarget.disabled = true; e.currentTarget.textContent = 'Saving…'; A.retryLost(m, b.id); }}>Retry {b.count}</button></div>
      </div>
    );
    case 'left': return (
      <div className="bk-left">
        <span>{b.count} left out</span>
        <span className="bk-la">
          {b.pdf ? <button type="button" className="tx-lnk" data-bkrest={b.bulk} onClick={() => A.finishLeft(m, b.id)}>Finish {b.many ? 'them' : 'it'}</button> : null}
          <button type="button" className="tx-lnk" data-bkdl={b.bulk} onClick={() => A.downloadLeft(b.bulk)}>Download as Excel</button>
        </span>
      </div>
    );
    case 'confirm': if (b.kind === 'bulk') return <BulkCard b={b} m={m} A={A} />; return (
      <TiaConfirmCard title={b.title} name={b.name} icon={b.icon} fields={b.fields} saving={b.saving} onHoverConfirm={setTiaLookAt}
        note={b.note ? ('text' in b.note ? b.note.text : (v: TiaValues) => <>Total: <b>{money(A.total(v))}</b></>) : undefined}
        onConfirm={(v) => A.confirm(m, b, v)} onCancel={() => A.cancel(m, b)} />
    );
    case 'result': {
      const r = b.r;
      return (
        <TiaResultCard tone={r.tone} title={r.title} sub={r.sub} name={r.name} meta={r.meta} person={r.person} icon={r.icon} chips={r.chips} kind={r.kind} burst={r.burst}
          onOpen={r.open ? () => A.act(r.open!) : undefined} onDownload={r.dl ? () => A.download(r.dl!) : undefined} onRetry={r.retry ? () => A.run(r.retry!) : undefined}
          onUndo={r.undoable ? () => A.undo(m, b.id) : undefined} />
      );
    }
    default: return null;
  }
}

/** One chat message → the design-system blocks. */
export function TiaMessageView({ msg, A, head3d, speaking }: { msg: Msg; A: MessageActions; head3d: boolean; speaking: boolean }) {
  if (msg.role === 'user') return msg.files ? <TiaUserFiles files={msg.files}>{msg.text}</TiaUserFiles> : <TiaUserBubble>{msg.text}</TiaUserBubble>;
  const textOf = msg.blocks.filter((b): b is Extract<Block, { t: 'text' }> => b.t === 'text').map((b) => plainOf(b.rich)).join('\n');
  return (
    <div data-mid={msg.id} style={{ display: 'contents' }}>
      <AskTiaMessage phase={msg.phase} status={msg.status} steps={msg.steps} errorText={msg.errorText} head3d={head3d} speaking={speaking}>
        {msg.blocks.map((b) => <BlockView key={b.id} b={b} m={msg.id} A={A} textOf={textOf} />)}
      </AskTiaMessage>
    </div>
  );
}
export { richTokens };
