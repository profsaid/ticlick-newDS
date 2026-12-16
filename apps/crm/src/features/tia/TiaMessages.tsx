import type { ReactNode } from 'react';
import {
  AskTiaMessage, TiaBased, TiaChips, TiaConfirmCard, TiaDraftCard, TiaFormCard, TiaListCard, TiaListDate, TiaListOpen, TiaNil, TiaPill, TiaRecordCard, TiaResultCard,
  TiaStatGrid, TiaText, TiaTools, TiaUnsure, TiaUserBubble, TiaUserFile, setTiaLookAt, type TiaErrors, type TiaValues,
} from '@/components/organisms/AskTia';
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
    case 'confirm': return (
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
  if (msg.role === 'user') return msg.file ? <TiaUserFile name={msg.file.name} size={msg.file.size}>{msg.text}</TiaUserFile> : <TiaUserBubble>{msg.text}</TiaUserBubble>;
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
