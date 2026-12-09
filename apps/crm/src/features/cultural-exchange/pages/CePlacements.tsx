// Page `CePlacements` — one component per state; ../routes.ts says which one each route renders.
import { ProgramTablePage } from '@crm/shared/table/ProgramTablePage';
import { CONTROLS } from '@crm/shared/table/controls';

/** `#placements` — `pgCePlace`: 24 columns, placement state per participant; every participant of the chosen program (the program switcher in the status bar). */
export const Default = () => <ProgramTablePage controls={CONTROLS['placements']} route="placements" resource="ce-placements" countKey="cePlace" />;
