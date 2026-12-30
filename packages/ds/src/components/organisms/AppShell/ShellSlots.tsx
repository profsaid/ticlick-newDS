import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import type { NotificationWithdrawal } from '@/components/organisms/NotificationsPanel/NotificationsPanel';

/**
 * What a feature plugs into the shell without the pages knowing about it. Ask Tia uses it: the app puts the Tia column in `aside`
 * and wires the status bar's Ask Tia button; `PageFrame` reads this and passes it on to `AppShell` and `StatusBar`.
 * The design system never imports the app: the app provides the values.
 */
export interface ShellSlots {
  /** The route the shell should show for the page's own route: a page shared by both modules is `sa/<route>` inside Study Abroad. */
  moduleRoute?: (route: string) => string;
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
  /** Open withdrawal requests of every participant (the bell lists the signed-in member's, "Show all withdrawals" counts them all). Omit for the sample data. */
  withdrawals?: NotificationWithdrawal[];
  /** The bell's Withdrawals tab: "Review and accept" (`accept`), Reject (`reject`) or "Show all withdrawals" (`all`, with the first request to open on). */
  onWithdrawal?: (action: 'accept' | 'reject' | 'all' | 'open', request: NotificationWithdrawal) => void;
  /** "Show all withdrawals <n>" when it is not the number of `withdrawals` (the prototype counts the Cultural Exchange requests only). */
  withdrawalsTotal?: number;
}

const ShellSlotsContext = createContext<ShellSlots>({});
export const ShellSlotsProvider = ({ value, children }: { value: ShellSlots; children?: ReactNode }) => <ShellSlotsContext.Provider value={value}>{children}</ShellSlotsContext.Provider>;
/** The slots the app provided (empty when none). */
export const useShellSlots = () => useContext(ShellSlotsContext);
