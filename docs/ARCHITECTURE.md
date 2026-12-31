# Ticlick CRM — Production: architecture

**Production** is the React app in `apps/crm`. It is the reference the developers build the real Ticlick CRM from (Saeed, 8 Dec 2026): every new feature is added here, and in the end it holds the whole system. It does not replace the live CRM front end (crm.ticlickcrm.com), and it has no real backend or login: it runs on sample data.

**Build order (Saeed, 8 Dec 16:51):** Production now matches the last approved HTML prototype — v1.1.0 + the profile application-status dropdown (source `4cb1a0c`, `main` 60177e4 of `profsaid/ticlick-programs`). From now on **every new feature is built here first**. The HTML prototype is frozen at that version: it stays online as a record, and nothing new is built in it.

## 1. Repo layout

```
ticlick-newDS/                      npm workspaces
  apps/
    crm/                            @ticlick/crm — the Production app
      src/
        app/                        shell-level code: router, providers, guards, error / not-found pages
        data/                       the data layer: API contract, mock adapter, hooks
        shared/                     code used by 2+ features (tables fed by the data layer, states, wizard samples)
        features/<feature>/         one folder per CRM module
          routes.ts                 the feature's screens (path = prototype route)
          pages/<Page>.tsx          page components, one export per state (Default, …)
          <Page>.stories.tsx        stories of those pages (same titles and ids as before)
  packages/
    ds/                             @ticlick/ds — the design system: components, tokens, icons, Storybook, compare scripts
    mocks/                          @ticlick/mocks — sample data, one JSON file per resource
  scripts/check-boundaries.mjs      enforces the import rules below
  docs/ARCHITECTURE.md              this file
```

Features today: `leads`, `cultural-exchange`, `study-abroad`, `schools`, `programs`, `system-setup`, `placements`, `dashboard`, `tasks`, `reminders`, `universities`, `announcements`, `system-users`, `accounting`, `settings`, `knowledge-center` — the side-menu modules.

## 2. Commands (repo root)

| Command | What |
|---|---|
| `npm install` | installs every workspace |
| `npm run dev` | the app at http://localhost:5173 |
| `npm run build` / `npm run preview` | the app's production build in `apps/crm/dist` / serve it |
| `npm run storybook` | Storybook: design-system components + every page story |
| `npm run boundaries` | import-rule check |
| `npm run check` | boundaries + type-check + library build + app build + Storybook build. Run it before every commit |

Visual check of the components and pages against the prototype: `packages/ds/README.md` ("Checking a component against the prototype").

## 3. Import rules (checked by `npm run boundaries`)

```
@ticlick/ds  ←  shared/  ←  features/<x>  ←  app/
                 data/  ←———————————————————————┘
```

1. `packages/ds` never imports the app. It reads `@ticlick/mocks` only in stories and story samples.
2. `apps/crm/src/data` imports nothing else from the app.
3. `shared/` never imports `app/` or a feature.
4. A feature never imports another feature. Code two features need moves to `shared/` (UI pieces that are pure design go to `packages/ds`).
5. Features use `app/` only for `routes`, `providers` (hooks: `useSession`, `useFlag`, `useCan`) and the story decorator.
6. Only the data layer (and the Storybook decorator) reads `@ticlick/mocks`. Screens get data through `@crm/data`.

Import paths: `@/…` = the design system's source (`packages/ds/src`), `@crm/…` = this app's `src`, `@ticlick/mocks` = sample data.

## 4. Routes

- Hash routes with the **same URLs as the prototype**: `#leads`, `#leads/follow-ups`, `#tracker`, `#sa/tracker`, `#profile/<id>`, `#create/info` … The side menu's links (`href="#leads"`) work as they are. `#` alone opens Leads, like the prototype.
- Each feature lists its screens in `features/<feature>/routes.ts` with `defineRoutes(module, [...], defaults)`. `app/router.tsx` joins the lists. Pages are loaded on demand (one chunk per page).
- Every route passes through `app/Guarded.tsx`, in this order:
  1. **Feature flag** (`flag`) off → "Page not found".
  2. **Plan** (`plan: 'studyAbroad'`) not in the agency's plan → "Study Abroad isn't in your plan" (the prototype's page).
  3. **Permission** (`view:<module>`) missing → "You don't have access to this page".
