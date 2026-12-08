import type { TiaView } from './types';
import { TiaIcon } from './icons';

export interface TiaHeaderProps {
  view: TiaView;
  /** "Hey Tia" voice commands on. */
  mic?: boolean;
  /** Tia reads her replies aloud. */
  voice?: boolean;
  onBack?: () => void;
  onOpenHistory?: () => void;
  onNewChat?: () => void;
  onClose?: () => void;
  onToggleMic?: () => void;
  onToggleVoice?: () => void;
}

/** The panel header, 80 px (`.tx-th`): the left button, the title, then the right-hand buttons. It changes with the screen: chat · Chats · Knowledge Base · New Knowledge Base. */
export function TiaHeader({ view, mic = false, voice = false, onBack, onOpenHistory, onNewChat, onClose, onToggleMic, onToggleVoice }: TiaHeaderProps) {
  const close = <button type="button" className="tx-hb" aria-label="Close Tia" title="Close (Esc)" onClick={onClose}><TiaIcon name="close" /></button>;
  if (view === 'kb' || view === 'kbnew') {
    return (
      <div className="tx-th">
        <button type="button" className="tx-hb" aria-label="Back" onClick={onBack}><TiaIcon name="back" /></button>
        <h2>{view === 'kb' ? 'Knowledge Base' : 'New Knowledge Base'}</h2>
        {close}
      </div>
    );
  }
  if (view === 'history') {
    return (
      <div className="tx-th">
        <button type="button" className="tx-hb" aria-label="Back to chat" onClick={onBack}><TiaIcon name="back" /></button>
        <h2>Chats</h2>
        <button type="button" className="tx-hb" aria-label="New chat" title="New chat" onClick={onNewChat}><TiaIcon name="plus" /></button>
        {close}
      </div>
    );
  }
  return (
    <div className="tx-th">
      <button type="button" className="tx-hb" aria-label="Chat history" title="Chat history" onClick={onOpenHistory}><TiaIcon name="menu" /></button>
      <h2>Tia - Your Ai Assistant</h2>
      <button type="button" className="tx-hb mic" aria-pressed={mic} aria-label="Voice commands" title={mic ? 'Listening for “Hey Tia” — click to turn off' : 'Turn on “Hey Tia” voice commands'} onClick={onToggleMic}><TiaIcon name="mic" /></button>
      <button type="button" className="tx-hb" aria-pressed={voice} aria-label="Tia's voice" title={voice ? 'Voice on' : 'Voice off'} onClick={onToggleVoice}><TiaIcon name={voice ? 'von' : 'voff'} /></button>
      <button type="button" className="tx-hb" aria-label="New chat" title="New chat" onClick={onNewChat}><TiaIcon name="plus" /></button>
      {close}
    </div>
  );
}
