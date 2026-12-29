/**
 * Options of the Group by menu per Cultural Exchange table (prototype `GRP_FIX`, 7 Dec). The menu lists "None" first, then these, in this order.
 * Tracker: Stage, Visa status, Assigned to, Placement, Partner, Sponsor. Placements: Placement status, Sponsor, Assigned to, Visa status.
 */
export const GROUP_BY_OPTIONS = {
  ceTrack: ['Stage', 'Visa status', 'Assigned to', 'Placement status', 'Partner', 'Sponsor'],
  cePlace: ['Placement status', 'Sponsor', 'Assigned to', 'Visa status'],
} as const;

/** The rows of the Group by menu: "None" and then the table's options. */
export const groupByMenuItems = (table: keyof typeof GROUP_BY_OPTIONS): string[] => ['None', ...GROUP_BY_OPTIONS[table]];
