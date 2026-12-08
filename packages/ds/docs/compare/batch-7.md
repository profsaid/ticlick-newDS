# Compare — batch 7

70 stories compared with the live prototype (`scripts/recompare.py docs/compare/batch-7.json`); 59 within 2 %. Above 2 %: document / channel dialogs (focus ring only), assign-placements several-participants (sample data), create-invoice no-email (sample data). Not compared: UploadDialog upload-failed (unreachable state), ScreeningInterviewNotes (see gaps), the remaining sub-table dialog steps, drawer error/other variants not listed in the json.

| story | mismatch % | note |
|---|---|---|
| organisms-uploaddialog--single | 0.02 |  |
| organisms-uploaddialog--document-menu-open | 0.01 |  |
| organisms-uploaddialog--document-menu-search | 0.02 |  |
| organisms-uploaddialog--required-not-uploaded | 0.0 |  |
| organisms-uploaddialog--replace-existing | 0.01 |  |
| organisms-uploaddialog--file-chosen | 0.01 |  |
| organisms-uploaddialog--privacy-internal | 0.02 |  |
| organisms-uploaddialog--progress | 0.01 |  |
| organisms-uploaddialog--upload-failed | — | Not reachable in the prototype: st.fail is never set to true. Same file card is compared in FileDropzone. |
| organisms-uploaddialog--name-missing | 1.83 | Prototype name input is focused (ring). |
| organisms-uploaddialog--file-error | 0.01 |  |
| organisms-uploaddialog--drag-over | 0.02 |  |
| organisms-uploaddialog--bulk | 0.02 |  |
| organisms-uploaddialog--bulk-file-chosen | 0.28 |  |
| organisms-documentrequestdialog--request | 3.14 | Prototype input is focused on open (focus ring); the story is not (inline, no autofocus). |
| organisms-documentrequestdialog--request-filled | 3.14 | Prototype input is focused on open (focus ring); the story is not (inline, no autofocus). |
| organisms-documentrequestdialog--request-name-error | 2.95 | Prototype input is focused on open (focus ring); the story is not (inline, no autofocus). |
| organisms-documentrequestdialog--add-required | 3.8 | Prototype input is focused on open (focus ring); the story is not (inline, no autofocus). |
| organisms-documentrequestdialog--add-provided | 2.57 | Prototype input is focused on open (focus ring); the story is not (inline, no autofocus). |
| organisms-rejectdialog--default | 0.29 |  |
| organisms-rejectdialog--reason-chosen | 0.29 |  |
| organisms-rejectdialog--other-needs-note | 0.28 |  |
| organisms-rejectdialog--no-reason-error | 0.28 |  |
| organisms-rejectdialog--single-application | 0.27 |  |
| organisms-channeldialog--whats-app | 2.99 | Prototype input is focused on open (focus ring); the story is not (inline, no autofocus). |
| organisms-channeldialog--whats-app-error | 2.99 | Prototype input is focused on open (focus ring); the story is not (inline, no autofocus). |
| organisms-channeldialog--email | 2.87 | Prototype input is focused on open (focus ring); the story is not (inline, no autofocus). |
| organisms-channeldialog--email-error | 2.77 | Prototype input is focused on open (focus ring); the story is not (inline, no autofocus). |
| organisms-channeldialog--call | 0.92 |  |
| organisms-channeldialog--call-logged | 0.92 |  |
| organisms-assignplacementsdialog--one-participant | 0.24 |  |
| organisms-assignplacementsdialog--several-participants | 7.76 | Prototype run skips 2 of the 4 selected rows (waiting approval), adding the skipped notice; the story has none. Same markup otherwise. |
| organisms-documentviewer--approved | 0.03 |  |
| organisms-documentviewer--pending | 0.11 |  |
| organisms-documentviewer--pending-last | 0.11 |  |
| organisms-documentviewer--rejected | 0.03 |  |
| organisms-documentviewer--not-uploaded | 0.03 |  |
| organisms-documentviewer--notified | 0.03 |  |
| organisms-documentviewer--second-version | 0.11 |  |
| organisms-documentviewer--previous-version | 0.11 |  |
| organisms-documentviewer--zoomed-and-rotated | 0.03 |  |
| organisms-documentviewer--rejecting-pending | 0.19 | Story shows two reasons on two lines (task note s); prototype v1.0.0 joins with "; " — compared with one reason. |
| organisms-documentviewer--revoking-approval | 0.04 |  |
| organisms-documentviewer--provided-visible | 0.03 |  |
| organisms-documentviewer--provided-internal | 0.03 |  |
| organisms-documentviewer--provided-empty | 0.02 |  |
| organisms-universityapplicationssubtable--in-progress | 0.04 |  |
| organisms-universityapplicationssubtable--won-applications | 0.05 |  |
| organisms-universityapplicationssubtable--mixed-with-closed | 0.04 |  |
| organisms-universityapplicationssubtable--awaiting-review | 0.04 |  |
| organisms-universityapplicationssubtable--mark-submitted | 0.88 |  |
| organisms-universityapplicationssubtable--school-decision-offer | 0.14 |  |
| organisms-universityapplicationssubtable--student-decision-accept | 0.45 |  |
| organisms-universityapplicationssubtable--record-deposit | 0.35 |  |
| organisms-universityapplicationssubtable--mark-enrolled | 0.47 |  |
| organisms-universityapplicationssubtable--deferral-answer | 0.37 |  |
| organisms-addpaymentdrawer--default | 0.14 |  |
| organisms-addpaymentdrawer--part-payment | 0.14 |  |
| organisms-addpaymentdrawer--amount-missing | 0.14 |  |
| organisms-createinvoicedrawer--empty | 0.24 | 4 px height: overlay edge in the crop; drawer content identical. |
| organisms-createinvoicedrawer--no-products-error | 0.24 | 4 px height: overlay edge in the crop; drawer content identical. |
| organisms-createinvoicedrawer--no-email | 3.21 | Story shows "No email"; the prototype record has an e-mail. 4 px height is the overlay edge in the crop. |
| organisms-scheduleappointmentdrawer--online | 0.23 | 4 px height: overlay edge in the crop; drawer content identical. |
| organisms-scheduleappointmentdrawer--onsite | 0.23 | 4 px height: overlay edge in the crop; drawer content identical. |
| organisms-scheduleappointmentdrawer--online-errors | 0.23 | 4 px height: overlay edge in the crop; drawer content identical. |
| organisms-scheduleappointmentdrawer--choose-external | 0.0 |  |
| organisms-scheduleappointmentdrawer--choose-external | 0.0 | sub-drawer |
| organisms-scheduleappointmentdrawer--choose-member | 0.0 |  |
| organisms-scheduleappointmentdrawer--choose-member | 0.0 | sub-drawer |
| organisms-scheduleappointmentdrawer--add-interviewer | 0.0 |  |
| organisms-scheduleappointmentdrawer--add-interviewer | 0.0 | sub-drawer |
| organisms-rejectdialog--document-reject | None | Panel of the document viewer; the viewer stories (rejecting-pending, revoking-approval) compare it inside the live viewer. |
| organisms-rejectdialog--document-revoke | None | Panel of the document viewer; the viewer stories (rejecting-pending, revoking-approval) compare it inside the live viewer. |
| organisms-rejectdialog--document-reject-error | None | Panel of the document viewer; the viewer stories (rejecting-pending, revoking-approval) compare it inside the live viewer. |
| organisms-screeninginterviewnotes--* | None | Not compared: notePop needs a table-cell anchor and record proxy in the prototype. See gaps. |
