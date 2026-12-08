import { createContext, useContext } from 'react';

/** What the status bar's Ask Tia button needs from the app. Every page draws its own shell, so the app provides this once (a context) instead of passing it to each page. */
export interface ShellActions {
  /** Ask Tia pressed: open or close the docked panel. */
  onAskTia?: () => void;
  /** The panel is open (`aria-expanded`, the button's lilac state). */
  askTiaOpen?: boolean;
  /** "Hey Tia" is listening: the green dot on the button. */
  askTiaListening?: boolean;
}

export const ShellActionsContext = createContext<ShellActions>({});
/** The app's shell actions (empty in Storybook unless a story provides them). */
export const useShellActions = () => useContext(ShellActionsContext);
