import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChatPanel, CHAT_ACCOUNTS, CHAT_TEMPLATES, SNOOZE_LABELS, type ChatPanelMessage } from '@/components/organisms/ChatPanel';
import type { Channel } from '@/components/atoms/ChannelIcon';
import { Toast } from '@/components/molecules/Toast';

/**
 * The chat of the side profile's Send message (prototype `chatOpen` / `chatSeed` / `chatSendMsg`): a conversation per record, seeded the way the prototype does it
 * (from the number in the record's id), a send box with "As Comment", templates, delivery ticks and the automatic reply, star / unread / close conversation.
 * Kept for the session; local until the Omni Channel backend exists.
 */
interface Msg { who: 'in' | 'out' | 'cm'; by: string; d: number; at: string; text?: string; voice?: number; tpl?: string; st?: 'sent' | 'delivered' | 'seen' }
interface Conv { snooze?: string; search?: { q: string; i: number }; ch?: Channel; msgs: Msg[]; starred: boolean; unread: boolean; closed: boolean; draft: string; comment: boolean; tpl?: string }
const convs = new Map<string, Conv>();
const subs = new Set<() => void>();
let ver = 0;
const bump = () => { ver += 1; subs.forEach((f) => f()); };
const useVer = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => ver);

const LSRC = ['Facebook Ads', 'Instagram', 'Website', 'WhatsApp', 'Referral', 'Walk-in'];
const idN = (id: string) => Number(id.replace(/\D/g, '')) || 0;
const channelOf = (id: string): Channel => { const s = LSRC[idN(id) % LSRC.length]; return /Facebook/.test(s) ? 'Facebook' : /Instagram/.test(s) ? 'Instagram' : 'WhatsApp'; };
const ME = 'Mohamed Saeed';
const nowT = () => new Date().toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' });
const dayLabel = (d: number) => (d === 0 ? 'TODAY' : d === -1 ? 'YESTERDAY' : `${24 + d} NOV 2026`) /* prototype today = 24 Nov 2026 */;

function seed(id: string, name: string, assigned: string): Conv {
  const h = idN(id), fn = name.split(' ')[0], ag = assigned || 'Saeed Gamal';
  const base = { starred: false, unread: false, closed: false, draft: '', comment: false };
  if (h % 6 === 5) return { ...base, msgs: [] };
  if (h % 5 === 2) return { ...base, msgs: [
    { d: -3, who: 'in', by: name, text: 'Hi, is the summer program still open for applications?', at: '4:12 PM' },
    { d: -3, who: 'out', by: ag, text: `Hi ${fn}, yes it is! I’ll send you the details shortly.`, at: '4:20 PM', st: 'seen' }] };
  return { ...base, msgs: [
    { d: -1, who: 'in', by: name, text: 'Hi, I saw your post about the summer programs. What are the dates and the total cost?', at: '12:30 AM' },
    { d: -1, who: 'out', by: ag, text: `Hi ${fn}! Happy to help. The next intake starts in June. Could you share your email and your university year so I can send the full details?`, at: '12:34 AM', st: 'seen' },
    { d: -1, who: 'in', by: name, voice: 14, at: '12:41 AM' },
    { d: 0, who: 'cm', by: 'Saeed Gamal', text: 'I need to call him today, he asked for a call after 6 PM.', at: '10:05 AM' },
    { d: 0, who: 'out', by: ag, tpl: 'Program details', text: `Hi ${fn}, here are the program details and the payment plan. Reply to this message if you have any questions.`, at: '11:20 AM', st: 'delivered' }] };
}
const REPLIES = ['Thanks! That helps a lot.', 'Great, I’ll check and get back to you today.', 'Perfect, what are the next steps?', 'Can we talk on a call tomorrow?'];

