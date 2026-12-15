import { useEffect, useRef } from 'react';
import { clsx } from 'clsx';

export interface NoteEditorProps {
  /** Placeholder while empty. Prototype: "Start typing…" (notes form) or "Write a note… (⌘↵ to save)" (notes popover). */
  placeholder?: string;
  /** `aria-label` of the editable area ("Note" / "Write a note"). */
  label?: string;
  /** Starting HTML (the saved draft). Uncontrolled after mount. */
  value?: string;
  /** Text changed. */
  onInput?: (html: string) => void;
  /** Side-panel size: the toolbar shows only while the box has focus (`np-box`). */
  compact?: boolean;
  /** Asks for the link address (the prototype uses `prompt`). Return `null` to skip. Default: `window.prompt('Link URL')`. */
  askLink?: () => string | null;
  className?: string;
  /** Focus the editable area on mount, caret at the end (prototype `notePop` focuses the composer on every draw). */
  autoFocus?: boolean;
}

const CMDS: [string, string, string][] = [['bold', 'B', 'font-bold'], ['italic', 'I', 'italic'], ['insertUnorderedList', '•≡', ''], ['createLink', '🔗', '']];

/** Note composer (`.ne-box`): small toolbar (bold, italic, bullets, link) over an editable area; the border turns primary on focus. */
export function NoteEditor({ placeholder = 'Start typing…', label = 'Note', value = '', onInput, compact, askLink, className, autoFocus }: NoteEditorProps) {
  const ed = useRef<HTMLDivElement>(null);
  const init = useRef(value);
  useEffect(() => {
    const el = ed.current; if (!autoFocus || !el) return;
    el.focus({ preventScroll: true });
    const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const sel = window.getSelection(); sel?.removeAllRanges(); sel?.addRange(r);
  }, [autoFocus]);
  return (
    <div className={clsx('ne-box', compact && 'np-box', className)}>
      <div className="ne-tb">
        {CMDS.map(([c, l, cl]) => (
          <button
            key={c}
            type="button"
            data-ncmd={c}
            className={cl}
            aria-label={c}
            onMouseDown={(e) => {
              e.preventDefault();
              if (c === 'createLink') {
                const u = askLink ? askLink() : window.prompt('Link URL');
                if (u) document.execCommand(c, false, u);
              } else document.execCommand(c);
              onInput?.(ed.current?.innerHTML ?? '');
            }}
          >{l}</button>
        ))}
      </div>
      <div ref={ed} className="ne-ed" contentEditable suppressContentEditableWarning data-ned="note" aria-label={label} role="textbox" aria-multiline="true" data-ph={placeholder} onInput={() => onInput?.(ed.current?.innerHTML ?? '')} dangerouslySetInnerHTML={{ __html: init.current }} />
    </div>
  );
}
