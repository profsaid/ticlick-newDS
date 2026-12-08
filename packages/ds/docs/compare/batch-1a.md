# Compare — batch 1a (atoms A-02 … A-18)

Method: `scripts/compare.py` per story; prototype side = the prototype's own markup evaluated in `scripts/ref/proto-offline.html` (expressions use the prototype's `ic()` / `vx()` helpers, or the literal prototype markup copied from `proto-src.html`). Story side = `npx storybook build` of this batch. Images: `out/compare/1a/<story-id>-side.png`.

Summary: **87 stories, 85 at ≤ 2 % mismatch**; 2 above 2 % (spinner animation angle; floating-label native `select`, see notes). Same size everywhere except the width / height notes below.

Conditions of this run (important):
- Not reproducible on the prototype side: `:hover` (no story forces hover; hover rules are plain CSS on `.btn-*`, `.iconbtn`, `.dash`, `.ck`, `.inp`, `.sel-btn`) and Button `:focus-visible`. The `*--focus` stories call `.focus()` on both sides, so they are compared.
- Compared with Storybook layout `padded`. With the project default `centered` the element lands on a half pixel and every screenshot is 1 px larger, which gives 10–25 % mismatch on small controls (capture artefact, not a markup difference). Component code is identical in both builds.
- `src/styles/index.css` has `@import './prototype.css'` after the `@tailwind` lines, so Vite drops it (warning "@import must precede all other statements") and the built Storybook has NO prototype CSS (`.btn`, `.inp`, `.fl`, `.ck` … are unstyled). The comparison was run on a copy of the project where prototype.css was inlined at the same place. See `docs/gaps/batch-1a.md`.

