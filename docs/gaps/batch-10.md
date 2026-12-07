# Gaps - batch 10 (Study Abroad domain components)

- Icons: the app's own icon table (130 icons) is not in the library Icon registry; it lives in `_shared/saIcons.ts` and `SaIcon`. Add the missing icons to the registry to remove it.
- Tokens: no token exists for LOGO_TINTS, the EG and MY flag colours, the map colours, `#ce8900`, and a few tints; they were mapped to the nearest token (see FALLBACK in the CSS notes).
- Fonts: Poppins is assumed from the base styles; the 3D Tia label uses the same family.
- Tia avatar: the 3D WebGL avatar engine (TiaAvatar) is not reproduced; `tia-head.webp` and `tia-full.webp` are used instead.
- Tia typing effect (TypeText, TkGreeting) is not built; text is shown final.
- GlobalSearch and TiaModal are not reachable in the embedded app, so they have no visual compare.
- Eligibility states other than "Check Eligibility" and the Outdated and Check soon freshness states need lead selection by UI clicks in the app; compared only by code review.
- Select fields (FinderFilterPanel, ProposalBuilderForm) use the library SelectButton; there is no library searchable Select with a menu, so menus are not drawn.
- Sample data: `_shared/saData.ts` has the 27 schools of the embedded app; the 100-school CRM list is not included.
- State logic (store, routing, toasts) is replaced by props and callbacks.
- ProposalView: Arabic strings are included because the source has them; the project rule is English-only for now.
- Page shells (Shell, Crumbs, footers, device frame of the preview) are not part of these components.
