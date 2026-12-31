import { useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Icon } from '@/components/atoms/Icon';

const OK = /\.(pdf|png|jpe?g|docx?)$/i;
const MAX = 10 * 1024 * 1024;
const size = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export interface AttachFieldProps {
  /** Button text while nothing is attached, e.g. "Attach receipt". */
  label: string;
  /** The attached file, or `null` after Remove. */
  onChange?: (file: File | null) => void;
  /** Greyed out and not pressable (e.g. no deposit required). */
  disabled?: boolean;
}

/** Prototype `uaFile` with its real file picker (15 Dec 18:37): opens the picker or takes a dropped file; shows name, size, Replace, View file and Remove. PDF, image or Word, up to 10 MB. */
export function AttachField({ label, onChange, disabled }: AttachFieldProps) {
  const [file, setFile] = useState<{ file: File; url: string } | null>(null);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const take = (f?: File | null) => {
    if (!f) return;
    if (!OK.test(f.name)) return setError('Use a PDF, image or Word file.');
    if (f.size > MAX) return setError(`The file is ${size(f.size)} — the limit is 10 MB.`);
    setError('');
    if (file) URL.revokeObjectURL(file.url);
    setFile({ file: f, url: URL.createObjectURL(f) });
    onChange?.(f);
  };
  return (
    <span className="contents">
      <button ref={button} type="button"
        className={clsx('h-11 w-full rounded-xl border border-dashed border-primary-300 bg-primary-30 px-3 text-sm text-grey-700 text-left inline-flex items-center gap-2', file && '!border-primary-1000', error && '!border-red-500', over && '!bg-primary-100', disabled && 'opacity-50 pointer-events-none')}
        disabled={disabled}
        onClick={(e) => { e.preventDefault(); input.current?.click(); }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer?.files?.[0]); }}>
        {file ? (
          <>
            <Icon name="vx:document-text" size={18} color="var(--c-primary-1000)" />
            <span className="truncate text-grey-1000 font-medium" title={file.file.name}>{file.file.name}</span>
            <span className="text-xs text-grey-600 shrink-0">{size(file.file.size)}</span>
            <span className="ml-auto text-xs text-primary-1000 shrink-0">Replace</span>
          </>
        ) : <><Icon name="v:paperclip" size={16} /><span>{label}</span></>}
      </button>
      <input ref={input} type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.doc,.docx" onClick={(e) => e.stopPropagation()} onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
      {error ? <span className="ua-err text-xs text-red-600" role="alert">{error}</span> : null}
      {file ? (
        <span className="flex items-center gap-4 mt-1.5 text-xs">
          <a className="font-medium text-primary-1000 hover:underline" href={file.url} target="_blank" rel="noopener">View file</a>
          <button type="button" className="font-medium text-red-600 hover:underline" onClick={(e) => { e.preventDefault(); URL.revokeObjectURL(file.url); setFile(null); onChange?.(null); button.current?.focus(); }}>Remove</button>
        </span>
      ) : null}
    </span>
  );
}
