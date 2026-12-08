import { useEffect, useRef, useState, type CSSProperties, type Ref } from 'react';
import { clsx } from 'clsx';
import { TiaHeader } from './TiaHeader';
import { TiaComposer, type TiaComposerHandle } from './TiaComposer';
import { TiaMessages } from './TiaMessages';
import { TiaEmpty, TiaHistory, TiaKnowledgeBase, TiaKnowledgeForm } from './TiaViews';
import { TiaResizeDivider } from './TiaResizeDivider';
import { TIA_WIDTH } from './useTiaWidth';
import type { AskTiaActions, TiaChat, TiaContext, TiaMessage, TiaPhase, TiaView } from './types';

export interface AskTiaPanelProps extends AskTiaActions {
  /** Which screen. */
  view: TiaView;
  /** Open (drawn) or closed (`hidden`). Default true. */
  open?: boolean;
  /** Width in px (`--tw`). Default 396. */
  width?: number;
  /** Widest the panel may be now (`aria-valuemax` of the divider). */
  maxWidth?: number;
  /** What Tia is doing; `null` = idle. Runs the light along the divider and the light round the composer. */
  busy?: TiaPhase | null;
  /** The reply failed: the panel carries `.err` for 3 s. */
  error?: boolean;
  messages?: TiaMessage[];
  /** Suggestions on the first screen. */
  chips?: string[];
  /** Chats list. */
  chats?: TiaChat[];
  /** "Hey Tia" voice commands on. */
  mic?: boolean;
  /** Tia reads her replies aloud. */
  voice?: boolean;
  /** Reply being read aloud (its ring pulses). */
  speakingId?: string | null;
  context?: TiaContext;
  /** Composer text. */
  value?: string;
  onValueChange?: (v: string) => void;
  /** The "/" commands (and the rotating hints). */
  commands?: string[];
  /** Dictation is on: waveform shown. */
  recording?: boolean;
  /** A short line under the header ("Tia will read her replies aloud"). */
  hint?: string;
  /** Show the "Name is required" error of the Knowledge Base form. */
  nameError?: boolean;
  /** Search text the history starts with. */
  historyQuery?: string;
  /** Show the divider's tip (stories). */
  dividerTip?: boolean;
  /** Focus the composer when the panel opens. Default true. */
  autoFocus?: boolean;
  /** Pin to the reduced-motion look (stories); default: the browser setting. */
  reduced?: boolean;
  composerRef?: Ref<TiaComposerHandle>;
  className?: string;
}

/**
 * Ask Tia — the docked assistant (`<aside id="tia">`, v1.2.0): a column beside the page, 396 px (340 – 640, resizable), full height.
 * Header 80 px · body (greeting + suggestions, the conversation, Chats, Knowledge Base) · footer (context chip, "/" commands, composer, key hints) · the divider on its left edge.
 * It owns no data: the owner passes the screen, the messages and the handlers (`apps/crm` keeps the Tia store).
 */
export function AskTiaPanel({
  view, open = true, width = TIA_WIDTH.def, maxWidth, busy = null, error = false, messages = [], chips = [], chats = [], mic = false, voice = false, speakingId, context, value = '', onValueChange,
  commands = [], recording = false, hint, nameError, historyQuery, dividerTip, autoFocus = true, reduced, composerRef, className, ...a
}: AskTiaPanelProps) {
  const body = useRef<HTMLDivElement>(null);
  const [rzing, setRzing] = useState(false);
  useEffect(() => { if (view === 'chat' && body.current) body.current.scrollTop = body.current.scrollHeight; }, [messages, view]);
  return (
    <aside id="tia" hidden={!open} aria-label="Tia, your AI assistant" data-phase={busy ?? ''} data-motion={reduced ? 'reduced' : undefined}
      className={clsx(busy && 'busy', rzing && 'rzing', className)} style={{ '--tw': `${width}px` } as CSSProperties}>
      <div className={clsx('tx-pan', busy && 'busy', error && 'err')} id="tiaPan" data-phase={busy ?? ''}>
        <div id="tiaTh" style={{ display: 'contents' }}>
          <TiaHeader view={view} mic={mic} voice={voice} onBack={a.onBack} onOpenHistory={a.onOpenHistory} onNewChat={a.onNewChat} onClose={a.onClose} onToggleMic={a.onToggleMic} onToggleVoice={a.onToggleVoice} />
        </div>
        <div className="tx-body" id="tiaBody" role="log" aria-live="polite" ref={body}>
          {view === 'empty' && <TiaEmpty chips={chips} mic={mic} onRun={a.onRun} reduced={reduced} />}
          {view === 'chat' && <TiaMessages messages={messages} speakingId={speakingId} onRun={a.onRun} onAction={a.onAction} onToggleSteps={a.onToggleSteps} onConfirm={a.onConfirm} onCancel={a.onCancel} onUndo={a.onUndo} onLeadForm={a.onLeadForm} />}
          {view === 'history' && <TiaHistory chats={chats} defaultQuery={historyQuery} onOpenChat={() => a.onBack?.()} onOpenKnowledge={a.onOpenKnowledge} onNewChat={a.onNewChat} />}
          {view === 'kb' && <TiaKnowledgeBase onAdd={a.onOpenKnowledgeForm} />}
          {view === 'kbnew' && <TiaKnowledgeForm nameError={nameError} onContinue={a.onKnowledgeSave} onCancel={a.onBack} />}
        </div>
        <TiaComposer ref={composerRef} value={value} onValueChange={onValueChange} onSubmit={a.onSubmit} onStop={a.onStop} busy={busy} recording={recording} onMic={a.onMicDictate} onAttach={a.onAttach}
          context={context} onDropContext={a.onDropContext} commands={commands} onCommand={a.onRun} active={open} autoFocus={autoFocus} reduced={reduced} />
        {hint ? <div className="tx-hint" role="status">{hint}</div> : null}
      </div>
      <TiaResizeDivider width={width} max={maxWidth} onWidthChange={a.onWidthChange} onDragging={setRzing} tipOpen={dividerTip} />
    </aside>
  );
}