- An unknown route → "Page not found" with the route in the text (prototype `pgNotFound`). A page that crashes → the shell + the error state with "Try again".

## 5. Data layer (`apps/crm/src/data`)

- `TiclickApi` is the only contract between screens and data: `get(resource)` today; create / update calls are added here, with the same shape for mock and backend.
- `createMockApi()` answers from `packages/mocks` (loaded as its own chunk the first time a screen needs data). The backend team writes a `createHttpApi()` with the same interface and passes it to `<AppProviders api={…}>` — no screen changes.
- Screens use hooks only: `useResource('tasks')` (TanStack Query: cache, retry, refetch). Shared tables do it for you: `<FixtureTable fixture="tasks" />`, `<FixturePageTable fixture="sa_tracker" />`, `<ResourceDataTable resource="sample__leads" columns={…} />`.
- Resources = the files in `packages/mocks/data`. To add one: add the JSON file, then run `python3 -I packages/mocks/scripts/gen-index.py`. Page fixtures were extracted from the prototype by `packages/mocks/scripts/extract.py`.

### Looking at the states

Add `?mock=` to the URL, **before** the `#`:

| URL | Shows |
|---|---|
| `/?mock=slow#tasks` | loading (skeleton rows for 2.5 s) |
| `/?mock=empty#tasks` | empty state (every list has no rows) |
| `/?mock=error#tasks` | error state with "Try again" |
| `/?plan=no-sa#sa/tracker` | an agency without Study Abroad |
| `/?flags=<name>#…` | a feature that is behind a flag (none right now) |

## 6. Session, plan, flags, permissions (`apps/crm/src/app`)

- `session.ts` — signed-in user + the agency's plan. Today a fixed sample: one Admin (the CRM's users are agency Admins), Study Abroad in the plan.
- `flags.ts` — features built but not approved: each new feature ships behind a flag that is off. "اعتمد" = turn it on; later delete the flag and the old path. No flag is open now (the Exit feature, approved as v1.1.0, shipped without one).
- `permissions.ts` — one `view:<module>` permission per module; Admin has all. Finer permissions (e.g. the commission column of Schools applications, rules doc) are added when the feature that needs them is built.
- Hooks: `useSession()`, `useFlag('<name>')`, `useCan('view:accounting')`.
- Status changes of a participant's program record (Exit feature): `shared/status/useStatusFlow.tsx` — menu row → confirm / exit dialog → save → toast with Undo. Local state today; it becomes a data-layer mutation when the backend exists.

## 7. Pages and stories

- A page module exports one component per state of that page (`Default`, `HostCompanies`, `Invoices` …). `routes.ts` says which export a route shows. The page story next to it renders the same exports, with the same story titles and ids as before the move — so the compare records in `packages/ds/docs/compare/` still apply (re-run 8 Dec: pages 55/57, batch 11 15/15, same as before).
- Page stories use the `withApp` decorator: the app's providers with every sample resource already in the cache, so the first frame shows the data.
- Pages are compositions of design-system components. A visual change goes into `packages/ds` (and its story + compare record), not into a page.

## 8. Adding a feature — checklist

1. Spec approved (project docs). Anything not in the spec: ask Saeed, or mark it **[OUT OF SCOPE – suggestion]**.
2. Branch `feature/<name>`.
3. Missing components → `packages/ds` first (component + stories + compare record). Frozen components (Table, Side Profile) only after Saeed's "فك التثبيت".
4. Data → a resource in `packages/mocks/data` + `gen-index.py`; screens read it with `useResource`.
5. Screens → `apps/crm/src/features/<feature>/pages`, routes in its `routes.ts`, behind a flag in `app/flags.ts` until approved.
6. Every screen: default, loading, empty, error, success, and permissions where they apply (check with `?mock=` and `?plan=`).
7. `npm run check` passes; stories added; compare re-run for the pages touched.
8. "اعتمد" → flag on, pull request into `staging`; `main` only after "merge into production" (§9).

