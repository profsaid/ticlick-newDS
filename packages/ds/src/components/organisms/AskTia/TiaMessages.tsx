import { useState } from 'react';
import { TiaRing } from './TiaRing';
import { TiaIcon } from './icons';
import { TiaConfirmCard, TiaDone, TiaDraft, TiaErrorBox, TiaLeadForm, TiaMini, TiaMuted, TiaRecord, TiaStats, copyText } from './TiaBlocks';
import type { AskTiaActions, TiaMessage, TiaPart, TiaReplyMessage } from './types';

type Handlers = Pick<AskTiaActions, 'onRun' | 'onAction' | 'onToggleSteps' | 'onConfirm' | 'onCancel' | 'onUndo' | 'onLeadForm'>;

/** The "Copy" tool under a finished reply: copies the sentence (or the draft). */
function Tools({ root }: { root: HTMLElement | null }) {
  const [label, setLabel] = useState('Copy');
  return (
    <div className="tx-tools">
      <button type="button" onClick={() => { const t = root?.querySelector<HTMLElement>('.tx-draft') ?? root?.querySelector<HTMLElement>('.tx-txt'); void copyText(t?.innerText ?? '', setLabel); }}>{label}</button>
    </div>
  );
}

function Part({ p, msg, h, root }: { p: TiaPart; msg: TiaReplyMessage; h: Handlers; root: HTMLElement | null }) {
  switch (p.t) {
    case 'text': return <div className="tx-txt" dangerouslySetInnerHTML={{ __html: p.html }} />;
    case 'stats': return <TiaStats items={p.items} onAction={h.onAction} />;
    case 'mini': return <TiaMini {...p} onAction={h.onAction} />;
    case 'record': return <TiaRecord {...p} />;
    case 'draft': return <TiaDraft {...p} />;
    case 'confirm': return <TiaConfirmCard id={p.id} title={p.title} fields={p.fields} state={p.state} onConfirm={h.onConfirm} onCancel={h.onCancel} />;
    case 'leadForm': return <TiaLeadForm id={p.id} fields={p.fields} errors={p.errors} onSubmit={h.onLeadForm} />;
    case 'done': return <TiaDone html={p.html} undo={p.undo} open={!!p.openId} onUndo={() => h.onUndo?.(msg.id)} onOpen={() => p.openId && h.onAction?.({ kind: 'open', id: p.openId })} />;
    case 'muted': return <TiaMuted tag={p.tag} text={p.text} />;
    case 'error': return <TiaErrorBox text={p.text} retry={p.retry} onRetry={h.onRun} />;
    case 'based':
      return (
        <div className="tx-based">
          {p.items.map((it, i) => (typeof it === 'string'
            ? (i === 0 ? it : ` ${it}`)
            : <button key={i} type="button" onClick={() => h.onAction?.(it.action)}>{it.label}</button>))}
        </div>
      );
    case 'chips':
      return <div className="tx-chips fu">{p.items.map((c, i) => <button key={c} type="button" className="tx-c" style={{ animationDelay: `${i * 0.04}s` }} onClick={() => h.onRun?.(c)}>{c}</button>)}</div>;
    case 'tools': return <Tools root={root} />;
    default: return null;
  }
}

/** One Tia reply (`.tx-mt`): her ring and status, the sources she checked (collapsible), then the parts in order. */
export function TiaReply({ msg, speaking, ...h }: { msg: TiaReplyMessage; speaking?: boolean } & Handlers) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const live = msg.status === 'live';
  const n = msg.steps.length;
  return (
    <div className="tx-mt" ref={setRoot}>
      <div className="tx-who">
        <TiaRing live={live} speak={speaking} />
        {msg.status === 'live' ? <span className="tx-status"><span className="tx-shim">{msg.statusText ?? 'Thinking…'}</span></span>
          : msg.status === 'error' ? <span className="tx-status"><span style={{ color: 'var(--c-red-800)' }}>Something went wrong</span></span>
          : msg.status === 'done' && n ? (
            <span className="tx-status">
              <button type="button" className="tx-stog" aria-expanded={!!msg.stepsOpen} onClick={() => h.onToggleSteps?.(msg.id)}>Checked {n} source{n > 1 ? 's' : ''} <TiaIcon name="chev" /></button>
            </span>
          ) : null}
      </div>
      {msg.status === 'done' && n ? <ul className="tx-steps" hidden={!msg.stepsOpen}>{msg.steps.map((s) => <li key={s}><TiaIcon name="tick" />{s}</li>)}</ul> : null}
      {msg.parts.map((p, i) => <Part key={i} p={p} msg={msg} h={h} root={root} />)}
    </div>
  );
}

/** The conversation: the user's messages (right, lilac) and Tia's replies. */
export function TiaMessages({ messages, speakingId, ...h }: { messages: TiaMessage[]; speakingId?: string | null } & Handlers) {
  return (
    <>
      {messages.map((m) => (m.role === 'user'
        ? <div key={m.id} className="tx-mu fly">{m.text}</div>
        : <TiaReply key={m.id} msg={m} speaking={speakingId === m.id} {...h} />))}
    </>
  );
}
