# Ticlick — component inventory v2 (prototype v1.0.0 → React + Storybook)

**Status: v2 — 7 Dec 2026 — all batches built (repo `profsaid/ticlick-newDS`, commit 4e7ebcc): 205 components + 18 table cells, 1,348 stories, 941 / 1,009 visual checks pass (see `docs/COVERAGE.md`). Added during the build: atom `TooltipProvider` (the prototype's global tooltip).** Source: prototype **v1.0.0** (tag `v1.0.0`, `main` 68fa731, artifact 1796581492-970b; copy in `scripts/ref/proto-src.html`). Replaces draft v1 (1 Dec, built on commit 3403dbe).
Project: `ticlick-storybook` (React 18 + TypeScript + Tailwind 3 tokens + Storybook 8). How components are made: `docs/BUILD-GUIDE.md`.

## Decisions (Saeed, 7 Dec 07:00)
| Id | Decision |
|---|---|
| Build | **React components written from scratch** (typed props), checked against the prototype story by story |
| S1 | **One library.** The embedded Study Abroad app's generic components (Button, Modal, DataTable, Tabs, Toggle, Pagination, Select…) are replaced by the CRM components; only its 31 domain components are added. Every visual difference is listed in the coverage report |
| S2 | **New repo** for this project (not inside `@ticlick/ui`) |
| S5 | **Start from zero** — React Phase 1 (1 Dec zip) is not used |
| Frozen | Table and Side Profile are frozen at v1.0.0: their React versions copy v1.0.0 exactly, no improvements |

Still open: S3 (official button sizes), S4 (token names for the raw values — they are `--raw-<hex>` variables for now, see Foundations › Colors), S7 (page-level error state — none in the prototype, not invented).

## What changed in the prototype since draft v1 (3403dbe → v1.0.0)
New functions: `appRing` `appCell` `appStOf` (Application ring + 8 statuses) · `dateCell` `pdCell` `datePop` `dlogOf` (Program dates cell + dates log) · `plCell` `plPop` `plCardHtml` `plDecide` `plAssignDlg` (Placement cell, review popover, hover card, assign dialog) · `invCell` `invDlg` `payDlg` (Invoice cell, Create Invoice drawer, Add payment drawer) · `siCard` `siDlg` `siMembers` (Screening interview card, Schedule Appointment drawer + interviewer sub-drawer) · `pvTabs` `pvGroup` `pvLeadOf` (side profile program tags, lead Status • Rank row) · `ncSeg` `ncOpts` `ncMatch` `noteColSpec` (Number of notes multi-select filter) · `noteRole` `notePartner` (Admin / Partner badge) · `fuDotOf` (follow-up dot) · `lpMajs` (Majors interested) · `t12` (12-hour time).
New CSS: `.mdrawer` `.drawer-in/out` `.sub-in/out/swap` (drawer + sub-drawer motion) · `.app-ring` `.app-cell` `.app-st` · `.pl-cell` `.pl-pill` `.pl-row` `.pl-dot` · `.inv-tbl` `.inv-sum` `.inv-add` · `.dlog` `.dl-dot` · `.pv-ptags` `.pv-ptag` `.pv-asg` `.pv-acts` · `.fc-ph1` (one-field phone editor) · `.subdd` (title dropdown) · `.nm-line` `.nm-mk` (name markers) · `.fu-dot` · `.doc-ico`.
Nothing was removed.

## Numbers
| Level | Count | Batch |
|---|---|---|
| Foundations | 6 pages (Colors, Typography, Spacing & control heights, Radii, Shadows, Icons) | 0 — done |
| Atoms | 35 | 1 |
| Molecules | 76 (+ 18 table cells inside DataTable) | 2–4 |
| Organisms | 55 (O-39 retired) | 5–8 |
| Page templates | 7 | 9 |
| Study Abroad domain | 31 | 10 |
| **Total components** | **204** | |
| Icons | 311 in 7 sets (309 unique) — `src/icons/registry.json` | 0 — done |

## Batches
| # | Content | Components |
|---|---|---|
| 0 | Foundations + Icon registry + Icon | done |
| 1 | Atoms | A-02 … A-35 |
| 2 | Molecules — overlays & navigation | M-01 … M-18, M-59 … M-62, M-69 |
| 3 | Molecules — fields & editors | M-19 … M-28, M-68 |
| 4 | Molecules — display, cards, cells | M-29 … M-58, M-63 … M-67, M-70 … M-76, table cells |
| 5 | Organisms — Table system (frozen) | O-07 … O-14 |
| 6 | Organisms — Side profile, profile and tabs (Side profile frozen) | O-16 … O-35, O-56 |
| 7 | Organisms — dialogs and drawers | O-36 … O-42, O-51 … O-55 |
| 8 | Organisms — shell, panels, kanban, wizard and builders | O-01 … O-06, O-15, O-43 … O-50 |
| 9 | Page templates + one page story per route | T-1 … T-7 |
| 10 | Study Abroad domain | D-01 … D-31 |
| 11 | Visual check of every story, coverage report | — |

## Atoms (35)
| # | Component | Prototype source | Stories |
|---|---|---|---|
| A-01 | Icon | `ic` `mi` `vx` `tci` `fgi` `fcIcon` `icOld` | done |
| A-02 | Logo | shell `#logo` `#logo-mark` | wordmark · mark |
| A-03 | Loader | `showLoader` `#loader` `.ld-t` `.ld-a` | brand overlay loader |
| A-04 | Spinner | `.spin` | default |
| A-05 | Button | `.btn` + variant classes | every variant · every height · left / right icon · default / hover / focus-visible / disabled |
| A-06 | IconButton | `.iconbtn`, status-bar buttons, row action buttons | 48 / 40 / 32 · bordered / ghost · open · danger |
| A-07 | DashedButton | `.dash` `.dash-btn` | default |
| A-08 | Checkbox | `.ck` | unchecked / checked / indeterminate · focus / disabled |
| A-09 | Radio | `userPop` radio, upload dialog privacy | off / on · disabled |
| A-10 | Switch | `.toggle` `.sfx-sw` `infoTg` `reqToggle` | off / on · with label |
| A-11 | TextInput | `.inp` | empty / value · focus / error / disabled |
| A-12 | FloatingLabelField | `.fl` (input, select, `.fl-box`) | input / select / box · focus |
| A-13 | Textarea | `.fc-ta`, reject note | default / focus / error |
| A-14 | SelectButton | `.sel-btn` `selField` | placeholder / value / open / error / disabled |
| A-15 | SearchInput | `toolbar` search, `.ddm-s` `.fc-srch` `.ff-srch`, side-menu search | toolbar (with `/` and clear) · in-menu · side menu (⌘K) |
| A-16 | NumberStepper | `.fc-step` | default · min / max |
| A-17 | DateTimeInput | native date / time in the appointment drawer, follow-up picker | date · time |
| A-18 | Kbd | `<kbd>` | default |
| A-19 | Avatar | `avatar` `npAv` `asgAv` `inits` `AV_PHOTO` `AV_TONES` | initials / photo · sizes · group |
| A-20 | Flag | `FC_FLAG`, `flagSvg`, `.fc-code-flag` | emoji · svg · globe (no code) |
| A-21 | Tag | `.pill` `.fc-pill` `.pstat` | every tone · sizes · with icon / dot · truncated |
| A-22 | RankTag | `rankTag` | Hot / Warm / Cold |
| A-23 | CountChip | `cntC` | number + icon · zero |
| A-24 | CountBadge | `.tab-n` `tabN` `fBadge` | tab count · filter count |
| A-25 | MoreChip | `.fc-more` (+n) | with tooltip list |
| A-26 | Tooltip | `.ttip` `.itip` | action · state · truncated value · placement |
| A-27 | InfoTip | `infoTip` | icon + tooltip |
| A-28 | Skeleton | `.skel` `.sk` `.lp-sk` `.ntf-sk` | line · block · list |
| A-29 | ProgressBar | `bar`, `.kbc-bars`, `npBars` row | value · tone |
| A-30 | DragHandle | `ic('drag')` `.drag-h` | default / dragging |
| A-31 | ColorSwatch | `.lsw` | off / on |
| A-32 | TextLink | "Open ›", "View all", red "Clear Selection" | default / danger / disabled |
| A-33 | ChannelIcon | `chIcon` `chIco` | WhatsApp, SMS, Email, Call, Facebook, Instagram |
| A-34 | ProgressRing **(new)** | `appRing` `.app-ring` | 0 % · partial · 100 % · status colours |
| A-35 | StatusDot **(new)** | `.pl-dot` `.dl-dot` `.fu-dot` | placement · dates log · follow-up red / blue |

## Molecules (76)
| # | Component | Prototype source | Stories |
|---|---|---|---|
| M-01 | Toast | `toast` `.tst-s` | plain · with Undo · "Undone" |
| M-02 | BigToast | `bigToast` `undoToast` `.tst-b` | success / danger / archive · sub text · Undo · timer bar |
| M-03 | DropdownMenu | `openMenu` `.popover.ddm` | ≤ 5 options / > 5 with search · groups · tick · danger · disabled with tip · no matches · list scrolls, search fixed (T-005) |
| M-04 | PickerPopover | `pickPop` | single / multi · search · footer (Clear all, Apply n) |
| M-05 | Popover | `.pop2` | header, body, footer |
| M-06 | Modal | `modal` `.overlay` `.modal` | widths · 1–3 actions |
| M-07 | ConfirmDialog | `modal` confirm uses | neutral / destructive |
| M-08 | SuccessModal | `successModal` `.okc` | animated check + actions |
| M-09 | Drawer | `.col-drawer` `.fdrawer` `.pv-drawer` | right drawer · light overlay / none |
| M-10 | Tabs | `.tabrow` `tabsRow` `npTabs` `leadTabs` `schTabs` | label · count · scrollable · active |
| M-11 | ProfileTabs | `.ptabs-f` | icon tabs · overflow · active |
| M-12 | PillTabs | `fuChips` `apTab` `docTab` `payTab` | 2–3 pills with counts |
| M-13 | SegmentedControl | `.seg2`, Table / Kanban switch, `planSeg` | 2–3 segments · icon |
| M-14 | StagePipeline | `.pipe` | 5, 6, 10 steps · done / current / todo |
| M-15 | PageTitle | `pageTitle` `crumbHead` `dashBtn` | icon + title · crumb · program chip · dashboard toggle |
| M-16 | ProgramChip | `.chip` `chip` | closed / open · count |
| M-17 | FilterChips | `filterChips` `.fchip` | chip with remove (panel and column filters, 6 Dec) · clear all |
| M-18 | QuickFilterChip | `.ff-chip` | off / on |
| M-19 | EditableField | `fc` `fcView` | every field type · empty / value / hover / editing / saved / locked / copy-on-click |
| M-20 | FieldEditor | `fcOpen` `.fc-ed-*` | Short Text · Long Text · Numbers · Date · Single · Multiple · Dropdown · Country · error |
| M-21 | OptionList | `.fc-list` `.ff-list` | single / multi · search · no results · footer · Select all / Clear Selection (note d) |
| M-22 | Calendar | `.fc-cal-*` | days · months / years · today · selected · Clear |
| M-23 | CountryCodePicker | `.fc-codes` `FC_CODES` | search · selected |
| M-24 | LabelForm | `lblForm` `lblCreateRow` | name + 14 swatches |
| M-25 | CopyText | `cpTxt` `cpBtn` | idle / copied ("Copy" tooltip) |
| M-26 | RichTextEditor | `editor` `.ed-box` | empty / filled · counter |
| M-27 | NoteEditor | `.ne-box` | toolbar · focus |
| M-28 | FileDropzone | `.upl-zone` `imgDrop` | empty / drag-over / chosen / uploading / done |
| M-29 | EmptyState | `emptyT` `.tbl-empty` + page ones | per message · with action |
| M-30 | Banner | hint, failed alert, SA approved strip, `hintBox` | info / danger / success / hint |
| M-31 | StatCard | `npKpi` `statCards` | value + label · sub · icon |
| M-32 | BarList | `npBars` `legend` | rows · tones |
| M-33 | Gauge | `gauge` | segments + total + legend |
| M-34 | Card | `.card` `.wcard` `npCard` `fcard` `dcard` | plain · titled · right action |
| M-35 | CollapsiblePanel | `panel` `lpanel` `.pcol-*` | open / closed · search · hint |
| M-36 | InfoField | `pvF` `info` `appSection` | label + value · empty "—" |
| M-37 | Pager | `pager` | range · page size · Go to page · numbers · disabled ends |
| M-38 | NoteComposer | `noteComposer` | editor + Save note + "+ Follow-up" |
| M-39 | NoteCard | notes rows | note · follow-up chip · ⋮ · Admin / Partner badge · partner read-only |
| M-40 | FollowUpChip | `fuChip` `fuChip2` | Overdue / Due today / Upcoming / Resolved |
| M-41 | AppointmentCard | `apptCard` | upcoming / past · Join Meeting / Go Location |
| M-42 | TaskRow | profile tasks | open / done |
| M-43 | ActivityLogRow | `actLogs` | grouped · empty period |
| M-44 | NotificationCard | `.ntf-c` | read / unread · icon tones |
| M-45 | KanbanCard | `kbCard` `.kbc` | next step / ready · progress · selected |
| M-46 | DocumentRow | `docsBlock` rows | status · date · actions |
| M-47 | DocumentStatusIcon | `docCell` `docSt` `.doc-ico` | Approved / Pending / Rejected / Notified / Not uploaded (icon only, note r) |
| M-48 | DocumentInfoPopover | `docInfo` | per status |
| M-49 | ProposalCard | `propCard` | program in a proposal |
| M-50 | QuestionCard | `qCard` | 20 question types · selected · core locked · required |
| M-51 | RuleCard | `ruleCard` | per type |
| M-52 | SortableListItem | `sortableList` | default / selected / dragging · tag · delete |
| M-53 | AddRow | `addRow` | icon + label + "+" · disabled |
| M-54 | PaymentPlan | `planBlock` `planRow` `planSeg` `planSumHtml` | full / installments · validation |
| M-55 | ChatMessage | `chatDraw` `cp-*` | incoming / outgoing / comment / template / voice / file · day · seen · AI |
| M-56 | ChatComposer | `chatDraw` composer | channel · As Comment · AI · recording · send |
| M-57 | SavedViewRow | `.vrow` | system / own · pinned · default |
| M-58 | ColumnRow | `.col-row` | visible / hidden · pinned · renamed ("Original:") · custom · dragging |
| M-59 | NavItem | `.menu-tab` | default / hover / active · group · collapsed |
| M-60 | NavSubItem | `.sub-tab` | default / active |
| M-61 | ProfileHeaderDropdown | `pDD` `dd` | lead source · level · program |
| M-62 | AccountButton | `#side-user` | expanded / collapsed · open |
| M-63 | ApplicationStatusCell **(new)** | `appCell` `appRing` `APP_STS` | 8 statuses (In progress … Archive) · % ring · menu with tick |
| M-64 | ProgramDatesCell **(new)** | `pdCell` `dateCell` `dateSt` | pending / approved / rejected / "+ Add dates" |
| M-65 | DatesLogPopover **(new)** | `datePop` `dlogOf` `.dlog` | current + timeline · Approve / Reject (waiting) · Edit dates |
| M-66 | PlacementCell **(new)** | `plCell` `plPop` `plCardHtml` `plState` | Unassigned / Selecting / Waiting approval (review popover) / Approved (hover card) / Rejected |
| M-67 | InvoiceCell **(new)** | `invCell` `invAmt` | paid green / partly / unpaid orange / overdue red · "+" |
| M-68 | PhoneEditor **(new, replaces the two-box phone)** | `.fc-ph1` | one field · flag follows code · globe · country list · empty saves |
| M-69 | SubPageDropdown **(new)** | `.subdd` `SUBDD_ICO` | title dropdown with tick · collapsed menu |
| M-70 | NameLine **(new)** | `.nm-line` `.nm-mk` `nameCell` | duplicate / archived markers · code line |
| M-71 | NoteRoleBadge **(new)** | `noteRole` | Admin / Partner |
| M-72 | ProgramTags **(new)** | `pvTabs` `.pv-ptags` | 1 tag · up to 4 · "+n more" menu · chosen |
| M-73 | ScreeningInterviewCard **(new)** | `siCard` | empty "+ Schedule interview" · Online / Onsite · notes |
| M-74 | AssigneeDropdown **(new)** | `asgC` `.pv-asg` | search · Unassigned · tick · avatar |
| M-75 | NotesCountFilter **(new)** | `ncSeg` `ncOpts` `ncLabel` | No notes / 1 note / 2 notes… multi · with date presets |
| M-76 | LeadStatusRankRow **(new)** | `pvLeadOf` side profile row | Status • Rank editable |

**Table cells** (inside O-07, one story each): NameCell, AssigneeCell, PartnerCell, ProgramsCell (1 tag + "+n", T-003), LabelsCell, NotesCell (+ follow-up dot), StageCell (+ ready tick), StatusCell, CountryCell, SchoolCell, DateCell, DocumentCell, EnrollCell, ActionsCell, PhoneCell, EmailCell, ScreeningInterviewCell (date + 12-hour time), AppointmentCell.

## Organisms (55)
| # | Component | Prototype source | Stories |
|---|---|---|---|
| O-01 | SideMenu | `renderMenu` `menuActive` | expanded / collapsed · accordion · active · search |
| O-02 | StatusBar | `#statusbar` | title + Ask Tia + Tasks + Notifications + Inbox |
| O-03 | AppShell | `initShell` | side menu + status bar + page |
| O-04 | UserMenu | `userPop` | organisations · links · Sound effects · Logout |
| O-05 | NotificationsPanel | `ntfOpen` `ntfDraw` | All / Unread · groups · Mark all as read · loading · empty |
| O-06 | CommandPalette | `openCmdk` | pages · query · no results |
| O-07 | DataTable **(frozen)** | `tableHtml` `npTbl` `objTbl` | full / compact / bare · header · row states · sticky · groups · calculate · sub-rows · empty · loading · truncation |
| O-08 | TableToolbar **(frozen)** | `toolbar` `tbar` | search · Filter · Group by · Saved Views · switch · Add · settings |
| O-09 | BulkActionBar **(frozen)** | `bulkBar` | n selected + actions |
| O-10 | FilterPanel **(frozen)** | `filterPanel` `filterModal` `filterBody` | popover / drawer · fields · date presets · Assignee first · footer |
| O-11 | ColumnFilterPopover **(frozen)** | `colFiltPop` `colDatePop` | choice list · date presets · notes |
| O-12 | SavedViewsMenu **(frozen)** | `viewsPop` `vForm` `viewEdit` | system / own · save · dirty |
| O-13 | ColumnSettingsDrawer **(frozen)** | `colSettings` | show / hide · reorder · pin · rename · footer after change |
| O-14 | CustomColumnDrawer **(frozen)** | `cxAddDrawer` | 9 types · edit |
| O-15 | KanbanBoard | `kbBoard` | columns · counts · minimised · open card |
| O-16 | NotesPopover | `notePop` | composer · list · empty |
| O-17 | EnrollPopover | `enrollPop` | programs · Enrolled · confirm |
| O-18 | SideProfile **(frozen)** | `pvHtml` `pvCard` `pvSec` `pvTabs` | lead / participant · program tags · Status • Rank row · Assigned to · cards · prev / next · settings |
| O-19 | ChatPanel | `chatOpen` `chatDraw` | conversation · beside side profile |
| O-20 | ApplicationReviewPeek | `saPeek` | n of m · Approve / Reject |
| O-21 | ProfileHeader | `profShell` | lead / participant / student |
| O-22 | ApplicationTab | `exProfBody` `wtAppTab` `saAppTab` | sections · view / edit · SA strip |
| O-23 | ResumeTab | Resume | toolbar + CV page |
| O-24 | StagesTab | Stages | empty · progress |
| O-25 | PlacementsTab | Placements | empty + Create Placement |
| O-26 | AppointmentsTab | `apptTab` | Upcoming / Past / Date Range · loading |
| O-27 | DocumentsTab | `docsBlock` | required / other · request / provide |
| O-28 | NotesTasksTab | `notesTasks` | Notes / Tasks · empty |
| O-29 | ActivityLogsTab | `actLogs` | groups · date |
| O-30 | PaymentsTab | Payments | Invoices / Payments |
| O-31 | VisaInfoTab | Visa Info | locked + Unlock |
| O-32 | FlightInfoTab | Flight Info | as built |
| O-33 | ProposalsTab | `proposalsTab` | switcher · Programs / Compare |
| O-34 | UniversityApplicationsTab | `saProfBody` | table + Add |
| O-35 | ProgramsInterestedTab | Programs / Majors Interested | multi-select like the cell |
| O-36 | UploadDialog | `uploadDlg` `bulkUploadModal` | single / bulk · privacy · progress |
| O-37 | DocumentViewer | `docViewer` | statuses · toolbar · history · Approve / Reject |
| O-38 | DocumentRequestDialog | `xdocReqDlg` `docAddDlg` | request / provide |
| O-39 | — | replaced by O-52 (Schedule Appointment drawer, 6 Dec) | — |
| O-40 | RejectDialog | `saRejectDlg`, document reject | reasons → text box (note s) · error |
| O-41 | ChannelDialog | `lpChannel` | WhatsApp / Email / Call |
| O-42 | UniversityApplicationsSubTable | `saSubRows` `uaRow` `uaNext` `uaMenu` | next action · ⋮ |
| O-43 | WizardFrame | `wizFrame` `stepper` `wstepper` | 3 / 4 / 5 steps · footer |
| O-44 | ProgramInfoForm | `stepInfo` `stepInfoSA` | Exchange / Study Abroad · errors |
| O-45 | SchoolsStep | `stepSchools` | countries · schools |
| O-46 | StagesBuilder | `stepStages` | navigator · editor · rules |
| O-47 | ApplicationBuilder | `appBody` `stepApp` `coreApp` `renderQs` | program / core · panels |
| O-48 | DocumentsBuilder | `docsBody` `stepDocs` `coreDocs` | custom / fixed · selected |
| O-49 | CoreApplicationIntro | `coreCreation` `coreModTabs` | explainer · status card |
| O-50 | TemplateDialog | `tplOpen` `tplDraw` `addSecModal` | preview · add section |
| O-51 | DrawerDialog **(new)** | `modal({drawer, sub})` `.mdrawer` | drawer · with sub-drawer · open / close motion · reduced motion |
| O-52 | ScheduleAppointmentDrawer **(new)** | `siDlg` `apptDlg` | Online / Onsite · Choose / Add interviewer sub-drawer · errors · reschedule |
| O-53 | CreateInvoiceDrawer **(new)** | `invDlg` | customer · dates · products · discount % / $ · total · confirm |
| O-54 | AddPaymentDrawer **(new)** | `payDlg` | amount ≤ remaining · method · note |
| O-55 | AssignPlacementsDialog **(new)** | `plAssignDlg` `assignPlacements` | choose placements · skipped rows |
| O-56 | ScreeningInterviewNotes **(new)** | interview notes pop-up | list · add / edit / delete + Undo |

## Page templates (7) — batch 9
T-1 ListPage (`npShell` `paxPage` `trackPage`) · T-2 ProfilePage (`profShell`) · T-3 WizardPage (`wizFrame`) · T-4 DashboardPage (`pgDashboard`) · T-5 SettingsPage (`pgSettings`) · T-6 MessagePage (`pgNotFound` `pgNoSub` `pgBrand`) · T-7 KnowledgeCenterPage (`pgKnowledge`). One "Pages/…" story per prototype route (41).

## Study Abroad domain (31) — batch 10
D-01 ProgramSearchBar · D-02 FinderFilterPanel · D-03 RangeSlider · D-04 NumStepper · D-05 ProgramCard · D-06 EligibilityChip · D-07 FreshnessTag · D-08 RecognitionTag · D-09 CompareTray · D-10 CompareTable · D-11 TiaPanel · D-12 TiaSearching · D-13 TiaModal · D-14 ProposalBuilderForm · D-15 ProposalView · D-16 CrmProposalCard · D-17 SchoolHero · D-18 KeyFact · D-19 MapCard · D-20 StatBars · D-21 AgencyCard · D-22 SchoolAgreement · D-23 ProgramHeaderCard · D-24 IntakesTable · D-25 RequirementsCard · D-26 StartApplicationDialog · D-27 ReportDialog · D-28 CountryCard · D-29 SchoolRow · D-30 AddSchoolMenu / AddSchoolsDrawer · D-31 VisibilityStep. Source: the embedded app in `<script id="sa-src">` (React + htm), functions of the same names.

## Not built (unreachable in v1.0.0)
`pgPartsOld` `pgParts` `pgProgs` `paxOld`, old `cfPanel()` body, `icOld` / `miOld` / `kebabOld` as components (their icons are in the registry as `p:`), never-called `viewChip` `fieldsGrid` `plusC` `leadSeg` `fcIcon` (icons kept as `ft:`), CSS classes with no JS use (`btn-s2`, `cell-dd`, `chat-*` …), embedded-app screens the CRM redirects (`Sidebar`, `Topbar`, `ScreenParticipants` …).
