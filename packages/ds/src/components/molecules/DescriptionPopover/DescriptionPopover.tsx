import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface DescriptionPopoverProps {
  /** The button it opens under (right edges aligned). */
  anchor: HTMLElement;
  value?: string;
  title?: string;
  hint?: string;
  placeholder?: string;
  onSave: (value: string) => void;
  onClose: () => void;
}

/** "Rule description" popover (prototype `ruleDesc`): 300 characters, Cancel / Save; Esc or a press outside closes it. */
export function DescriptionPopover({ anchor, value = '', title = 'Rule description', hint = 'Shown under the rule name.', placeholder = 'e.g. Sign the agreement and upload it before the deadline', onSave, onClose }: DescriptionPopoverProps) {
  const P = useRef<HTMLDivElement>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const [v, setV] = useState(value);
  const [rect] = useState(() => anchor.getBoundingClientRect());
  useEffect(() => {
    const t = ta.current;
    if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
    const out = (e: MouseEvent) => { if (!P.current?.contains(e.target as Node)) onClose(); };
    const id = setTimeout(() => document.addEventListener('mousedown', out, true));
    return () => { clearTimeout(id); document.removeEventListener('mousedown', out, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return createPortal(
    <div ref={P} className="pop2 rdesc p-4" role="dialog" aria-label={title} style={{ width: 360, left: Math.max(8, Math.min(innerWidth - 368, rect.right - 360)), top: Math.min(rect.bottom + 6, innerHeight - 240) }} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      <div className="text-sm font-semibold text-grey-1000">{title}</div>
      <div className="text-xs text-grey-600 mt-0.5">{hint}</div>
      <textarea ref={ta} className="inp mt-3 !h-auto py-2.5 resize-none" rows={4} maxLength={300} placeholder={placeholder} aria-label={title} value={v} onChange={(e) => setV(e.target.value)} />
      <div className="flex items-center justify-between mt-1 text-xs text-grey-500"><span /><span>{v.length}/300</span></div>
      <div className="flex gap-2 mt-3">
        <button type="button" className="btn btn-w h-10 flex-1 justify-center" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-p h-10 flex-1 justify-center" onClick={() => onSave(v.trim())}>Save</button>
      </div>
    </div>,
    document.body,
  );
}