export function PeekChat({ id, name, assigned, onClose }: { id: string; name: string; assigned?: string; onClose: () => void }) {
  useVer();
  const c = convs.get(id) ?? (() => { const n = seed(id, name, assigned ?? ''); convs.set(id, n); return n; })();
  const [menu, setMenu] = useState<'options' | 'snooze' | 'channel' | 'templates' | undefined>();
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const [typing, setTyping] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const channel = c.ch ?? channelOf(id);
  const handle = CHAT_ACCOUNTS.find((a) => a[0] === channel)?.[1] ?? '';
  const set = (patch: Partial<Conv>) => { Object.assign(c, patch); bump(); };
  const send = () => {
    const t = c.draft.trim();
    if (!t) return;
    const m: Msg = c.comment ? { who: 'cm', by: ME, d: 0, at: nowT(), text: t } : { who: 'out', by: ME, d: 0, at: nowT(), text: t, st: 'sent', tpl: c.tpl };
    c.msgs.push(m); c.draft = ''; c.tpl = undefined; c.closed = c.closed && m.who !== 'out' ? c.closed : false;
    bump();
    if (m.who === 'out') {
      timers.current.push(window.setTimeout(() => { m.st = 'delivered'; bump(); }, 900));
      timers.current.push(window.setTimeout(() => { m.st = 'seen'; setTyping(true); bump(); }, 2000));
      timers.current.push(window.setTimeout(() => { setTyping(false); c.msgs.push({ who: 'in', by: name, d: 0, at: nowT(), text: REPLIES[c.msgs.length % 4] }); bump(); }, 4200));
    }
  };
  const messages: ChatPanelMessage[] = c.msgs.map((m) => ({ day: dayLabel(m.d), by: m.by, who: m.who, at: m.at, text: m.text, voiceSeconds: m.voice, template: m.tpl, status: m.st, channel, name }));
  return (
    <>
    <ChatPanel name={name} channel={channel} handle={handle} messages={messages} starred={c.starred} unread={c.unread} closed={c.closed} typing={typing} menu={menu} snoozed={c.snooze} search={c.search ? { query: c.search.q, index: c.search.i } : undefined} otherAdmin={assigned && assigned !== '—' && assigned.toLowerCase() !== 'saeed gamal' ? assigned : undefined}
      onClose={onClose} onStarToggle={() => set({ starred: !c.starred })} onUnreadToggle={() => set({ unread: !c.unread })}
      onOptions={() => setMenu((m) => (m === 'options' ? undefined : 'options'))} onUnclose={() => set({ closed: false })}
      onOptionPick={(o) => { setMenu(undefined); set({ closed: o === 'close' }); }}
      onSnoozeOpen={() => setMenu('snooze')} onSnoozeBack={() => setMenu('options')}
      onSnoozePick={(l) => { const v = SNOOZE_LABELS[l] ?? l; setMenu(undefined); set({ snooze: v }); setToast({ text: `Snoozed ${v}` }); }}
      onSnoozeDate={(d) => { const v = `until ${new Date(`${d}T00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`; setMenu(undefined); set({ snooze: v }); setToast({ text: `Snoozed ${v}` }); }}
      onUnsnooze={() => { set({ snooze: undefined }); setToast({ text: 'Conversation unsnoozed' }); }}
      onChannelPick={(ch) => { setMenu(undefined); set({ ch, tpl: undefined }); setToast({ text: `Switched to ${ch}` }); }}
      onSearchToggle={() => set({ search: c.search ? undefined : { q: '', i: 0 } })}
      onSearchQuery={(q) => set({ search: { q, i: 0 } })}
      onSearchStep={(dir) => { const q = c.search?.q.trim().toLowerCase(); if (!q) return; const n = c.msgs.reduce((a, m) => a + (m.text ? m.text.toLowerCase().split(q).length - 1 : 0), 0); if (n) set({ search: { q: c.search!.q, i: (((c.search!.i) + dir) % n + n) % n } }); }}
      onTemplatePick={(n) => { const t = CHAT_TEMPLATES.find((x) => x[0] === n); setMenu(undefined); if (t) set({ draft: t[1].replace(/\{first\}/g, name.split(' ')[0]), tpl: n }); }}
      composer={{ draft: c.draft, comment: c.comment, template: c.tpl, onDraft: (v) => set({ draft: v }), onSend: send, onComment: (v) => set({ comment: v }), onTemplates: () => setMenu((m) => (m === 'templates' ? undefined : 'templates')), onChannel: () => setMenu((m) => (m === 'channel' ? undefined : 'channel')) }} />
    {toast ? <Toast message={toast.text} open autoClose onUndo={toast.undo ? () => { toast.undo!(); setToast(null); } : undefined} onClose={() => setToast(null)} /> : null}
    </>
  );
}
