# Compare — batch 2b (molecules: navigation and tabs)

70 stories, 70 at <= 2 % mismatch, 0 above. Full records (expression, setup, selectors) in `batch-2b.json`; images in `out/compare/batch-2b/`.

Notes:
- The prototype's `decorateTabs` adds keyword icons to `.tabrow` tab buttons after render (not to `data-tico` / stage tabs); the Tabs stories pass the same icons through the `icon` prop.
- Collapsed NavItem / AccountButton are compared against the live shell (`body.menu-collapsed`, side menu width 80 px).
- sub-page-dropdown--menu-open: capture size differs by 6 px, pixel mismatch 0.
- Highest non-zero: filter-chips 0.41 %, pill tabs 0.63 %, with-menu 1.18 %.
