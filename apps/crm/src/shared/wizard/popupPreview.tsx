/** The eye of a stage action shows the Tracker's own popup. The popup belongs to Study Abroad, which the wizard cannot import: the app hands it in. */
import { createContext, type ComponentType } from 'react';

export interface PopupPreviewProps {
  /** Stage key of the action (`Offer`, `Deposit` …). */
  stage: string;
  outcome: string;
  /** Stage keys hidden in the program being set up. */
  hidden: string[];
  onClose: () => void;
}
export const PopupPreviewContext = createContext<ComponentType<PopupPreviewProps> | null>(null);
