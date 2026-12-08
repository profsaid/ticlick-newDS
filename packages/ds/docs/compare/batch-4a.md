# Compare — batch 4a (molecules M-29 … M-45, M-71)

Prototype v1.0.0 vs Storybook, `scripts/compare.py`. Re-run: `python3 -I scripts/recompare.py docs/compare/batch-4a.json --static <build>`.

108 stories, all ≤ 2 % mismatch and same size except where a note says why.

| story | mismatch % | note |
|---|---|---|
| molecules-emptystate--no-notes-yet | 0.0 |  |
| molecules-emptystate--no-tasks-yet | 0.0 |  |
| molecules-emptystate--no-placements-yet | 0.0 |  |
| molecules-emptystate--no-results | 0.0 |  |
| molecules-emptystate--no-results-with-filters | 0.0 |  |
| molecules-emptystate--no-records-match-these-filters | 0.0 |  |
| molecules-emptystate--nothing-here-yet | 0.0 | prototype uses the `py-16` block without `tbl-empty` here; the story adds `tbl-empty` (same look). |
| molecules-emptystate--no-stages-yet | 0.0 |  |
| molecules-emptystate--no-upcoming-meeting-found | 0.0 |  |
| molecules-emptystate--no-meeting-in-date-range | 0.0 |  |
| molecules-emptystate--no-notifications-yet | 0.0 |  |
| molecules-emptystate--visa-stage-locked | 0.0 |  |
| molecules-banner--hint | 0.0 |  |
| molecules-banner--success-approved | 0.0 |  |
| molecules-banner--danger-rejected | 0.0 |  |
| molecules-banner--danger-alert | 0.0 |  |
| molecules-banner--success-strip | 0.0 |  |
| molecules-banner--danger-strip | 0.0 |  |
| molecules-statcard--value-and-sub | 0.0 |  |
| molecules-statcard--value-only | 0.0 |  |
| molecules-statcard--without-icon | 0.0 | prototype always draws the icon tile; the story with no `icon` omits it (tile is near-white, so the compare does not see it). |
| molecules-statcard--pending-tone | 0.37 | 0.4 %: `clock` icon anti-aliasing only. |
| molecules-statcard--group | 0.0 |  |
| molecules-statcard--group-primary | 0.0 |  |
| molecules-barlist--coloured-rows | 0.0 |  |
| molecules-barlist--default-tone | 0.0 |  |
| molecules-barlist--legend | 0.0 |  |
| molecules-gauge--leads-status | 0.0 |  |
| molecules-gauge--leads-sources | 0.14 |  |
| molecules-gauge--with-legend-in-card | 0.0 |  |
| molecules-card--plain | 0.0 |  |
| molecules-card--wcard | 0.0 |  |
| molecules-card--titled | 0.0 |  |
| molecules-card--titled-with-right-action | 0.0 |  |
| molecules-card--dashboard | 0.0 |  |
| molecules-card--field | 0.0 |  |
| molecules-collapsiblepanel--open | 0.1 | prototype `PANEL_TIPS` adds the ⓘ for this title; the story has no `tip` (see WithInfoTip for the ⓘ). |
| molecules-collapsiblepanel--closed | 0.38 |  |
| molecules-collapsiblepanel--with-info-tip | 0.0 |  |
| molecules-collapsiblepanel--with-search-button | 0.1 | prototype adds the ⓘ tip for this title; the story has none. |
| molecules-collapsiblepanel--search-open | 0.0 |  |
| molecules-collapsiblepanel--searchable-list | 0.1 | prototype adds the ⓘ tip for "Custom Questions"; the story has none. |
| molecules-collapsiblepanel--with-hint | 0.0 |  |
| molecules-infofield--stacked | 0.0 |  |
| molecules-infofield--stacked-empty | 0.0 |  |
| molecules-infofield--row | 0.0 |  |
| molecules-infofield--detail | 0.0 |  |
| molecules-infofield--detail-empty | 0.0 |  |
| molecules-infofield--section-open | 0.0 |  |
| molecules-infofield--section-closed | 0.0 |  |
| molecules-pager--first-page | 0.03 |  |
| molecules-pager--middle-page | 0.05 |  |
| molecules-pager--last-page | 0.01 |  |
| molecules-pager--few-pages | 0.03 |  |
| molecules-pager--single-page | 0.03 |  |
| molecules-pager--ten-per-page | 0.06 |  |
| molecules-pager--interactive | 0.03 |  |
| molecules-notecomposer--form | 0.31 |  |
| molecules-notecomposer--popover | 0.0 |  |
| molecules-notecomposer--popover-with-follow-up | 0.0 |  |
| molecules-notecard--admin-note | 0.0 |  |
| molecules-notecard--partner-note | 0.0 |  |
| molecules-notecard--edited | 0.0 |  |
| molecules-notecard--with-follow-up | 0.14 |  |
| molecules-notecard--with-overdue-follow-up | 0.13 |  |
| molecules-notecard--follow-up-done | 0.0 |  |
| molecules-notecard--popover-row | 0.06 |  |
| molecules-notecard--popover-row-partner | 0.0 |  |
| molecules-noterolebadge--admin | 0.0 |  |
| molecules-noterolebadge--partner | 0.0 |  |
| molecules-followupchip--upcoming | 0.0 |  |
| molecules-followupchip--overdue | 0.0 |  |
| molecules-followupchip--due-today | 0.91 | story chip 1 px wider (137 vs 136): the Email chip uses the registry `vx:sms` glyph; same icon, sub-pixel stroke difference. |
| molecules-followupchip--resolved | 0.0 |  |
| molecules-followupchip--without-channel | 0.0 |  |
| molecules-followupchip--status-overdue | 0.0 |  |
| molecules-followupchip--status-due-today | 0.0 |  |
| molecules-followupchip--status-upcoming | 0.0 |  |
| molecules-followupchip--status-resolved | 0.0 |  |
| molecules-followupchip--status-none | 0.0 |  |
| molecules-appointmentcard--upcoming-join-meeting | 0.0 |  |
| molecules-appointmentcard--upcoming-go-location | 0.0 |  |
| molecules-appointmentcard--past-done | 0.0 |  |
| molecules-appointmentcard--declined | 0.0 |  |
| molecules-appointmentcard--no-show | 0.0 |  |
| molecules-taskrow--open | 0.0 |  |
| molecules-taskrow--overdue | 0.0 |  |
| molecules-taskrow--done | 0.0 |  |
| molecules-activitylogrow--row | 0.0 |  |
| molecules-activitylogrow--grouped | 0.0 |  |
| molecules-activitylogrow--empty-period | 0.0 |  |
| molecules-notificationcard--read | 0.0 |  |
| molecules-notificationcard--unread | 0.0 | proto wrapped in a 24 px margin so the mouse at (0,0) does not hover the card (hover tints the unread card). |
| molecules-notificationcard--read-user-icon | 0.0 |  |
| molecules-notificationcard--emoji-unread | 0.0 | as above. |
| molecules-notificationcard--emoji-read | 0.0 |  |
| molecules-notificationcard--avatar-icon | 0.0 |  |
| molecules-notificationcard--long-title | 0.0 |  |
| molecules-notificationcard--list | 0.0 |  |
| molecules-notificationcard--loading | 0.0 | layout identical (6 rows, same pitch); crop size differs only because `animate-pulse` fades the bars to different opacities in the two screenshots. |
| molecules-notificationcard--empty | 0.0 |  |
| molecules-kanbancard--next-step | 0.02 |  |
| molecules-kanbancard--ready-to-move | 0.0 |  |
| molecules-kanbancard--all-steps-done | 0.0 |  |
| molecules-kanbancard--selected | 0.02 |  |
| molecules-kanbancard--unassigned | 0.0 |  |
| molecules-kanbancard--withdrawal | 0.0 |  |
| molecules-kanbancard--other-status | 0.0 |  |
