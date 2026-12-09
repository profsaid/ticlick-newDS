import { useState, type ReactNode } from 'react';
import { Toast } from '@/components/molecules/Toast';

/** The side profile's copy button (prototype `copyText`): copies to the clipboard and shows "<label> copied". */
export function useCopyToast(): { onCopy: (text: string, label: string) => void; toast: ReactNode } {
  const [msg, setMsg] = useState<string | null>(null);
  const onCopy = (text: string, label: string) => {
    void navigator.clipboard?.writeText(text).catch(() => undefined);
    setMsg(`${label || 'Text'} copied`);
  };
  return { onCopy, toast: msg ? <Toast key={msg} message={msg} open autoClose onClose={() => setMsg(null)} /> : null };
}
