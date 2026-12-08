# Compare - batch 10 (Study Abroad)

Source: embedded app in `scripts/ref/proto-src.html`, mounted in the shadow root `#sa-host`. Target: same size and mismatch up to 2%.

| Story | Mismatch | Size | Note |
|---|---|---|---|
| programsearchbar--default | 4.22% | differs | Size differs by 8 x 16 px: the proto bar sits inside the finder hero with its own padding; the story draws the bar alone. Library Button replaces the proto button. |
| programcard--default | 0.02% | same |  |
| recognitiontag--recognised | 7.9% | same | Tiny element (about 100 x 24 px): 7.9% comes from sub-pixel position and approximated flag colours. Same tag inside a full card matches at 0.02%. |
| freshnesstag--fresh | 8.51% | same | Tiny element: sub-pixel position, and the dot colour is mapped to the nearest token. Inside a full card it matches at 0.02%. |
| freshnesstag--outdated | not measurable | same | The first 10 finder cards of v1.2.0 data show no Outdated tag, so the prototype element does not exist. See freshnesstag--fresh. |
| eligibilitychip--check-eligibility | 0.0% | same |  |
| numstepper--default | 0.45% | same |  |
| rangeslider--any | 0.0% | same |  |
| programsearchbar--with-query | 4.13% | differs | Size differs by 8 x 16 px: the proto bar sits inside the finder hero with its own padding; the story draws the bar alone. Library Button replaces the proto button. |
| comparetray--compare | 0.07% | same |  |
| comparetable--two-programs | 0.19% | same |  |
| keyfact--default | 0.0% | same |  |
| keyfact--long-value | 0.0% | same |  |
| statbars--top-disciplines | 0.0% | same |  |
| statbars--program-levels | 0.0% | same |  |
| mapcard--all-campuses | 2.43% | differs | 1 px height difference and the map colours mapped to the nearest tokens (no map tokens exist). |
| finderfilterpanel--default | 9.49% | differs | Proto screenshot is clipped at 902 px by the viewport (real height 2224 px), so the mismatch is not meaningful. Story is 2107 px: library SelectButton (48 px) replaces the proto Select field, TextInput replaces TextField. |
| finderfilterpanel--all-sections-open | 9.33% | differs | Proto screenshot is clipped at 902 px by the viewport (real height 2224 px), so the mismatch is not meaningful. Story is 2107 px: library SelectButton (48 px) replaces the proto Select field, TextInput replaces TextField. |
| tiapanel--welcome | 27.33% | same | Same size. Difference is the 3D Tia avatar (WebGL engine) replaced by the tia-full image, and typed-text greeting shown static. |
| agencycard--with-agreement | 0.29% | same |  |
| schoolhero--with-cover-photo | 1.51% | same | Library Button and Tag replace the proto ones; logo and cover come from the same webp assets. |

## Differences caused by replaced generic components (decision S1)

- Button, IconButton, Checkbox, Switch, TextInput, Textarea, SelectButton, Tabs, PillTabs, Modal, Drawer, Banner, EmptyState, Avatar, DropdownMenu and FileDropzone come from the library; their radii, heights and focus rings follow the library, not the embedded CSS.
- Select fields are drawn closed with SelectButton (no menu).
- Tia avatar is an image, not the 3D engine.
- Colours with no token were mapped to the nearest token.
- Stories not compared (no way to reach them without UI clicks): GlobalSearch, TiaModal, TiaSearching, ProposalView, ProposalBuilderForm, AddSchoolMenu, AddSchoolsDrawer, SchoolAgreement, VisibilityStep, ReportDialog, StartApplicationDialog, CrmProposalCard, ProgramHeaderCard, IntakesTable, RequirementsCard, CountryCard, SchoolRow, EligibilityChip (other states), Outdated freshness.

## Pages (rows in compare/batch-9.json)

| Story | Mismatch | Size |
|---|---|---|
| program-finder--default | 0.77% | same |
| program-finder--with-query | 0.75% | same |
| program-finder--filters-applied | 0.91% | same |
| catalog-setup--default | 0.90% | same |

Component rows: 12 of 21 within 2% and same size (unchanged from before).
