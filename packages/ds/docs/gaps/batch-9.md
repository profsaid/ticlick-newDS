# Batch 9 gaps

Pieces with no library component (built from plain markup or class overrides):
- `npAct` row-action buttons (p-1.5 rounded-lg): `IconButton` ghost with class overrides.
- Dashboard filter chips (Program Name, Last 30 Days, All staff) in `pgDashboard`.
- Knowledge Center search label (`bg-primary-30`) in `pgKnowledge`.
- Settings Integration cards and Connect/Manage buttons, Brand Theme link button (`pgSettings`).
- Workspace chip icon is not orange (`ProgramChip` toolbar variant forces orange).
- `npWho`: `NameAvatar` plus text.
- Profile pages (`profShell`): channel buttons, Add label, Archive and Enroll buttons, lead info row (`lpInfo`), Study Abroad side cards (Documents, School applications, `saAppTab`) are plain markup (`src/pages/_shared/profile.tsx`).
- `pgNoSub`: feature cards and video slot are plain markup.
- Schools page "Manage in Catalog Setup" built as a primary Add button; check the variant.

Differences from the prototype:
- Study Abroad Applications: tab row icons and the pinned Application status column are missing.
- Study Abroad Schools applications: column-header and tab icons are missing.
- Pager totals differ everywhere (fixtures hold 25 rows).
- Dashboard "Active Programs" KPI icon is blank in the prototype.
- Core creation: "Prototype only: fill with sample data" link not built (batch 8 gap).

Waiting for batch 10:
- `sa/finder` and `sa/catalog` (`pgFrame`, embedded Study Abroad app) are placeholder stories (`Pages/Study Abroad/Embedded App`).
