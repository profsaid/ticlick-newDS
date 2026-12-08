# Gaps — batch 2b (molecules: navigation and tabs)

- Tabs: the prototype adds module-tab icons at runtime with `decorateTabs()` (keyword table `TAB_ICO`); the component only draws an icon when `icon` is passed, so callers must pass it (stage tabs: never).
- NavItem / NavSubItem / AccountButton: collapsed look depends on the shell (`body.menu-collapsed`, `#menu-tabs`, `#side-user` ids) and on the side menu being 80 px wide (set by inline style in the prototype JS, not CSS); stories toggle the body class.
- NavItem: active icon is a different bold glyph (`tcb:` / `miB`); caller passes `icon` and `activeIcon`. Only `tc:` icons were checked; `mi()`-style names (e.g. `taskSquare`, `math`) need registry names via the `v:` alias.
- NavItem hover/focus and hover-driven states (`.menu-tab`, `.sub-tab`, `.chip`, `.pill`, `.fchip` buttons) are CSS-only; no stories force them.
- AccountButton: chevron stroke is hard-coded `#584777` in the prototype's SHELL_ICONS (grey-800 on the dark menu); reproduced with `var(--c-grey-800)`. Avatar photo is initials in the prototype (GAP comment there).
- ProgramChip: three prototype variants (`.chip`, `.chip` with `!h-8` overrides, `tbChip`) are one component with `variant`; `open` only sets `aria-expanded` (no extra style in the prototype).
- SubPageDropdown / ProfileHeaderDropdown / ProgramChip / AccountButton: trigger only; the menu is DropdownMenu (WithMenu story added for SubPageDropdown only; the others need the prototype's per-menu item lists: lead source, level, program, org list, which are not in this batch).
- PillTabs: the prototype has three count styles (`tab-n`, small grey, ` (n)`) and a separate bordered Unresolved / Resolved pill at line 2904 (`border-primary-100` when on) that is not exposed; `fuChips` (chip variant) is.
- SegmentedControl: Compare operator `ncSeg` (`.seg2` with `data-ncseg`) uses the same seg2 variant; no separate story.
- PageTitle: `mi()` module icons (`MOD_ICO` for modules without a PAGE_ICO) not enumerated; caller passes `icon`.
- Raw tokens: none missing.