| story id | prototype expression | mismatch % | note |
|---|---|---|---|
| atoms-button--primary | ``<button class="btn btn-p h-10 px-4">${ic('add',20)}Add Leads</button>`` | 0.00 | ok |
| atoms-button--white | ``<button class="btn btn-w h-10 px-4">${ic('export',20)}Export selected</button>`` | 0.00 | ok |
| atoms-button--orange | ``<button class="btn btn-o h-11 px-4">Review</button>`` | 0.00 | ok |
| atoms-button--grey | ``<button class="btn btn-g h-11 px-4">Cancel</button>`` | 0.00 | ok |
| atoms-button--outline | ``<button class="btn btn-ol h-12 px-5">Learn more</button>`` | 0.00 | ok |
| atoms-button--success | ``<button class="btn btn-gr h-11 px-4">Approve &amp; next</button>`` | 0.00 | ok |
| atoms-button--soft-orange | ``<button class="btn btn-sor h-8 px-3 !text-xs">Review</button>`` | 0.00 | ok |
| atoms-button--text | ``<button class="btn h-10 px-4 text-grey-600 hover:text-primary-1000">Clear Selection</button>`` | 0.00 | ok |
| atoms-button--danger | ``<button class="btn h-10 px-4 bg-red-600 text-white hover:bg-red-700">Delete</button>`` | 0.00 | ok |
| atoms-button--danger-soft | ``<button class="btn h-9 px-4 !text-sm bg-red-100 text-red-700 hover:bg-red-200">Reject</button>`` | 0.00 | ok |
| atoms-button--success-soft | ``<button class="btn h-9 px-4 !text-sm bg-green-100 text-green-700 hover:bg-green-200">Accept</button>`` | 0.00 | ok |
| atoms-button--height-32 | ``<button class="btn btn-w h-8 px-3 !text-xs">Height 32</button>`` | 0.00 | ok |
| atoms-button--height-36 | ``<button class="btn btn-w h-9 px-4 !text-sm">Height 36</button>`` | 0.00 | ok |
| atoms-button--height-40 | ``<button class="btn btn-w h-10 px-4">Height 40</button>`` | 0.00 | ok |
| atoms-button--height-44 | ``<button class="btn btn-w h-11 px-4">Height 44</button>`` | 0.00 | ok |
| atoms-button--height-48 | ``<button class="btn btn-w h-12 px-5">Height 48</button>`` | 0.00 | ok |
| atoms-button--left-icon | ``<button class="btn btn-p h-10 px-4">${ic('add',20)}Add Leads</button>`` | 0.00 | ok |
| atoms-button--right-icon | ``<button class="btn btn-w h-10 px-4">Group by${ic('chevD',16)}</button>`` | 0.00 | ok |
| atoms-button--disabled | ``<button class="btn btn-p h-10 px-4" disabled>Save</button>`` | 0.00 | ok |
| atoms-button--loading | ``<button class="btn btn-p h-12 px-5"><span class="spin" aria-hidden="true"></span>Enrolling…</button>`` | 0.47 | ok |
| atoms-icon-button--size-48 | ``<button class="iconbtn !h-12 !w-12" aria-label="Delete reminder">${ic('trash',18)}</button>`` | 0.00 | ok |
| atoms-icon-button--size-40 | ``<button class="iconbtn" aria-label="Edit">${ic('edit',20)}</button>`` | 0.00 | ok |
| atoms-icon-button--size-36 | ``<button class="iconbtn !w-9 !h-9" aria-label="Edit">${ic('edit',20)}</button>`` | 0.00 | ok |
| atoms-icon-button--size-32 | ``<button class="iconbtn !w-8 !h-8 !rounded-lg" aria-label="Edit">${ic('edit',20)}</button>`` | 0.00 | ok |
| atoms-icon-button--size-28 | ``<button class="iconbtn !w-7 !h-7 !rounded-md" aria-label="Edit">${ic('edit',16)}</button>`` | 0.00 | ok |
| atoms-icon-button--status-bar | ``<button class="w-12 h-12 flex items-center justify-center rounded-2xl border border-primary-200 hover:bg-primary-50" aria-label="Search">${ic('search',24)}</button>`` | 0.00 | ok |
| atoms-icon-button--ghost | ``<button class="p-1 rounded hover:bg-primary-100" aria-label="View">${ic('eye',20,'#584777')}</button>`` | 0.00 | ok |
| atoms-icon-button--open | ``<button class="iconbtn !bg-primary-100 !border-primary-300" aria-label="Board view">${ic('layers',20)}</button>`` | 0.00 | ok |
| atoms-icon-button--danger | ``<button class="p-1 rounded hover:bg-red-100" aria-label="Delete">${ic('trash',20,'#E02424')}</button>`` | 0.00 | ok |
| atoms-dashed-button--default | ``<div style="width:360px"><button class="dash h-11 inline-flex items-center justify-center gap-2">${ic('plus',16,'#5B31AA',2)}Add option</button></div>`` | 0.00 | ok |
| atoms-dashed-button--compact | ``<div style="width:360px"><button class="dash h-10 px-4 inline-flex items-center gap-2 text-[13px] !font-normal">${ic('plus',16,'#5B31AA',2)}Link any answers with date</button></div>`` | 0.00 | ok |
| atoms-checkbox--unchecked | ``<input type="checkbox" class="ck" aria-label="Select row">`` | 0.00 | ok |
| atoms-checkbox--checked | ``<input type="checkbox" class="ck" checked aria-label="Select row">`` | 0.00 | ok |
| atoms-checkbox--indeterminate | `setup `document.body.innerHTML='<div id="t"><input type="checkbox" class="ck" aria-label="x"></div>';document.querySelector('#t input').indeterminate=true;` + element `#t > input`` | 0.00 | ok |
| atoms-checkbox--focus | `setup `document.body.innerHTML='<div id="t"><input type="checkbox" class="ck" aria-label="x"></div>';document.body.style.background='#fff';document.querySelector('#t input').focus();` + element `#t > input`` | 0.00 | focus applied by script on both sides; ok |
| atoms-checkbox--disabled | ``<input type="checkbox" class="ck" checked disabled aria-label="Select row">`` | 0.00 | ok |
| atoms-radio--off | ``<input type="radio" name="demo" class="mt-1">`` | 0.00 | ok |
| atoms-radio--on | ``<input type="radio" name="demo" class="mt-1" checked>`` | 0.00 | ok |
| atoms-radio--disabled | ``<input type="radio" name="demo" class="mt-1" disabled>`` | 0.00 | ok |
| atoms-radio--account-off | ``<div style="display:inline-flex"><span class="w-5 h-5 rounded-full border-2 border-grey-300 shrink-0"></span></div>`` | 0.00 | ok |
| atoms-radio--account-on | ``<div style="display:inline-flex"><span class="w-5 h-5 rounded-full bg-primary-1000 inline-flex items-center justify-center shrink-0"><span class="w-2 h-2 rounded-full bg-white"></span></span></div>`` | 0.00 | ok |
| atoms-radio--pick-off | ``<button class="w-4 h-4 rounded-full border border-grey-300 flex items-center justify-center shrink-0" role="radio" aria-checked="false" aria-label="Select option"></button>`` | 0.00 | ok |
| atoms-radio--pick-on | ``<button class="w-4 h-4 rounded-full border border-primary-1000 flex items-center justify-center shrink-0" role="radio" aria-checked="true" aria-label="Select option"><span class="w-2 h-2 rounded-full bg-primary-1000"></span></button>`` | 0.00 | ok |
| atoms-switch--off | ``<div style="display:inline-flex"><button type="button" class="toggle" role="switch" aria-checked="false" aria-label="Required"></button></div>`` | 0.00 | ok |
| atoms-switch--on | ``<div style="display:inline-flex"><button type="button" class="toggle" role="switch" aria-checked="true" aria-label="Required"></button></div>`` | 0.18 | ok |
| atoms-switch--with-label | ``<div style="display:inline-flex"><span class="inline-flex items-center gap-2 text-sm text-grey-700">All year round<button type="button" class="toggle" role="switch" aria-checked="false" aria-label="All year round"></button></span></div>`` | 0.00 | ok |
| atoms-switch--with-label-on | ``<div style="display:inline-flex"><span class="inline-flex items-center gap-2 text-sm text-grey-700">All year round<button type="button" class="toggle" role="switch" aria-checked="true" aria-label="All year round"></button></span></div>`` | 0.00 | ok |
| atoms-switch--sound-off | ``<div style="display:inline-flex"><span class="sfx-sw" aria-hidden="true"></span></div>`` | 0.00 | ok |
| atoms-switch--sound-on | ``<div style="display:inline-flex"><span class="sfx-sw on" aria-hidden="true"></span></div>`` | 0.00 | ok |
| atoms-text-input--empty | ``<div style="width:360px"><input class="inp " placeholder="Enter program Name" aria-label="Program Name"></div>`` | 0.00 | ok |
| atoms-text-input--value | ``<div style="width:360px"><input class="inp " value="Work and Travel USA" placeholder="Enter program Name" aria-label="Program Name"></div>`` | 0.00 | ok |
| atoms-text-input--focus | `setup `document.body.innerHTML='<div id="t" style="width:360px"><input class="inp" placeholder="Enter program Name" aria-label="Program Name"></div>';document.body.style.background='#fff';document.querySelector('#t input').focus();` + element `#t`` | 0.00 | focus applied by script on both sides; ok |
| atoms-text-input--error | ``<div style="width:360px"><input class="inp !border-red-600" placeholder="Enter program Name" aria-label="Program Name"></div>`` | 0.00 | ok |
| atoms-text-input--disabled | ``<div style="width:360px"><input class="inp opacity-50 cursor-not-allowed" disabled value="Work and Travel USA" placeholder="Enter program Name" aria-label="Program Name"></div>`` | 0.00 | ok |
| atoms-text-input--height-44 | ``<div style="width:360px"><input class="inp !h-11 !text-sm" placeholder="Enter program Name" aria-label="Program Name"></div>`` | 0.00 | ok |
| atoms-text-input--height-40 | ``<div style="width:360px"><input class="inp !h-10 !text-sm" placeholder="Enter program Name" aria-label="Program Name"></div>`` | 0.00 | ok |
| atoms-text-input--height-36 | ``<div style="width:360px"><input class="inp !h-9 !text-sm" placeholder="Enter program Name" aria-label="Program Name"></div>`` | 0.00 | ok |
| atoms-floating-label-field--input | ``<div style="width:320px;padding-top:12px"><div class="fl"><label>Reminder Name</label><input value="Payment due"></div></div>`` | 0.00 | ok |
| atoms-floating-label-field--select | ``<div style="width:320px;padding-top:12px"><div class="fl"><label>Condition</label><select><option>Equals</option><option>Greater</option></select></div></div>`` | 5.96 | Prototype page renders a bare `<select>` inside `.fl` without the `.fl>select` box in this offline copy, and no prototype markup puts a native select in `.fl` (selects there are `.fl-box` buttons). Story shows the CSS rule `.fl>select` (48px, bordered). Not a component defect; see gaps. |
| atoms-floating-label-field--box | ``<div style="width:320px;padding-top:12px"><div class="fl"><label>Condition</label><button type="button" class="fl-box flex items-center justify-between text-sm" aria-haspopup="menu" aria-expanded="false"><span>Equals</span>${ic('chevD',16)}</button></div><…` | 0.00 | ok |
| atoms-floating-label-field--focus | `setup `document.body.innerHTML='<div id="t" style="width:320px;padding-top:12px"><div class="fl"><label>Reminder Name</label><input value="Payment due"></div></div>';document.body.style.background='#fff';document.querySelector('#t input').focus();` + elemen…` | 0.00 | focus applied by script on both sides; ok |
| atoms-textarea--default | ``<div style="width:360px"><textarea rows="3" class="w-full rounded-xl border border-primary-200 px-3 py-2 text-sm font-normal focus:border-primary-1000 focus:ring-0" placeholder="Why can’t these dates work?" aria-label="Reason for rejection"></textarea></div>`` | 0.00 | ok |
| atoms-textarea--focus | `setup `document.body.innerHTML='<div id="t" style="width:360px"><textarea rows="3" class="w-full rounded-xl border border-primary-200 px-3 py-2 text-sm font-normal focus:border-primary-1000 focus:ring-0" placeholder="Why can’t these dates work?"></textarea>…` | 0.00 | focus applied by script on both sides; ok |
| atoms-textarea--error | ``<div style="width:360px"><textarea rows="3" class="w-full rounded-xl border border-red-600 px-3 py-2 text-sm font-normal focus:border-primary-1000 focus:ring-0" placeholder="Why can’t these dates work?" aria-invalid="true"></textarea></div>`` | 0.00 | ok |
| atoms-textarea--cell-editor | ``<div style="width:360px"><textarea class="fc-ta" rows="5" aria-label="x">Up on the north Mediterranean coastline is Alexandria…</textarea></div>`` | 0.00 | ok |
| atoms-select-button--placeholder | ``<div style="width:360px"><button type="button" class="sel-btn "  aria-haspopup="menu" aria-expanded="false"><span class="ph">Select program type</span>${ic('chevD',16,'#584777')}</button></div>`` | 0.00 | ok |
| atoms-select-button--value | ``<div style="width:360px"><button type="button" class="sel-btn "  aria-haspopup="menu" aria-expanded="false"><span class="">Work and Travel</span>${ic('chevD',16,'#584777')}</button></div>`` | 0.00 | ok |
| atoms-select-button--open | ``<div style="width:360px"><button type="button" class="sel-btn "  aria-haspopup="menu" aria-expanded="true"><span class="">Work and Travel</span>${ic('chevD',16,'#584777')}</button></div>`` | 0.00 | ok |
| atoms-select-button--error | ``<div style="width:360px"><button type="button" class="sel-btn err"  aria-haspopup="menu" aria-expanded="false"><span class="ph">Select program type</span>${ic('chevD',16,'#584777')}</button></div>`` | 0.00 | ok |
| atoms-select-button--disabled | ``<div style="width:360px"><button type="button" class="sel-btn opacity-50 cursor-not-allowed" disabled aria-haspopup="menu" aria-expanded="false"><span class="ph">Select program type</span>${ic('chevD',16,'#584777')}</button></div>`` | 0.00 | ok |
| atoms-search-input--toolbar | ``<div class="flex items-center h-10 flex-1 min-w-[240px] max-w-[360px] rounded-xl border border-primary-200 overflow-hidden bg-app-input focus-within:border-primary-1000"><span class="flex items-center gap-2 flex-1 min-w-0 px-3 h-full">${ic('search',16,'#58…` | 1.44 | Width: prototype measured shrink-to-fit (351 px) inside an inline-block; story is a block child so `flex-1` fills to `max-w-[360px]`. Same classes. Pixel diff 1.4 %. |
| atoms-search-input--toolbar-with-clear | ``<div class="flex items-center h-10 flex-1 min-w-[240px] max-w-[360px] rounded-xl border border-primary-200 overflow-hidden bg-app-input focus-within:border-primary-1000"><span class="flex items-center gap-2 flex-1 min-w-0 px-3 h-full">${ic('search',16,'#58…` | 0.69 | Same width note as above (351 vs 360). Pixel diff 0.7 %. |
| atoms-search-input--in-menu | ``<div class="ddm" style="width:260px" ><div class="ddm-s"><input placeholder="Search…" aria-label="Search options"></div></div>`` | 0.00 | ok |
| atoms-search-input--side-menu | ``<div class="bg-sidemenu-bg" style="padding:16px;width:264px"><button class="w-full h-10 px-3 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 text-sidemenu-body inline-flex items-center gap-2 text-sm transition" aria-label="Search (⌘K)"><spa…` | 0.45 | ok |
| atoms-number-stepper--default | ``<div style="display:inline-flex"><span class="fc-step"><button type="button" aria-label="Increase">${ic('chevD',14)}</button><button type="button" aria-label="Decrease">${ic('chevD',14)}</button></span></div>`` | 0.00 | ok |
| atoms-number-stepper--at-min | ``<div style="display:inline-flex"><span class="fc-step"><button type="button" aria-label="Increase">${ic('chevD',14)}</button><button type="button" aria-label="Decrease">${ic('chevD',14)}</button></span></div>`` | 0.00 | ok |
| atoms-number-stepper--at-max | ``<div style="display:inline-flex"><span class="fc-step"><button type="button" aria-label="Increase">${ic('chevD',14)}</button><button type="button" aria-label="Decrease">${ic('chevD',14)}</button></span></div>`` | 0.00 | ok |
| atoms-date-time-input--date-picker | ``<div style="width:200px"><input type="date" class="inp !h-11 !text-sm " aria-label="Date"></div>`` | 0.00 | ok |
| atoms-date-time-input--time-picker | ``<div style="width:200px"><input type="time" class="inp !h-11 !text-sm " aria-label="Time"></div>`` | 0.00 | ok |
| atoms-date-time-input--date-time-local | ``<div style="width:260px"><input type="datetime-local" class="inp !h-11 !text-sm " aria-label="Interview date and time"></div>`` | 0.00 | ok |
| atoms-kbd--default | ``<kbd class="shrink-0 inline-flex items-center justify-center min-w-[22px] h-[22px] px-1 rounded-md border border-primary-200 bg-white text-[11px] font-medium text-grey-600" title="Press / to search">/</kbd>`` | 0.00 | ok |
| atoms-kbd--side-menu | ``<div class="bg-sidemenu-bg" style="padding:12px;display:inline-flex"><kbd class="tab-label text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-white/10 text-sidemenu-body">⌘K</kbd></div>`` | 0.00 | ok |
| atoms-kbd--plain | ``<kbd class="text-[11px] px-1.5 py-0.5 rounded-md bg-grey-100 text-grey-600">⌘ Enter</kbd>`` | 0.00 | ok |
| atoms-logo--wordmark | ``<div class="bg-sidemenu-bg" style="padding:16px;display:inline-flex">${document.getElementById('logo').outerHTML}</div>`` | 0.00 | ok |
| atoms-logo--mark | ``<div class="bg-sidemenu-bg" style="padding:16px;display:inline-flex">${document.getElementById('logo-mark').outerHTML}</div>`` | 0.00 | ok |
| atoms-spinner--default | ``<div style="background:#5B31AA;padding:12px;border-radius:12px;display:inline-flex"><span class="spin" aria-hidden="true"></span></div>`` | 4.19 | Spinner is animated (`spin .7s linear infinite`); the two screenshots are taken at different rotation angles. Same size, same classes. |
| atoms-loader--brand-overlay | `(showLoader(60000), document.getElementById('loader').outerHTML)` | 0.01 | ok (the prototype's own showLoader output) |
