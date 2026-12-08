# Gaps — batch 12c
- SideProfile: the prototype's side profile has no separate withdrawal request card; it appears inside the status menu (ParticipantStatusMenu, 12a). Stories open that menu from the tag.
- Participant profile tabs: Main Info (Main Information card, key pmain2), Notes & Tasks and Flights info use existing components; no tab is empty in the source. Tabs Documents/Resume/Stages/Placements/Appointments/Payments/Visa Info/Activity Logs unchanged.
- SideProfile props `participant.stageEditable` and `onOpenStage` are kept but ignored (stage is read-only in v1.1.0); `participantStatus` was replaced by `status`/`exit`/`archived`/`withdrawalRequested`.
- ApplicationTab Download button stays 48 px (DS size) vs h-11 in the prototype (pre-existing note).
- ProgressRing `APP_STATUS_COLORS` (atom, not mine) still lists Withdraw and Archive colours; unused by the 6 statuses.
- Hover chevron reveal is CSS-only (already in prototype.css); not capturable in compare.
