# Ticlick CRM — Production

The reference the developers build the Ticlick CRM from: the design system, the sample data and the CRM app in one repo. Every new feature is added here.

| Workspace | What |
|---|---|
| [`apps/crm`](apps/crm) | **`@ticlick/crm`** — the Production app: every screen of the CRM, same routes as the prototype, a data layer on sample data |
| [`packages/ds`](packages/ds) | **`@ticlick/ds`** — the design system: every element of the approved prototype as a React component, in Storybook, checked against the prototype |
| [`packages/mocks`](packages/mocks) | **`@ticlick/mocks`** — sample data, one JSON file per resource |

```bash
npm install
npm run dev          # the app → http://localhost:5173/#leads
npm run storybook    # components + page stories → http://localhost:6006
npm run check        # import rules, types, builds — run before every commit
```

How it fits together, the rules, and how to add a feature: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

English UI, LTR, light mode only. Source of truth for the design: the approved HTML prototype (`profsaid/ticlick-programs`).
