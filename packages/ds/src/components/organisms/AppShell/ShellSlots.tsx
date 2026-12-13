import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

/**
 * What a feature plugs into the shell without the pages knowing about it. Ask Tia uses it: the app puts the Tia column in `aside`
 * and wires the status bar's Ask Tia button; `PageFrame` reads this and passes it on to `AppShell` and `StatusBar`.
 * The design system never imports the app: the app provides the values.
 */
export interface ShellSlots {
  /** A full-height column placed after the page column, beside the status bar (Ask Tia). */
  aside?: ReactNode;
  /** The status bar's Ask Tia button was pressed. */
  onAskTia?: () => void;
  /** Mouse is over the Ask Tia button (the app warms the 3D model). */
  onAskTiaHover?: () => void;
  /** The aside is open: the button shows `aria-expanded` and the pressed look. */
  askTiaOpen?: boolean;
  /** "Hey Tia" listening is on: green dot on the button. */
  askTiaListening?: boolean;
  /** Sound effects are on (the account menu's switch). */
  sound?: boolean;
  /** The account menu's Sound effects switch was pressed. */
  onSound?: (on: boolean) => void;
}

const ShellSlotsContext = createContext<ShellSlots>({});
export const ShellSlotsProvider = ({ value, children }: { value: ShellSlots; children?: ReactNode }) => <ShellSlotsContext.Provider value={value}>{children}</ShellSlotsContext.Provider>;
/** The slots the app provided (empty when none). */
export const useShellSlots = () => useContext(ShellSlotsContext);
