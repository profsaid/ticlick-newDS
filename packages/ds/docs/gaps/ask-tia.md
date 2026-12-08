# Ask Tia gaps

- Lead profile route ignores `:id` and shows the sample person, so the context chip can name someone else for follow-up persons.
- Sample follow-up persons are not in the 25 sample leads. `open <name>` also searches follow-ups **[OUT OF SCOPE – suggestion]**.
- Notes and follow-ups are written to row fields (`ln`, `lnLatest`, a new follow-up row), not to real note records.
- Writes go through `setQueryData` and survive because the key gets `staleTime: Infinity`; the mock API returns fixed data.
- "Hey Tia" needs SpeechRecognition (Chrome, Edge). The microphone is blocked in headless runs, so wake word and dictation were only exercised through the `window.__TIA` test hook.
- Program Finder (`sa/finder`) keeps its own Tia; its status-bar button stays a no-op.
- `tia-kit.js` (751 KB: React, three.js, engine) is loaded lazily on first open; without WebGL2 the still images are shown.
- Tia is mounted inside the router (`WithAskTia` in `providers.tsx`) because it needs router context.
