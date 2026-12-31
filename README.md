# Student Portal — React prototype

Clickable prototype of the Levntura student portal. Sample data only, no backend: everything is kept in the browser's localStorage.

- Live: https://ticlick-portal.saeed.design (Cloudflare Pages project `ticlick-portal`, built from branch `student-portal`)
- Business logic: the live portal (portal.ticlickcrm.com), read on 29 Dec 2026
- Design and sizes: Figma Student-Protal, pages Web Platform and Mobile Application
- This branch has its own history. It shares nothing with `main` or `staging` — do not merge it.

`npm ci`, then `npm run dev` or `npm run build` (output `dist`).

| Path | What |
|---|---|
| `src/store.tsx` | Sample data and the rules read from the live portal (tabs, placements, invoices) |
| `src/questions.ts` | The real application: 11 sections, 141 questions |
| `src/ui.tsx` | Shared components |
| `src/phone.tsx` | A computer window from 480 to 1023 px wide shows the portal inside a phone (iframe, 402 px). Real phones and tablets get the page itself |
| `src/picker.tsx` | Date and time picker of the CRM prototype, used by every date and time `Input` |
| `src/pages/dates.tsx` | The student's program dates pop-up and the placement dates rule (`within`) |
| `src/pages/*` | One file per module |
| `/levntura-eg/states` | Control page for agency-side states. Not part of the portal |
