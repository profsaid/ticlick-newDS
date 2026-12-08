import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { resourceKey, useResource } from '@crm/data';
import { Toast } from '@/components/molecules/Toast';
import { ShellActionsContext } from '@/components/organisms/StatusBar';
import {
  AskTiaPanel, TiaEdgeGlow, TiaPeek, TiaSelectionPill, maxTiaWidth, useEdgeGlow, useTiaWidth,
  type TiaComposerHandle,
} from '@/components/organisms/AskTia';
import { commandsFor, leadsView, TiaController, useLeadsView, TIA_CHATS, type TiaEnv } from '@crm/shared/tia';
import type { TiaLead } from '@crm/shared/tia/data';
import { useSession } from './providers';

/** Screens where the Ask Tia column is not offered (the prototype hides it on create / full-page flows). */
const NO_DOCK = /^\/(?:wizard|create|new)/;

/**
 * The docked Ask Tia column (v1.2.0) beside every page: the status-bar button, Ctrl/⌘ J and Esc open and close it, its width is saved,
 * it peeks once a day, and its actions read and change the app's data through the data layer (leads) and the small Tia store (notes, follow-ups).
 */
export function TiaDock({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const nav = useNavigate();
  const qc = useQueryClient();
  const me = useSession().user.name;
  const leadsQ = useResource('sample__leads');
  const fuQ = useResource('sample__followups');
  const glow = useEdgeGlow();
  const w = useTiaWidth();
  const composer = useRef<TiaComposerHandle>(null);
  const [toast, setToast] = useState<string | null>(null);
  const view = useLeadsView();
  const pathRef = useRef(loc.pathname);
  pathRef.current = loc.pathname;

  const envRef = useRef<TiaEnv>();
  const ctrl = useRef<TiaController>();
  const env: TiaEnv = {
    me,
    getLeads: () => (qc.getQueryData(resourceKey('sample__leads')) as TiaLead[] | undefined) ?? [],
    updateLeads: (fn) => qc.setQueryData(resourceKey('sample__leads'), (old: unknown) => fn((old as TiaLead[] | undefined) ?? [])),
    getFollowUps: () => ((qc.getQueryData(resourceKey('sample__followups')) as never[] | undefined) ?? []),
    navigate: (to) => nav(to),
    route: () => {
      const p = pathRef.current;
      const m = /^\/lead(?:\/([^/]+))?$/.exec(p);
      if (m) return { name: 'lead', leadId: m[1] ?? 'L0' };
      return { name: p === '/leads' ? 'leads' : 'other' };
    },
    selection: () => leadsView.get().selection,
    setSelection: (ids) => leadsView.setSelection(ids),
    setStatusFilter: (s) => leadsView.setStatusFilter(s),
    toast: (m) => setToast(m),
    tableCard: () => document.querySelector<HTMLElement>('#page .card'),
    pageCard: () => document.querySelector<HTMLElement>('#page .card'),
    programs: () => [...new Set(((qc.getQueryData(resourceKey('sample__leads')) as TiaLead[] | undefined) ?? []).flatMap((l) => l.prog ?? []))],
    glow: { on: glow.on, off: glow.off, pulse: glow.pulse, tap: glow.tap, untap: glow.untap },
  };
  envRef.current = env;
  if (!ctrl.current) {
    // the controller reads the newest env on every call
    const proxy = new Proxy({} as TiaEnv, { get: (_t, k: string) => (envRef.current as unknown as Record<string, unknown>)[k] });
    ctrl.current = new TiaController(proxy);
  }
  const tia = ctrl.current;
  tia.composer = composer.current;
  const st = useSyncExternalStore(tia.subscribe, tia.getState);
  void leadsQ; void fuQ;

  // keys: Ctrl/⌘ J toggles, Esc closes (not while a menu or dialog is open)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); tia.toggle(); return; }
      if (e.key === 'Escape' && tia.getState().open && !document.querySelector('.overlay, [role=menu], [role=dialog]')) tia.close();
    };
    document.addEventListener('keydown', on);
    return () => document.removeEventListener('keydown', on);
  }, [tia]);
  // once a day, 2.5 s after load
  useEffect(() => {
    if (NO_DOCK.test(loc.pathname)) return undefined;
    const t = window.setTimeout(() => tia.showPeekOnce(), 2500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (tia.voice.mic === false) tia.voice.restore(); }, [tia]);

  const selected = loc.pathname === '/leads' ? view.selection.length : 0;
  const ctx = tia.context();
  const actions = useMemo(() => ({
    onAskTia: () => tia.toggle(), askTiaOpen: st.open, askTiaListening: st.mic,
  }), [tia, st.open, st.mic]);

  return (
    <ShellActionsContext.Provider value={actions}>
      <div className="flex overflow-hidden" style={{ height: '100vh' }}>
        <div className="flex-1 min-w-0 min-h-0 relative">{children}</div>
        <AskTiaPanel
          view={st.view} open={st.open} width={w.width} maxWidth={maxTiaWidth()} busy={st.busy} error={st.error} messages={st.messages} chips={tia.chips()} chats={TIA_CHATS}
          mic={st.mic} voice={st.voice} speakingId={st.speakingId} context={ctx} value={st.value} onValueChange={(v) => tia.setValue(v)} commands={commandsFor(selected, !!tia.ctxLead())}
          recording={st.recording} hint={st.hint} composerRef={composer}
          onClose={() => tia.close()} onNewChat={() => tia.newChat()} onOpenHistory={() => tia.openHistory()} onBack={() => tia.back()} onOpenKnowledge={() => tia.openKnowledge()} onOpenKnowledgeForm={() => tia.openKnowledgeForm()}
          onToggleMic={() => tia.toggleMic()} onToggleVoice={() => tia.toggleVoice()} onDropContext={() => tia.dropContext()}
          onSubmit={(t) => tia.submit(t)} onStop={() => tia.stopPressed()} onRun={(t) => tia.run(t)} onAction={(a) => tia.act(a)} onToggleSteps={(id) => tia.toggleSteps(id)}
          onConfirm={(id, v) => tia.confirm(id, v)} onCancel={(id) => tia.cancel(id)} onUndo={(id) => tia.undo(id)} onLeadForm={(id, v) => tia.leadForm(id, v)}
          onAttach={() => tia.attach()} onMicDictate={() => tia.micDictate()} onKnowledgeSave={() => tia.saveKnowledge()} onWidthChange={(x, persist) => w.set(x, persist)}
        />
      </div>
      {st.peek !== null && !st.open ? <TiaPeek count={st.peek} onShow={() => { tia.dismissPeek(); tia.open(); tia.run('Overdue follow-ups'); }} onDismiss={() => tia.dismissPeek()} /> : null}
      {selected > 0 && !st.open ? <TiaSelectionPill count={selected} left="50%" onAsk={() => tia.open()} /> : null}
      <TiaEdgeGlow state={glow.state} glowRef={glow.ref} />
      {toast ? <Toast message={toast} autoClose onClose={() => setToast(null)} /> : null}
    </ShellActionsContext.Provider>
  );
}