## 9. Environments and release

| Environment | URL | Branch | Cloudflare Pages project |
|---|---|---|---|
| Staging | https://ticlick-stage.saeed.design | `staging` | `ticlick-stage` |
| Production | https://ticlick-production.saeed.design | `main` | `ticlick-production` |

- Both build with `npm ci && npm run build` and serve `apps/crm/dist` (Node 22). A push to the branch deploys it.
- **Release rule (Saeed, 8 Dec 21:57):** every change goes to `staging` first. It is merged into `main` (production) only after Saeed checks it on staging and says "merge into production".
- Work branches → pull request into `staging` → check on ticlick-stage → Saeed's word → merge `staging` into `main`.

## 10. Ask Tia

- **DS:** `packages/ds/src/components/organisms/AskTia/` (panel, header, composer, messages, views, 3D avatar, stories under `Organisms/AskTia/`). The panel plugs into the shell through `ShellSlotsProvider` / `useShellSlots` (`organisms/AppShell/ShellSlots.tsx`), read by `PageFrame` and `StatusBar` (`onAskTia`, `askTiaOpen`, `askTiaListening`).
- **App:** `apps/crm/src/features/tia/` (`TiaProvider`, intents, messages, sample-data helpers, sounds). Mounted by `WithAskTia` in `app/providers.tsx`, inside the router root. No feature flag.
- **Data:** reads through `useResource`; writes go through `queryClient.setQueryData(resourceKey(...))` with `staleTime: Infinity` on that key, and Undo restores the old rows. Leads table selection and filters reach Tia through `shared/tia/leadsTable.ts`.
- **3D Tia:** `tia-kit.js` is the prototype's engine bundle, untouched, loaded lazily with a script tag; still images when WebGL2 is missing.
- **Voice:** "Hey Tia" and dictation need SpeechRecognition (Chrome, Edge).
- **Program Finder** (`sa/finder`) keeps its own Tia: the status-bar button opens it (`finder-tia` window event). Its inner screens use Ask Tia.
- **Inner screens have addresses:** `#sa/finder/compare`, `/builder`, `/preview`, `/program-<id>`, `#sa/catalog/setup`, `/school-<id>` (`:screen?` + `screens` in `routes.ts`). Refresh, Back and links work; filters, trays and drafts live in the tab.
- Compare and gaps: `packages/ds/docs/compare/ask-tia.md`, `packages/ds/docs/gaps/ask-tia.md`.
- **TableToolbar** now fits one line (three compaction levels, ResizeObserver, `/` opens search, icon-only buttons get tooltips).

## 11. Not done yet (open)

- **Ask Tia:** notes and follow-ups are written to row fields, not note records; the lead profile ignores `:id` (see gaps file).
- **Interactions.** Tables filter, sort and page on their own; the participant profile changes status (complete, exit, move back, archive, delete, withdrawal requests) and sets the next follow-up date with Undo. Other edits are not saved through the data layer yet, and the shell's side-menu collapse / group toggles and the notifications panel are not wired to app state.
- **CE Tracker:** only the Profile stage's rows and the Completed / Exited / Archived rows are in the sample data; a stage tab returns to the Active view.
- **Profile tabs** Documents, Resume, Appointments, Payments and Activity Logs show the Application body (no sample data for them in the app yet).
- Profile routes accept `:id` but show the sample person.
- Wizard pages start from the prototype's default state (`shared/wizard-samples.ts`), not from data.
- Error and no-access copy is a placeholder (**[OUT OF SCOPE – suggestion]**): the prototype has no error state.
- Navigations made by the router write `#/leads` (with a slash); prototype links `#leads` work too.
- Package name: `@ticlick/ds` here and `@ticlick/ui` in `profsaid/ticlick-ui` — which one stays is an open decision.
