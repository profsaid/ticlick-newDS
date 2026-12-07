import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Icon } from '@/components/atoms/Icon';

export interface RichTextEditorProps {
  /** Field label above the box ("Program Description"). Also the textbox's aria-label. */
  label: string;
  /** Maximum characters (text only, tags not counted). Typing past it is cut. */
  max: number;
  /** Placeholder shown while empty. */
  placeholder?: string;
  /** Starting HTML. The editor is uncontrolled after mount, like the prototype's contenteditable. */
  value?: string;
  /** HTML changed (typing or a toolbar command). */
  onChange?: (html: string) => void;
  /** A toolbar control that has no behaviour in the prototype was pressed (font size, text style, colour, image, link: the host shows "Not wired"). */
  onNotWired?: () => void;
  className?: string;
}

const Svg = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={d} /></svg>
);
const textLen = (h: string) => h.replace(/<[^>]*>/g, '').length;

/** Rich text field (`editor`): label + "Characters remaining : n", toolbar (font size, style, colour, B I U S, alignment, lists, image, link) over an editable area. Bold / italic / underline / strike / align / lists work; the rest is shown without behaviour (as in the prototype). */
export function RichTextEditor({ label, max, placeholder, value = '', onChange, onNotWired, className }: RichTextEditorProps) {
  const [init] = useState(value);
  const [left, setLeft] = useState(max - textLen(value));
  const body = useRef<HTMLDivElement>(null);
  const changed = () => {
    const el = body.current;
    if (!el) return;
    let txt = el.textContent ?? '';
    if (txt.length > max) { el.textContent = txt.slice(0, max); txt = el.textContent; }
    setLeft(max - txt.length);
    onChange?.(el.innerHTML);
  };
  const cmd = (c: string, title: string, child: ReactNode) => (
    <button type="button" data-cmd={c} title={title} onMouseDown={(e) => e.preventDefault()} onClick={() => { document.execCommand(c); changed(); }}>{child}</button>
  );
  const nop = (title: string, child: ReactNode) => <button type="button" data-nop title={title} onClick={() => onNotWired?.()}>{child}</button>;
  return (
    <div className={`mt-4 first:mt-0 ${className ?? ''}`}>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-grey-1000">{label}</label>
        <span className="text-xs text-grey-600">Characters remaining : <span data-cnt>{left}</span></span>
      </div>
      <div className="ed-box">
        <div className="ed-tb" role="toolbar" aria-label="Text formatting">
          {nop('Font size — GAP: not wired', <>14 <Icon name="v:chevD" size={12} /></>)}<span className="sep" />
          {nop('Text style — GAP', <Icon name="v:textT" size={16} />)}
          {nop('Colour — GAP', <span className="w-4 h-4 rounded-full bg-grey-1000 block" />)}<span className="sep" />
          {cmd('bold', 'Bold', <b>B</b>)}{cmd('italic', 'Italic', <i>I</i>)}{cmd('underline', 'Underline', <u>U</u>)}{cmd('strikeThrough', 'Strikethrough', <s>S</s>)}<span className="sep" />
          {cmd('justifyLeft', 'Align left', <><Icon name="v:para" size={0} /><Svg d="M4 6h16M4 12h10M4 18h14" /></>)}
          {cmd('justifyCenter', 'Align centre', <Svg d="M4 6h16M7 12h10M5 18h14" />)}
          {cmd('justifyRight', 'Align right', <Svg d="M4 6h16M10 12h10M6 18h14" />)}<span className="sep" />
          {cmd('insertOrderedList', 'Numbered list', <Svg d="M10 6h10M10 12h10M10 18h10M4 5l1-1v4M4 14h2l-2 3h2" />)}
          {cmd('insertUnorderedList', 'Bullet list', <Svg d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />)}<span className="sep" />
          {nop('Insert image — GAP', <Icon name="vx:gallery" size={16} />)}
          {nop('Insert link — GAP', <Icon name="v:link" size={16} />)}
        </div>
        <div
          ref={body}
          className="ed-body"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          data-max={max}
          data-ph={placeholder}
          onInput={changed}
          dangerouslySetInnerHTML={{ __html: init }}
        />
      </div>
    </div>
  );
}
