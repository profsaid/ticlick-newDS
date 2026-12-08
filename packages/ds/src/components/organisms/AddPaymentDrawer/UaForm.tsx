import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

/** Prototype `uaNote(t)` — the tinted info line inside drawers and dialogs. */
export function UaNote({ children }: { children: ReactNode }) {
  return <div className="rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-grey-700">{children}</div>;
}

/** Prototype `uaGrid(...)` — two equal columns. */
export function UaGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3">{children}</div>;
}

/** Prototype `uaF(label, control)` — a label with its control under it. */
export function UaField({ label, children }: { label: ReactNode; children: ReactNode }) {
  return <label className="flex flex-col gap-1.5 text-sm font-medium text-grey-900">{label}{children}</label>;
}

/** Prototype `uaIn(type, value, attrs)` — the 44 px white input of the Study Abroad dialogs and drawers. */
export function UaInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={clsx('h-11 w-full rounded-xl border border-primary-200 bg-white px-3 text-sm text-grey-900 focus:border-primary-1000 focus:ring-0', className)} {...rest} />;
}

export interface UaOptionsProps {
  /** Choices. */
  values: string[];
  /** Selected value. */
  value: string;
  /** A choice pressed. */
  onPick?: (v: string) => void;
}

/** Prototype `uaOpts(name, values, current)` — a row of choice chips (`ua-opt`), the chosen one purple. */
export function UaOptions({ values, value, onPick }: UaOptionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {values.map((v) => (
        <button
          key={v}
          type="button"
          className={`ua-opt h-9 px-3 rounded-xl border text-sm ${v === value ? 'border-primary-1000 bg-primary-100 text-primary-1000 font-medium' : 'border-primary-200 bg-white text-grey-800 hover:bg-primary-50'}`}
          onClick={() => onPick?.(v)}
        >{v}</button>
      ))}
    </div>
  );
}

/** Prototype `uaFile(text)` — the dashed "Attach …" button of the application dialogs. */
export function UaFile({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" className="h-11 w-full rounded-xl border border-dashed border-primary-300 bg-primary-30 px-3 text-sm text-grey-700 text-left inline-flex items-center gap-2" onClick={onClick}>
      <Icon name="v:paperclip" size={16} /><span>{children}</span>
    </button>
  );
}

/** The plain 2-row note box the application dialogs use (`w-full rounded-xl border border-primary-200 px-3 py-2 text-sm`). */
export function UaTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={2} className="w-full rounded-xl border border-primary-200 px-3 py-2 text-sm" {...props} />;
}
