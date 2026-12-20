import { useState } from 'react';

/** The tab each page was last on (prototype `S.np`): a page opens on it again when you come back (Settings › Bank Info → My Profile → Back). */
const MEMORY: Record<string, string> = {};

/** Tab state of a page. `key` names the page; with `remember` off (page stories) the page starts on `first` and does not read or write the memory. */
export function useRememberedTab(key: string, tabs: string[], first: string, remember = true): [string, (tab: string) => void] {
  const [tab, set] = useState(() => (remember && MEMORY[key] && tabs.includes(MEMORY[key]) ? MEMORY[key] : first));
  return [tab, (t) => { if (remember) MEMORY[key] = t; set(t); }];
}
