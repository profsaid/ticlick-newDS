import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChatPanel, CHAT_ACCOUNTS, CHAT_TEMPLATES, SNOOZE_LABELS, type ChatPanelMessage } from '@/components/organisms/ChatPanel';
import type { Channel } from '@/components/atoms/ChannelIcon';
import { Toast } from '@/components/molecules/Toast';

/**
 * The chat of the side profile's Send message (prototype `chatOpen` / `chatSeed` / `chatSendMsg`): a conversation per record, seeded the way the prototype does it
 * (from the number in the record's id), a send box with "As Comment", templates, delivery ticks and the automatic reply, star / unread / close conversation.
 * Kept for the session; local until the Omni Channel backend exists.
 */
interface Msg { id?: string; who: 'in' | 'out' | 'cm' | 'sum'; by: string; d: number; at: string; text?: string; voice?: number; tpl?: string; ai?: boolean; files?: { name: string; size: number; url?: string }[]; st?: 'sent' | 'delivered' | 'seen' }
type Assist = 'idle' | 'busy' | 'done';
interface Conv { snooze?: string; search?: { q: string; i: number }; ch?: Channel; msgs: Msg[]; starred: boolean; unread: boolean; closed: boolean; draft: string; comment: boolean; tpl?: string; ai?: boolean; att?: { name: string; size: number; url?: string }[]; aiS?: Assist; aiFb?: 'like' | 'dislike'; aiN?: number; sumS?: Assist; sumFb?: 'like' | 'dislike'; sumN?: number; rec?: number; play?: string }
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
const AI_DRAFTS = ['Hi {first}! The next intake starts in June. The total cost is EGP 145,000, and you can pay it in 3 installments. Would you like me to book a short call to go through the details?', 'Hi {first}, thanks for your interest! I can send you the full brochure and the payment plan now. Could you confirm your email and your university year?', 'Hi {first}! Happy to help. The program runs for 12 weeks in the summer. Shall I reserve a screening interview for you this week?'];
const SUMS = ['{first} asked about the summer program dates and the total cost. We shared the program details and the payment plan. A call is planned today after 6 PM.', '{first} is interested in the June intake and is waiting for the payment plan. Next step: send the brochure and confirm the call time.'];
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
  const first = name.split(' ')[0];
  const fill = (t: string) => t.replace(/\{first\}/g, first);
  const reply = (m: Msg) => {
    timers.current.push(window.setTimeout(() => { m.st = 'delivered'; bump(); }, 900));
    timers.current.push(window.setTimeout(() => { m.st = 'seen'; setTyping(true); bump(); }, 2000));
    timers.current.push(window.setTimeout(() => { setTyping(false); c.msgs.push({ who: 'in', by: name, d: 0, at: nowT(), text: REPLIES[c.msgs.length % 4] }); bump(); }, 4200));
  };
  const send = () => {
    const t = c.draft.trim();
    if (c.comment) {
      if (!t) return;
      c.msgs.push({ who: 'cm', by: ME, d: 0, at: nowT(), text: t }); c.draft = ''; bump(); setToast({ text: 'Comment added' }); return;
    }
    if (c.sumS === 'done') {
      if (!t) return;
      c.msgs.push({ who: 'sum', by: 'Tia', d: 0, at: nowT(), text: t }); c.draft = ''; c.sumS = undefined; bump(); setToast({ text: 'Summary saved to the conversation' }); return;
    }
    if (!t && !c.att?.length && !c.tpl) return;
    const m: Msg = { who: 'out', by: ME, d: 0, at: nowT(), text: t || undefined, st: 'sent', tpl: c.tpl, files: c.att?.length ? c.att : undefined, ai: c.aiS === 'done' };
    c.msgs.push(m); c.draft = ''; c.tpl = undefined; c.att = undefined; if (c.aiS === 'done') c.aiS = undefined; c.closed = false;
    bump(); setToast({ text: `Message sent on ${channel}` }); reply(m);
  };
  /* voice note: the mic starts it, the second press sends it, Cancel discards it (prototype `mic` / `recX`) */
  const recTimer = useRef<number>();
  useEffect(() => () => window.clearInterval(recTimer.current), []);
  useEffect(() => { if (c.rec !== undefined && !recTimer.current) recTimer.current = window.setInterval(() => { if (c.rec === undefined) { window.clearInterval(recTimer.current); recTimer.current = undefined; return; } c.rec += 1; bump(); }, 1000); }, [c.rec]);
  const stopRec = () => { window.clearInterval(recTimer.current); recTimer.current = undefined; };
  const mic = () => {
    if (c.rec !== undefined) { const s = Math.max(1, c.rec); stopRec(); c.rec = undefined; const m: Msg = { who: 'out', by: ME, d: 0, at: nowT(), voice: s, st: 'sent' }; c.msgs.push(m); c.closed = false; bump(); setToast({ text: 'Voice note sent' }); reply(m); return; }
    set({ rec: 0 });
  };
  const assist = (kind: 'ai' | 'sum', regen = false) => {
    const n = (kind === 'ai' ? c.aiN ?? 0 : c.sumN ?? 0) + (regen ? 1 : 0);
    if (kind === 'ai') set({ aiN: n, aiS: 'busy', sumS: undefined, tpl: undefined }); else set({ sumN: n, sumS: 'busy', aiS: undefined, tpl: undefined });
    timers.current.push(window.setTimeout(() => {
      if (kind === 'ai') set({ aiS: 'done', aiFb: undefined, draft: fill(AI_DRAFTS[n % AI_DRAFTS.length]) }); else set({ sumS: 'done', sumFb: undefined, draft: fill(SUMS[n % SUMS.length]) });
    }, regen ? 1100 : 1400));
  };
  const playVoice = (m: Msg) => {
    if (!m.id) m.id = `m${c.msgs.indexOf(m)}`;
    if (c.play === m.id) { set({ play: undefined }); return; }
    set({ play: m.id }); const pid = m.id;
    timers.current.push(window.setTimeout(() => { if (c.play === pid) set({ play: undefined }); }, (m.voice ?? 5) * 1000));
  };
  const messages: ChatPanelMessage[] = c.msgs.map((m) => ({ day: dayLabel(m.d), by: m.by, who: m.who, at: m.at, text: m.text, voiceSeconds: m.voice, template: m.tpl, status: m.st, ai: m.ai, files: m.files, playing: !!m.id && c.play === m.id, onPlay: m.voice ? () => playVoice(m) : undefined, channel, name }));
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
      composer={{ draft: c.draft, comment: c.comment, template: c.tpl, ai: c.ai, aiState: c.aiS ?? 'idle', aiFeedback: c.aiFb, summaryState: c.sumS ?? 'idle', summaryFeedback: c.sumFb, files: c.att, recordingSeconds: c.rec, hasMessages: c.msgs.length > 0,
        onDraft: (v) => set({ draft: v }), onSend: send, onComment: (v) => set({ comment: v }), onTemplates: () => setMenu((m) => (m === 'templates' ? undefined : 'templates')), onChannel: () => setMenu((m) => (m === 'channel' ? undefined : 'channel')),
        onFiles: (fl) => set({ att: [...(c.att ?? []), ...fl.map((f) => ({ name: f.name, size: f.size, url: /^image\//.test(f.type) ? URL.createObjectURL(f) : undefined }))] }),
        onRemoveFile: (i) => set({ att: (c.att ?? []).filter((_, k) => k !== i) }),
        onMic: mic, onRecCancel: () => { stopRec(); set({ rec: undefined }); setToast({ text: 'Voice note discarded' }); },
        onAiToggle: () => { setMenu(undefined); set({ ai: !c.ai }); setToast({ text: !c.ai ? 'AI reply on — Tia answers this conversation' : 'AI reply off — you reply' }); },
        onAiAssist: () => assist('ai'), onSummarize: () => assist('sum'), onRegenerate: (k) => assist(k, true),
        onFeedback: (k, v) => { if (k === 'ai') set({ aiFb: c.aiFb === v ? undefined : v }); else set({ sumFb: c.sumFb === v ? undefined : v }); setToast({ text: 'Thanks for the feedback' }); },
        onDismiss: (k) => set(k === 'ai' ? { aiS: undefined, draft: '' } : { sumS: undefined, draft: '' }),
        onRemoveTemplate: () => set({ tpl: undefined, draft: '' }) }} />
    {toast ? <Toast message={toast.text} open autoClose onUndo={toast.undo ? () => { toast.undo!(); setToast(null); } : undefined} onClose={() => setToast(null)} /> : null}
    </>
  );
}
