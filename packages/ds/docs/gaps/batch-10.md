# Gaps - batch 10 (Study Abroad domain components)

- Icons: the app's own icon table (130 icons) is not in the library Icon registry; it lives in `_shared/saIcons.ts` and `SaIcon`. Add the missing icons to the registry to remove it.
- Tokens: no token exists for LOGO_TINTS, the EG and MY flag colours, the map colours, `#ce8900`, and a few tints; they were mapped to the nearest token (see FALLBACK in the CSS notes).
- Fonts: Poppins is assumed from the base styles; the 3D Tia label uses the same family.
- Tia avatar: the 3D WebGL avatar engine (TiaAvatar) is not reproduced; `tia-head.webp` and `tia-full.webp` are used instead.
- Tia typing effect: built (`TypeText`, used by `TiaPanel` with `typing`); it is off under `prefers-reduced-motion`.
- GlobalSearch and TiaModal are not reachable in the embedded app, so they have no visual compare.
- Eligibility states other than "Check Eligibility" and the Outdated and Check soon freshness states need lead selection by UI clicks in the app; compared only by code review.
- Searchable Select: built (`SaSelect`: field, pill, chip, sort). The FinderFilterPanel uses it when given `lists`; ProposalBuilderForm still draws closed SelectButtons.
- Sample data: the full 100 schools, 380 programs, 12 students and the catalog now live in `packages/mocks` (`sa_finder__*`) and are loaded by the pages through the data layer (`registerSaCatalog`). `saData.ts` still holds the 27-school seed for component stories.
- State logic (store, routing, toasts) is replaced by props and callbacks.
- ProposalView: Arabic strings are included because the source has them; the project rule is English-only for now.
- Page shells (Shell, Crumbs, footers, device frame of the preview) are not part of these components.

## Added with the Program Finder and Catalog Setup pages
- Tokens: `#ce8900` -> c-yellow-600, `#f1ecf9` -> raw-f3eff9, `#ffe5e5` -> c-red-100, `#fff5f5` -> raw-fdf2f2, `#fffafa` -> raw-fbfafd, orange hover border `#ffd3a6` -> c-secondary-300, `#e6def3` hover -> c-primary-200.
- Embedded-app routes that are not built yet (school, program, compare, builder, proposal, setup wizard) are plain hash links; they show "Page not found" in the app.
- Add Schools drawer: the website tab is wired (lookup by link); the Excel upload tab opens but cannot read a file (no file chooser in `AddSchoolsDrawer`).
- Row menu of Catalog Setup: the library DropdownMenu only takes registry icons, so the visibility and agreement rows have no icon (only Remove has one).
- "Skip setup - load sample catalog (prototype only)" is kept because the prototype has it.
- Tia avatar stays an image (no 3D). The CRM-wide docked "Ask Tia" panel, the table toolbar compaction and the Excel reader are out of scope.
- The app state (saved, compare, added, catalog edits) lives in the tab, as in the prototype; nothing is saved.
- Compare: ProgramSearchBar still differs by 8 x 16 px from the prototype hero; tiny tags, MapCard 1 px and the FinderFilterPanel heights are unchanged (see compare/batch-10.md).
