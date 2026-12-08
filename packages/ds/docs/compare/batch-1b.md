# Compare — batch 1b (atoms A-19 … A-35)

Built from the fixed index.css. The 35 raw colour tokens missing in tokens.css (see docs/gaps/batch-1b.md) were injected into a *copy* of the build's iframe.html for these runs only. Images: out/compare/batch-1b/.

| story id | prototype expression | mismatch % | note |
|---|---|---|---|
| atoms-avatar--initials | `avatar('Saad Mohamed',24)` | 0.0 | same size.  |
| atoms-avatar--photo | `avatar('Ahmad Al-Mashaikh',32)` | 0.0 | same size.  |
| atoms-avatar--sizes | ``<div class="flex items-end gap-3">${[20,22,24,32].map(s=>avatar('Saad Mohamed',s)).join('')}</div>`` | 0.0 | SIZE proto (134, 32) vs story (1480, 32). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-avatar--tones | ``<div class="flex items-center gap-3">${['Saad Mohamed','Aya Alaa','Ehab Mutaweaa','Mohamed Saeed','Hady Ali'].map(n=>avatar(n,32)).join('')` | 0.0 | SIZE proto (208, 32) vs story (1480, 32). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-avatar--fixed-name | `npAv('Aya Alaa')` | 0.0 | same size.  |
| atoms-avatar--assignee | `asgAv('Ehab Mutaweaa')` | 0.0 | same size.  |
| atoms-avatar--assignee-empty | ``<span>${asgAv('—')}</span>`` | 0.0 | SIZE proto (15, 23) vs story (1480, 24). Plain "—" text; story root is full-width block, only the glyph compared. |
| atoms-flag--emoji | ``<span>🇪🇬</span>`` | 0.0 | same size.  |
| atoms-flag--emoji-unknown | ``<span>🏳️</span>`` | 0.0 | same size.  |
| atoms-flag--svg | `flagSvg('DE',40)` | 0.0 | same size.  |
| atoms-flag--svg-small | `flagSvg('UK',24)` | 0.0 | same size.  |
| atoms-flag--svg-unknown | `flagSvg('XX',40)` | 0.0 | same size.  |
| atoms-flag--globe | ``<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#827599" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" ` | 0.0 | same size.  |
| atoms-flag--all-svg | ``<div class="flex gap-3">${['DE','UK','NL','FR','IT','IE','ES','HU'].map(c=>flagSvg(c,32)).join('')}</div>`` | 0.01 | SIZE proto (340, 32) vs story (1480, 32). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-tag--default | ``<span class="pill bg-primary-100 text-primary-1000">Enrolled</span>`` | 0.0 | same size.  |
| atoms-tag--tones | ``<div class="flex flex-wrap gap-2"><span class="pill bg-primary-100 text-primary-1000">primary</span><span class="pill bg-secondary-100 text` | 0.0 | SIZE proto (767, 28) vs story (1480, 28). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-tag--sizes | ``<div class="flex items-center gap-2"><span class="pill !h-5 !px-1.5 !text-[11px] bg-primary-100 text-primary-1000">xs</span><span class="pi` | 0.0 | SIZE proto (163, 32) vs story (1480, 32). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-tag--with-icon | ``<span class="pill !h-6 !px-2 !text-[11px] bg-green-100 text-green-700 gap-1">${ic('tickCircle',12)}Verified</span>`` | 0.0 | same size.  |
| atoms-tag--truncated | ``<span class="pill !h-6 !px-2 !text-[11px] bg-secondary-100 text-secondary-1100 max-w-[130px] truncate">A very long label that is cut</span>` | 0.0 | same size.  |
| atoms-tag--status | ``<div class="flex flex-wrap gap-2">${Object.keys(SST).map(k=>stC(k)).join('')}</div>`` | 24.49 | SIZE proto (1512, 64) vs story (1480, 64). Rerun at --width 1544 (see tag-status-w): wrap width differs by the story padding, not the component. |
| atoms-tag--priority | ``<div class="flex flex-wrap gap-2">${Object.keys(PRI).map(k=>`<span class="pill ${PRI[k]}">${k}</span>`).join('')}</div>`` | 0.0 | SIZE proto (261, 28) vs story (1480, 28). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-tag--follow-up | ``<div class="flex flex-wrap gap-2">${Object.keys(FU_CLS).map(k=>`<span class="pill ${FU_CLS[k]}">${k}</span>`).join('')}</div>`` | 0.0 | SIZE proto (341, 28) vs story (1480, 28). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-tag--application-status | ``<div class="flex flex-wrap gap-2">${Object.keys(APP_ST).map(k=>`<span class="pill ${APP_ST[k]}">${k}</span>`).join('')}</div>`` | 0.0 | SIZE proto (807, 28) vs story (1480, 28). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-tag--label | ``<div class="flex flex-wrap gap-2"><span class="fc-pill bg-pink-100 text-pink-700"><span class="truncate">Design</span></span><span class="f` | 0.0 | SIZE proto (448, 24) vs story (1480, 24). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-tag--label-custom-colour | ``<div class="flex flex-wrap gap-2">${LBL_SW.map((c,i)=>`<span class="fc-pill" style="background:${c};color:${lblInk(c)}"><span class="trunca` | 0.0 | SIZE proto (941, 24) vs story (1480, 24). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-tag--label-shrink | ``<span class="fc-pill fc-shrink bg-grey-100 text-grey-700" data-tip="Student with a very long label name"><span class="truncate">Student wit` | 0.0 | same size.  |
| atoms-tag--participant | ``<div class="flex items-center gap-2"><span class="text-sm text-grey-900">#PAX-1042</span><span class="pstat" title="Participant status: On ` | 0.0 | SIZE proto (261, 20) vs story (1480, 20). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-rank-tag--hot | `rankTag('Hot')` | 0.0 | same size.  |
| atoms-rank-tag--warm | `rankTag('Warm')` | 0.0 | same size.  |
| atoms-rank-tag--cold | `rankTag('Cold')` | 0.0 | same size.  |
| atoms-rank-tag--empty | `rankTag('—')` | 0.0 | SIZE proto (15, 24) vs story (1480, 24). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-rank-tag--unknown | `rankTag('Other')` | 0.0 | same size.  |
| atoms-count-chip--responses | `cntC(12,'bg-secondary-100 text-secondary-1100')` | 0.0 | same size.  |
| atoms-count-chip--partners | `cntC(5,'bg-primary-100 text-primary-1000')` | 0.0 | same size.  |
| atoms-count-chip--zero | `cntC(0,'bg-secondary-100 text-secondary-1100')` | 0.0 | same size.  |
| atoms-count-badge--tab-count | ``<button class="text-sm font-medium text-grey-1000">Leads${tabN(24)}</button>`` | 0.0 | same size.  |
| atoms-count-badge--filter-count | ``<span class="inline-flex items-center gap-2 text-sm font-medium text-grey-900">Filter<span class="min-w-[20px] h-5 px-1.5 rounded-full bg-s` | 0.0 | same size.  |
| atoms-count-badge--hidden | ``<span class="inline-flex items-center gap-2 text-sm font-medium text-grey-900">Filter (no badge when 0)</span>`` | 0.0 | same size.  |
| atoms-more-chip--default | ``<span class="fc-pill fc-more bg-grey-100 text-grey-700">+3</span>`` | 0.0 | same size.  |
| atoms-more-chip--in-cell | ``<span class="inline-flex items-center gap-1 min-w-0"><span class="fc-pill bg-pink-100 text-pink-700"><span class="truncate">Design</span></` | 0.0 | same size.  |
| atoms-more-chip--with-tooltip | ``<span class="fc-pill fc-more bg-grey-100 text-grey-700" data-tip="Urgent, Scholarship">+2</span>`` | 0.0 | same size.  |
| atoms-info-tip--default | `infoTip("Ready-made questions linked to the student profile. Students answer them once.")` | 0.0 | same size. Icon only; :hover/:focus bubble is CSS ::after and cannot be forced on either side. |
| atoms-info-tip--beside-label | ``<span class="inline-flex items-center gap-1.5 text-sm font-medium text-grey-1000">Fixed Questions${infoTip("Ready-made questions linked to ` | 0.0 | same size. Icon only (see above). |
| atoms-skeleton--line | ``<div style="width:320px"><span class="skel block h-3.5" style="width:70%"></span></div>`` | 0.0 | same size.  |
| atoms-skeleton--block | ``<div style="width:320px"><span class="skel inline-block w-[18px] h-[18px]"></span></div>`` | 0.0 | same size.  |
| atoms-skeleton--two-lines | ``<div style="width:320px"><div><span class="skel block h-3.5" style="width:70%"></span><span class="skel block h-2.5 mt-1.5" style="width:40` | 0.0 | same size.  |
| atoms-skeleton--panel | ``<div style="width:320px">${lpSk()}</div>`` | 0.0 | same size.  |
| atoms-skeleton--notifications | ``<div style="width:320px">${NTF_SK}</div>`` | 0.0 | same size.  |
| atoms-progress-bar--default | ``<div style="width:256px">${bar(45)}</div>`` | 0.0 | same size.  |
| atoms-progress-bar--empty | ``<div style="width:256px">${bar(0)}</div>`` | 0.0 | same size.  |
| atoms-progress-bar--full | ``<div style="width:256px">${bar(100)}</div>`` | 0.0 | same size.  |
| atoms-progress-bar--green | ``<div style="width:256px">${bar(60,'bg-green-500','bg-green-100')}</div>`` | 0.0 | same size.  |
| atoms-progress-bar--rows | ``<div class="flex flex-col gap-2" style="width:420px">${npBars([['Upper Intermediate',140,'#5B31AA'],['Intermediate',101,'#8C6FC3'],['Advanc` | 3.51 | SIZE proto (420, 132) vs story (256, 132). Story sits inside the meta decorator w-64 (256 px) while proto sample is 420 px wide; bars/labels identical, difference is label truncation width. |
| atoms-progress-bar--steps | ``<div style="width:256px"><span class="kbc-bars">${Array.from({length:5},(_,i)=>`<span class="kbs" style="${i<3?'background:#5B31AA':''}"></` | 0.0 | same size.  |
| atoms-drag-handle--default | ``<button type="button" class="drag-h w-6 h-8 -ml-1 inline-flex items-center justify-center text-grey-400 cursor-grab" aria-label="Reorder St` | 12.24 | same size. Mismatch is a proto-side artefact: the prototype button has -ml-1, so its screenshot is clipped 4 px at the left (dots 4 px apart vs story). Geometry and rows identical. |
| atoms-drag-handle--dragging | ``<button type="button" class="drag-h w-6 h-8 -ml-1 inline-flex items-center justify-center text-grey-400 cursor-grab" aria-label="Reorder St` | 12.24 | same size. Same as drag-default. :active cursor cannot be captured in a screenshot. |
| atoms-drag-handle--dragged | ``<button type="button" class="drag-h w-6 h-8 -ml-1 inline-flex items-center justify-center cursor-grab text-primary-1000" aria-label="Reorde` | 16.41 | same size. Same left-clip artefact; story uses an approximate pressed look (see gaps). |
| atoms-color-swatch--off | ``<button type="button" class="lsw " style="background:#F04438" aria-label="Colour red" aria-pressed="false"></button>`` | 0.0 | same size.  |
| atoms-color-swatch--on | ``<button type="button" class="lsw on" style="background:#F04438" aria-label="Colour red" aria-pressed="true"></button>`` | 0.41 | same size. 0.4 % = outline ring anti-aliasing. |
| atoms-color-swatch--picker | ``<div class="flex flex-wrap gap-2" style="width:330px">${LBL_SW.map((c,i)=>`<button type="button" class="lsw ${i==0?'on':''}" style="backgro` | 0.01 | same size. rounding of ring |
| atoms-text-link--default | ``<button type="button" class="text-sm font-medium text-primary-1000 hover:underline inline-flex items-center gap-1">Open in Applications ${i` | 0.0 | same size.  |
| atoms-text-link--view-all | ``<button type="button" class="text-sm text-primary-1000 hover:underline">View all</button>`` | 0.0 | same size.  |
| atoms-text-link--danger | ``<button type="button" class="text-xs font-medium text-red-600 hover:underline disabled:text-grey-400 disabled:no-underline shrink-0">Clear ` | 0.0 | same size.  |
| atoms-text-link--danger-disabled | ``<button type="button" class="text-xs font-medium text-red-600 hover:underline disabled:text-grey-400 disabled:no-underline shrink-0" disabl` | 0.0 | same size. disabled colour (grey-400). |
| atoms-channel-icon--whats-app | `chIcon('WhatsApp',24)` | 0.0 | same size.  |
| atoms-channel-icon--facebook | `chIcon('Facebook',24)` | 0.0 | same size.  |
| atoms-channel-icon--instagram | `chIcon('Instagram',24)` | 0.0 | same size.  |
| atoms-channel-icon--email | `chIcon('Email',24)` | 0.0 | same size.  |
| atoms-channel-icon--sms-glyph | `chIco('SMS')` | 0.0 | same size.  |
| atoms-channel-icon--call-glyph | `chIco('Call')` | 0.0 | same size.  |
| atoms-channel-icon--whats-app-glyph | `chIco('WhatsApp')` | 0.0 | same size.  |
| atoms-progress-ring--zero | `appRing(0,'#5B31AA')` | 0.15 | SIZE proto (30, 30) vs story (1480, 30). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-progress-ring--partial | `appRing(45,'#5B31AA')` | 0.28 | SIZE proto (30, 30) vs story (1480, 30). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-progress-ring--full | `appRing(100,'#5B31AA')` | 0.41 | SIZE proto (30, 30) vs story (1480, 30). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-progress-ring--status-colours | ``<div class="flex flex-wrap items-center gap-4">${Object.keys(APP_HEX).map((s,i)=>`<div class="flex items-center gap-2 text-sm text-grey-900` | 0.02 | SIZE proto (1059, 30) vs story (1480, 30). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-status-dot--placement | ``<span class="pl-dot bg-green-500"></span>`` | 0.0 | same size.  |
| atoms-status-dot--dates-log | ``<div class="flex items-center gap-4 text-sm text-grey-900"><span class="inline-flex items-center gap-2"><span class="dl-dot bg-primary-1000` | 0.0 | SIZE proto (388, 20) vs story (1480, 20). Size differs only because the story root is a full-width block/flex (padded layout); compared top-left, content identical. |
| atoms-status-dot--follow-up-red | ``<span class="fu-dot bg-red-600" role="img" tabindex="0" aria-label="Overdue since 3 Dec" data-tip="Overdue since 3 Dec"></span>`` | 0.0 | same size.  |
| atoms-status-dot--follow-up-blue | ``<span class="fu-dot bg-blue-600" role="img" tabindex="0" aria-label="Due 12 Dec" data-tip="Due 12 Dec"></span>`` | 0.0 | same size.  |
| atoms-tooltip--open-above | `(hover simulation on live prototype, element #ttip)` | 2.0 | same size. Bubble element only (hover simulated with a mouseover event on the prototype, story forced open). Sub-pixel left position. |
| atoms-tooltip--open-below | `(hover simulation on live prototype, element #ttip)` | 1.92 | same size. Same; flip-below verified separately by script (bubble top > trigger bottom). |
| atoms-tooltip--multi-line | `(hover simulation on live prototype, element #ttip)` | 16.09 | SIZE proto (70, 45) vs story (71, 45). Visually identical; bubble is placed on a fractional x in both, giving 1 px box rounding. |
| atoms-tooltip--action | ``<button class="iconbtn" aria-label="Edit" data-tip="Edit">${ic('edit',20)}</button>`` | 0.0 | same size. Trigger only: :hover tooltip cannot be screenshot on the story; hover/focus/Esc/leave behaviour verified by a Playwright script instead. |
| atoms-tooltip--state | ``<span class="fu-dot bg-red-600" role="img" tabindex="0" aria-label="Follow-up overdue since 3 Dec" data-tip="Follow-up overdue since 3 Dec"` | 0.0 | same size. Trigger only (see tt-action-trigger). |
| atoms-tooltip--truncated-value | ``<span class="truncate block text-sm text-grey-900" style="width:160px" data-tip="Technische Universität Berlin · Computer Science">Technisc` | 0.0 | same size. Trigger only; truncated-only mode verified by script (bubble shows on hover when text is cut). |
| atoms-tag--status | `(literal markup)` | 0.0 | same size. Same content, wrapper width matched (1512 px): 0.00 %. |

Total 86 runs · 80 at or below 2 % · others: [('tag-status', 24.49), ('bar-rows', 3.51), ('drag-default', 12.24), ('drag-dragging', 12.24), ('drag-dragged', 16.41), ('tt-multi', 16.09)]
