import type { ReactNode } from 'react';
import {
  AskTiaMessage, TiaBased, TiaBasedLink, TiaChips, TiaConfirmCard, TiaCopy, TiaDoneRow, TiaDraftCard, TiaErrorBox, TiaFormCard, TiaLink, TiaMiniTable, TiaMuted,
  TiaPill, TiaRecordCard, TiaStatGrid, TiaText, TiaUserBubble, setTiaLookAt, type TiaField,
} from '@/components/organisms/AskTia';
import { plainOf, sliceRich, richTokens, type Rich } from './data';
import type { Action, Block, Cell, ConfirmKind, Msg } from './types';

const rich = (r: Rich): ReactNode => r.map((s, i) => (typeof s === 'string' ? s : <b key={i}>{s.b}</b>));

export interface MessageActions {
  act: (a: Action) => void;
  run: (text: string) => void;
  submitLead: (blockId: string, v: Record<string, string>) => void;
  confirm: (msgId: string, blockId: string, kind: ConfirmKind, v: Record<string, string>) => void;
  cancel: (msgId: string, blockId: string) => void;
  validateLead: (v: Record<string, string>) => Record<string, string>;
}

const LEAD_FIELDS = (programs: string[]): TiaField[] => [
  { key: 'n', label: 'Full name', required: true, maxLength: 80, value: '' },
  { key: 'e', label: 'Email', required: true, kind: 'email', maxLength: 80, value: '' },
  { key: 'p', label: 'Phone Number', placeholder: '+20 10 0000 0000', value: '' },
  { key: 'g', label: 'Programs', kind: 'select', options: programs, value: programs[0] ?? '', menuField: 'Programs' },
];

const cell = (c: Cell): ReactNode => (typeof c === 'string' ? c : 'pill' in c ? <TiaPill>{c.pill}</TiaPill> : <span style={{ color: 'var(--c-secondary-1100)', fontWeight: 500 }}>{c.late}</span>);

function BlockView({ b, m, A, textOf }: { b: Block; m: string; A: MessageActions; textOf: string }): ReactNode {
  switch (b.t) {
    case 'text': return <TiaText>{rich(sliceRich(b.rich, b.upto))}</TiaText>;
    case 'stats': return <TiaStatGrid stats={b.stats.map((s) => ({ value: s.value, label: s.label, warn: s.warn, onClick: () => A.act(s.act) }))} />;
    case 'mini': return (
      <TiaMiniTable title={b.title} small={b.small} head={b.head}
        rows={b.rows.map((r) => ({ key: r.key, cells: r.cells.map(cell), onClick: () => A.act(r.act) }))}
        footer={b.footer ? <TiaLink onClick={() => A.act(b.footer!.act)}>{b.footer.label}</TiaLink> : undefined} />
    );
    case 'record': return <TiaRecordCard title={b.title} small={b.small} rows={b.rows} gaps={b.gaps} />;
    case 'draft': return <TiaDraftCard title={b.title} small={b.small} text={b.text} />;
    case 'error': return <TiaErrorBox onRetry={() => A.run(b.retry)}>I couldn't reach your leads right now. Nothing was changed.</TiaErrorBox>;
    case 'chips': return <TiaChips items={b.items} follow onPick={A.run} onHover={setTiaLookAt} />;
    case 'based': return (
      <TiaBased>{b.parts.map((p, i) => (typeof p === 'string' ? <span key={i}>{p}</span> : <TiaBasedLink key={i} onClick={() => A.act(p.act)}>{p.label}</TiaBasedLink>))}</TiaBased>
    );
    case 'copy': return <TiaCopy text={textOf} />;
    case 'form': return b.state === 'sent' ? <TiaMuted tag="Sent">{b.sent}</TiaMuted>
      : <TiaFormCard title="New lead" fields={LEAD_FIELDS(b.programs)} validate={A.validateLead} onSubmit={(v) => A.submitLead(b.id, v)} />;
    case 'confirm':
      if (b.state === 'cancelled') return <TiaMuted tag="Cancelled">{b.title}: nothing was changed.</TiaMuted>;
      if (b.state === 'undone') return <TiaMuted tag="Undone">Change reverted.</TiaMuted>;
      if (b.state === 'done' && b.done) {
        return (
          <TiaDoneRow onUndo={b.done.undo}>
            {b.done.text}{b.done.link ? <> <button type="button" className="tx-lnk" style={{ marginLeft: 6 }} onClick={() => A.act(b.done!.link!.act)}>{b.done.link.label}</button></> : null}
          </TiaDoneRow>
        );
      }
      return (
        <TiaConfirmCard title={b.title} fields={b.fields} saving={b.state === 'saving'} onHoverConfirm={setTiaLookAt}
          note={b.note ? <div className="tx-note">{b.note}</div> : undefined}
          onConfirm={(v) => A.confirm(m, b.id, b.kind, v)} onCancel={() => A.cancel(m, b.id)} />
      );
    default: return null;
  }
}

/** One chat message → the design-system blocks. */
export function TiaMessageView({ msg, A, head3d, speaking }: { msg: Msg; A: MessageActions; head3d: boolean; speaking: boolean }) {
  if (msg.role === 'user') return <TiaUserBubble>{msg.text}</TiaUserBubble>;
  const textOf = msg.blocks.filter((b): b is Extract<Block, { t: 'text' }> => b.t === 'text').map((b) => plainOf(b.rich)).join('\n');
  return (
    <div data-mid={msg.id} style={{ display: 'contents' }}>
      <AskTiaMessage phase={msg.phase} status={msg.status} steps={msg.steps} head3d={head3d} speaking={speaking}>
        {msg.blocks.map((b) => <BlockView key={b.id} b={b} m={msg.id} A={A} textOf={textOf} />)}
      </AskTiaMessage>
    </div>
  );
}
export { richTokens };
