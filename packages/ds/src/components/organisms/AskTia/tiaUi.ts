import { createContext, useContext } from 'react';
import type { TiaSound } from './AskTiaComposer';

/** What the pieces inside the column ask of the app: a short hint under the header, a sound, Tia's eyes. The app wraps the column in `TiaUiContext.Provider`; without it they do nothing. */
export interface TiaUi {
  hint: (text: string) => void;
  sound: (kind: TiaSound) => void;
  lookAt: (el: HTMLElement | null | undefined, hold?: boolean) => void;
}
export const TiaUiContext = createContext<TiaUi>({ hint: () => undefined, sound: () => undefined, lookAt: () => undefined });
export const useTiaUi = () => useContext(TiaUiContext);
