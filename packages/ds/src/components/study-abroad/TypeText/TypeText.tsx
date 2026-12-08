import { useEffect, useState } from 'react';
import './TypeText.css';

export interface TypeTextProps {
  /** Text typed out one character at a time. */
  text: string;
  /** Characters per second. Default 45. */
  speed?: number;
  /** Blinking caret while typing. Default true. */
  caret?: boolean;
  /** Called once all characters are shown. */
  onDone?: () => void;
}

const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** Typing effect of Tia's greeting and replies (`TypeText` of the Tia kit). Shows the whole text at once when the user prefers reduced motion. */
export function TypeText({ text, speed = 45, caret = true, onDone }: TypeTextProps) {
  const [n, setN] = useState(() => (reduced() ? text.length : 0));
  useEffect(() => {
    if (reduced()) { setN(text.length); onDone?.(); return; }
    setN(0);
    const start = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const k = Math.min(text.length, Math.floor(((now - start) / 1000) * speed));
      setN(k);
      if (k < text.length) id = requestAnimationFrame(tick); else onDone?.();
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
    // onDone is not a dependency: the animation restarts only when the text or speed changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed]);
  return (
    <span aria-label={text}>
      <span aria-hidden="true">{text.slice(0, n)}</span>
      {caret && n < text.length ? <span className="tia-caret" aria-hidden="true" /> : null}
    </span>
  );
}
