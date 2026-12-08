import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

export type RuleType = 'Payment' | 'True/False';

export interface RuleCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** `rule` (default) or `reminder` (the prototype builds the reminder from the rule card; it is not designed in Figma). */
  kind?: 'rule' | 'reminder';
  /** Rule / reminder name. */
  name: string;
  /** Reminder message (`reminder` only). */
  msg?: string;
  /** Rule type. `True/False` gets the primary border on the type button. */
  type?: RuleType;
  /** Payment condition (`=`, `>=` …). */
  cond?: string;
  /** Payment amount. */
  amount?: string;
  /** True/False options. */
  opts?: string[];
  /** Index of the option that achieves the rule. */
  pick?: number;
  onName?: (v: string) => void;
  onMsg?: (v: string) => void;
  /** Type button pressed (opens the type menu). */
  onTypeClick?: () => void;
  /** Condition button pressed (opens the condition menu). */
  onCondClick?: () => void;
  onAmount?: (v: string) => void;
  onPick?: (j: number) => void;
  onOpt?: (j: number, v: string) => void;
  onDelOpt?: (j: number) => void;
  onAddOpt?: () => void;
  /** Trash on the card. */
  onDelete?: () => void;
}

const bind = (v: string | undefined, on?: (v: string) => void) => (on ? { value: v ?? '', onChange: (e: { target: { value: string } }) => on(e.target.value) } : { defaultValue: v ?? '' });
const Chev = () => <svg width="8" height="5" viewBox="0 0 8 5" fill="var(--c-grey-1000)" aria-hidden="true"><path d="M0 0h8L4 5Z" /></svg>;

/** Rule (or reminder) card of the stage builder (prototype `ruleCard`): name, type, and the value the rule needs — a payment amount or the options of a true/false rule. */
export function RuleCard({ kind = 'rule', name, msg, type = 'Payment', cond = '=', amount = '', opts = [], pick, onName, onMsg, onTypeClick, onCondClick, onAmount, onPick, onOpt, onDelOpt, onAddOpt, onDelete, className, ...rest }: RuleCardProps) {
  const handle = <div className={`flex justify-center -mt-1 ${kind === 'reminder' ? 'mb-2' : 'mb-3'} cursor-grab`}><Icon name="v:drag" size={16} color="var(--c-primary-300)" /></div>;
  if (kind === 'reminder') {
    return (
      <div className={clsx('wcard p-4 mb-4', className)} draggable {...rest}>
        {handle}
        <div className="flex gap-3 items-center">
          <div className="fl flex-1"><label>Reminder Name</label><input {...bind(name, onName)} /></div>
          <button type="button" className="iconbtn !h-12 !w-12" aria-label="Delete reminder" onClick={onDelete}><Icon name="v:trash" size={18} color="var(--c-grey-800)" /></button>
        </div>
        <div className="fl mt-4"><label>Message</label><input {...bind(msg ?? '', onMsg)} /></div>
      </div>
    );
  }
  return (
    <div className={clsx('wcard p-4 mb-4', className)} draggable {...rest}>
      {handle}
      <div className="flex gap-4 items-center">
        <div className="fl flex-1"><label>Rule Name</label><input {...bind(name, onName)} /></div>
        <button type="button" className={clsx('h-12 w-[202px] rounded-xl border bg-white px-4 flex items-center gap-2 text-sm font-medium text-grey-1000 hover:bg-primary-50', type === 'True/False' ? 'border-primary-1000' : 'border-primary-200')} aria-haspopup="menu" aria-expanded="false" onClick={onTypeClick}>
          <Icon name="v:layers" size={20} color="var(--c-primary-1000)" /><span className="flex-1 text-left">{type}</span><Chev />
        </button>
        <button type="button" className="iconbtn !h-12 !w-12 !border-0 !bg-transparent" aria-label="Delete rule" onClick={onDelete}><Icon name="v:trash" size={18} color="var(--c-grey-800)" /></button>
      </div>
      <div className="text-sm font-medium text-grey-1000 mt-4 mb-3">The rule is achieved if this value equals :</div>
      {type === 'Payment' ? (
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-3 text-sm text-grey-800"><span className="w-6 h-6 rounded border border-grey-300 text-[10px] flex items-center justify-center text-grey-600">if</span>Payment</span>
          <div className="fl w-[100px]"><label>Condition</label><button type="button" className="fl-box flex items-center justify-between text-sm" aria-haspopup="menu" aria-expanded="false" onClick={onCondClick}><span>{cond}</span><Icon name="v:chevD" size={16} /></button></div>
          <div className="fl flex-1"><label>Amount</label><input inputMode="numeric" {...bind(amount, onAmount)} /></div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {opts.map((o, j) => (
            <div key={j} className="flex items-center gap-3">
              <button type="button" className={clsx('w-4 h-4 rounded-full border flex items-center justify-center shrink-0', pick === j ? 'border-primary-1000' : 'border-grey-300')} role="radio" aria-checked={pick === j} aria-label={`Select ${o}`} onClick={() => onPick?.(j)}>
                {pick === j ? <span className="w-2 h-2 rounded-full bg-primary-1000" /> : null}
              </button>
              <div className="fl flex-1" style={{ ['--lb' as string]: 'var(--c-white)' }}><label>type</label><input {...bind(o, onOpt ? (v) => onOpt(j, v) : undefined)} style={pick === j ? { borderColor: 'var(--c-primary-300)' } : undefined} /></div>
              <button type="button" className="p-2 rounded hover:bg-red-100" aria-label="Remove option" onClick={() => onDelOpt?.(j)}><Icon name="v:trash" size={18} color="var(--c-grey-800)" /></button>
            </div>
          ))}
          <button type="button" className="dash h-11 inline-flex items-center justify-center gap-2" onClick={onAddOpt}><Icon name="v:plus" size={16} color="var(--c-primary-1000)" />Add option</button>
        </div>
      )}
    </div>
  );
}
