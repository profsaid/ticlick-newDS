import { useState } from 'react';
import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';
import { DropdownMenu } from '@/components/molecules/DropdownMenu';
import { FileChip } from '@/components/molecules/FileChip';
import { Modal } from '@/components/molecules/Modal';
import { PhoneLock } from '@/components/molecules/PhoneLock';
import { PUSH, REM_CHANNELS, REM_ICONS, REMINDER_TEMPLATES, REMINDER_VARS, remAttachable, remNice, remRef, remWhen, type Reminder } from '@/utils/reminders';

export interface ReminderDialogProps {
  /** The rule the reminder belongs to; without it, it is a stage reminder. */
  rule?: { name: string; type: string; icon: string; flight?: string };
  /** Stage name (stage reminder). */
  stage?: string;
  /** The reminder being edited. */
  value?: Reminder;
  onSave: (r: Reminder) => void;
  onClose: () => void;
  onFileAttached?: () => void;
  onFileTooLarge?: () => void;
  onFileRemoved?: (undo: () => void) => void;
}

interface Draft { name: string; ch: string; tpl: string; att: string; when: 'Before' | 'After'; days: string; ref: string; mode: NonNullable<Reminder['mode']>; view: 'msg' | 'live' }

const Label = ({ children }: { children: ReactNode }) => <div className="text-sm font-medium text-grey-1000 mb-1.5">{children}</div>;
const Seg = ({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) => (
  <div className="inline-flex p-1 rounded-xl bg-primary-50 gap-1" role="radiogroup" aria-label={label}>
    {options.map((o) => (
      <button key={o} type="button" role="radio" aria-checked={value === o} className={clsx('h-9 px-3 rounded-lg text-sm font-medium', value === o ? 'bg-white text-primary-1000 shadow-sm' : 'text-grey-700 hover:text-primary-1000')} onClick={() => onChange(o)}>{o}</button>
    ))}
  </div>
);

/** "Create New Reminder" / "Edit reminder" (prototype `remDlg`): name, channel, template, attachment, when to send, with a phone preview. */
export function ReminderDialog({ rule, stage, value, onSave, onClose, onFileAttached, onFileTooLarge, onFileRemoved }: ReminderDialogProps) {
  const type = rule?.type ?? '';
  const dated = ['Date', 'Meeting', 'Flight info'].includes(type);
  const [st, setSt] = useState<Draft>(() => ({
    name: value?.name ?? '', ch: value?.ch ?? 'WhatsApp', tpl: value?.tpl ?? '', att: value?.att ?? '', when: value?.when ?? 'Before', days: value?.days ?? '2',
    ref: type === 'Flight info' ? `${rule?.flight || 'Destination'} flight` : value?.ref ?? '', mode: rule ? (dated ? 'date' : 'unmet') : 'stage', view: 'msg',
  }));
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const set = (p: Partial<Draft>) => setSt((s) => ({ ...s, ...p }));
  const list = REMINDER_TEMPLATES[st.ch] ?? [];
  const tpl = list.find((x) => x.n === st.tpl);
  const ok = !!(st.name.trim() && st.tpl);
  const save = () => {
    if (!ok) return;
    const n: Reminder = { name: st.name.trim(), ch: st.ch, tpl: st.tpl, att: remAttachable(st.ch) ? st.att : '', days: String(+st.days || 0), mode: st.mode };
    if (st.mode === 'date') { n.when = st.when; if (type === 'Flight info') n.ref = st.ref; }
    onSave(n);
  };

  /** The message with its `{variables}` marked, or filled with sample values in "Live Preview". */
  const fill = (t: string): ReactNode => t.split('\n').map((line, i) => (
    <span key={i}>
      {i ? <br /> : null}
      {line.split(/(\{\w+\})/).map((part, j) => {
        const k = /^\{(\w+)\}$/.exec(part)?.[1];
        if (!k) return part;
        return st.view === 'live' ? REMINDER_VARS[k] || part : <span key={j} className="text-primary-1000 font-medium">{part}</span>;
      })}
    </span>
  ));
  const body = tpl ? fill(tpl.b) : <span className="text-grey-500">Pick a template to see the message.</span>;
  const att = st.att && remAttachable(st.ch) ? (
    <div className="flex items-center gap-2 rounded-lg bg-white/70 border border-primary-100 px-2 py-1.5 mb-1.5 text-[11px] text-grey-800"><Icon name="v:file" size={14} /><span className="truncate">{st.att}</span></div>
  ) : null;
  const view = (
    <div className="flex items-center justify-center mb-3">
      <Seg label="Preview" options={['Message', 'Live Preview']} value={st.view === 'live' ? 'Live Preview' : 'Message'} onChange={(v) => set({ view: v === 'Live Preview' ? 'live' : 'msg' })} />
    </div>
  );
  const phone = st.ch === PUSH ? (
    <>{view}<PhoneLock app={REMINDER_VARS.agency} title={tpl ? fill(tpl.sub ?? '') : 'Title'}>{body}</PhoneLock></>
  ) : (
    <>
      {view}
      <div className="mx-auto w-[240px] h-[440px] rounded-[32px] border-[6px] border-grey-1000 bg-grey-50 overflow-hidden flex flex-col">
        <div className="h-11 shrink-0 bg-white border-b border-primary-100 flex items-center gap-2 px-3">
          <span className="w-7 h-7 rounded-full bg-primary-100 text-primary-1000 inline-flex items-center justify-center"><Icon name={REM_ICONS[st.ch]} size={14} /></span>
          <span className="text-[12px] font-semibold text-grey-1000">{REMINDER_VARS.agency}</span>
          <span className="text-[10px] text-grey-500 ml-auto">{st.ch}</span>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {st.ch === 'Email' ? (
            <div className="bg-white rounded-xl p-3 text-[12px] leading-relaxed text-grey-900 shadow-sm">
              <div className="text-[11px] text-grey-600">From {REMINDER_VARS.agency}</div>
              <div className="font-semibold mt-0.5 mb-2">{tpl?.sub || 'Subject'}</div>
              {att}{body}
            </div>
          ) : (
            <div className={clsx('max-w-[88%] rounded-2xl rounded-tl-sm p-2.5 text-[12px] leading-relaxed text-grey-900 shadow-sm', st.ch === 'WhatsApp' ? 'bg-[#E7F8EE]' : 'bg-white')}>
              {att}{body}<div className="text-[10px] text-grey-500 text-right mt-1">10:00 AM</div>
            </div>
          )}
        </div>
      </div>
    </>
  );

  return (
    <Modal
      title={value ? 'Edit reminder' : 'Create New Reminder'} width={860} block autoFocus={false} onClose={onClose}
      actions={[{ label: value ? 'Save reminder' : 'Add reminder', variant: 'primary', disabled: !ok, onClick: save, saves: true }]}
    >
      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex flex-col gap-4">
            <label className="block text-sm font-medium text-grey-1000">Reminder name <span className="text-red-600">*</span>
              <input className="inp mt-1.5" maxLength={60} autoFocus autoComplete="off" value={st.name} placeholder="e.g. Add your flight details" onChange={(e) => set({ name: e.target.value })} />
            </label>
            <div>
              <Label>Channel</Label>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Channel">
                {REM_CHANNELS.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={st.ch === c} className={clsx('h-11 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2', st.ch === c ? 'border-primary-1000 bg-primary-50 text-primary-1000' : 'border-primary-200 text-grey-900 hover:bg-primary-50')} onClick={() => { if (st.ch !== c) set({ ch: c, tpl: '', ...(remAttachable(c) ? null : { att: '' }) }); }}>
                    <Icon name={REM_ICONS[c]} size={18} />{c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Template <span className="text-red-600">*</span></Label>
              <button type="button" className="fl-box w-full h-12 rounded-xl border border-primary-200 px-3 flex items-center justify-between gap-2 text-sm text-left" aria-haspopup="menu" aria-expanded={!!menu} onClick={(e) => setMenu(menu ? null : e.currentTarget)}>
                <span className={clsx('truncate', st.tpl ? 'text-grey-1000' : 'text-grey-500')}>{st.tpl || `Select a ${st.ch} template`}</span><Icon name="v:chevD" size={16} />
              </button>
              {menu ? (
                <DropdownMenu
                  anchor={menu} current={st.tpl} search onClose={() => setMenu(null)}
                  items={list.map((x) => ({ label: x.n, sub: (x.sub || x.b).slice(0, 60) + ((x.sub || x.b).length > 60 ? '…' : '') }))}
                  onPick={(v) => setSt((s) => ({ ...s, tpl: v, name: s.name.trim() ? s.name : remNice(v) }))}
                />
              ) : null}
            </div>
            {remAttachable(st.ch) ? (
              <div>
                <Label>Attachments <span className="font-normal text-grey-600">(optional)</span></Label>
                <FileChip
                  name={st.att} label="Upload attachment"
                  onFile={(f) => { if (f.size > 10485760) { onFileTooLarge?.(); return; } set({ att: f.name }); onFileAttached?.(); }}
                  onRemove={() => { const v = st.att; set({ att: '' }); onFileRemoved?.(() => set({ att: v })); }}
                />
              </div>
            ) : null}
            <div className="h-px bg-primary-200" />
            {rule ? (
              <div>
                <Label>Rule</Label>
                <div className="h-11 rounded-xl bg-grey-50 border border-primary-100 px-3 flex items-center gap-2 text-sm text-grey-800" aria-readonly="true">
                  <Icon name={`vx:${rule.icon}`} size={18} color="var(--c-primary-1000)" /><span className="truncate">{rule.name || 'Untitled rule'}</span><span className="text-grey-500">· {type}</span>
                </div>
              </div>
            ) : (
              <div>
                <Label>Stage</Label>
                <div className="h-11 rounded-xl bg-grey-50 border border-primary-100 px-3 flex items-center gap-2 text-sm text-grey-800"><Icon name="vx:layer" size={18} color="var(--c-primary-1000)" />{stage || 'This stage'}</div>
              </div>
            )}
            <div>
              <Label>Send</Label>
              <div className={clsx('flex items-center gap-2', st.mode === 'date' && 'flex-wrap')}>
                <input className="inp text-center shrink-0" style={{ width: 72 }} inputMode="numeric" maxLength={3} value={st.days} aria-label="Days" onChange={(e) => set({ days: e.target.value.replace(/\D/g, '') })} />
                {st.mode === 'date' ? (
                  <>
                    <span className="text-sm text-grey-800">days</span>
                    <Seg label="Before or after" options={['Before', 'After']} value={st.when} onChange={(v) => set({ when: v as Draft['when'] })} />
                    <span className="text-sm text-grey-800">{remRef(type, st)}</span>
                  </>
                ) : <span className="text-sm text-grey-800">{st.mode === 'stage' ? 'days after the student enters the stage' : 'days after the stage starts, if the rule is not met'}</span>}
              </div>
              <div className="text-xs text-grey-600 mt-1.5">{remWhen(st, type)}</div>
            </div>
          </div>
        </div>
        <div className="w-[264px] shrink-0 rounded-2xl bg-primary-50 p-3">{phone}</div>
      </div>
    </Modal>
  );
}
