# Batch 6 compare

46 stories compared against the live prototype (`docs/compare/batch-6.json`).

| Story | Mismatch % | Note |
|---|---|---|
| organisms-sideprofile--lead | 0.01 |  |
| organisms-sideprofile--lead-full-height | 0.14 |  |
| organisms-sideprofile--lead-with-interview-full-height | 0.15 |  |
| organisms-sideprofile--lead-no-university-full-height | 0.14 |  |
| organisms-sideprofile--participant-full-height | 1.31 |  |
| organisms-sideprofile--participant-from-lead-full-height | 0.13 |  |
| organisms-sideprofile--participant | 0.05 |  |
| organisms-sideprofile--participant-from-lead | 0.03 |  |
| organisms-sideprofile--lead-with-interview-and-follow-up | 0.01 |  |
| organisms-sideprofile--lead-no-university | 0.0 |  |
| organisms-sideprofile--chat-open | 0.01 |  |
| organisms-sideprofile--unassigned | 0.01 |  |
| organisms-sideprofile--first-record | 0.01 |  |
| organisms-sideprofile--last-record | 0.01 |  |
| organisms-sideprofile--participant-withdrawal | 0.05 |  |
| organisms-sideprofile--settings | 0.76 |  |
| organisms-sideprofile--settings-hidden-card | 0.76 |  |
| organisms-sideprofile--cards-hidden | 0.0 |  |
| organisms-sideprofile--all-cards-hidden | 0.0 |  |
| organisms-applicationreviewpeek--pending | 0.2 |  |
| organisms-applicationreviewpeek--approved | 0.17 |  |
| organisms-applicationreviewpeek--rejected | 0.01 |  |
| organisms-applicationreviewpeek--second-school | 1.68 |  |
| organisms-profileheader--participant | 0.12 |  |
| organisms-proposalstab--programs | 10.58 | organisms-proposalstab--programs: mismatch 10.58% · SIZE proto (1224, 902) vs story (1200, |
| organisms-programsinterestedtab--programs-one-enrolled | 3.31 |  |
| organisms-enrollpopover--programs | 0.7 |  |
| organisms-chatpanel--conversation | 0.0 |  |
| organisms-notespopover--two-notes | 0.06 |  |
| organisms-universityapplicationstab--default | 5.0 |  |
| organisms-stagestab--empty | 0.0 |  |
| organisms-placementstab--empty | 0.0 |  |
| organisms-appointmentstab--upcoming | 1.42 |  |
| organisms-appointmentstab--past-empty | 0.0 |  |
| organisms-documentstab--required | 0.62 |  |
| organisms-documentstab--other-one-provided | 0.0 |  |
| organisms-notestaskstab--notes | 0.0 |  |
| organisms-notestaskstab--tasks | 0.65 |  |
| organisms-activitylogstab--default | 0.15 |  |
| organisms-paymentstab--invoices | 1.75 |  |
| organisms-paymentstab--payments-empty | 0.0 |  |
| organisms-visainfotab--locked | 0.0 |  |
| organisms-visainfotab--unlocked | 0.0 |  |
| organisms-flightinfotab--empty | 0.0 |  |
| organisms-resumetab--default | 0.0 | organisms-resumetab--default: mismatch 0.00% · SIZE proto (1248, 894) vs story (1248, 896) |
| organisms-applicationtab--fields | 0.3 |  |

Above 2 %:
- organisms-proposalstab--programs: prototype page is clipped by the viewport (size differs); same layout side by side.
- organisms-universityapplicationstab--default: header icons and column widths of the prototype `npTbl` approximated; status data matches.
- organisms-programsinterestedtab--programs-one-enrolled: header icons and name cell details differ slightly.
- organisms-paymentstab--invoices, organisms-appointmentstab--upcoming: within 2 %.
