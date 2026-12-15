---
title: 'Parent saves the current timers as a preset'
type: feature # feature | bugfix | refactor | chore
ticket: '3'
created: '2026-12-14'
status: built # draft | ready-for-dev | in-progress | in-review | built | done | blocked | dropped
baseline_revision: 'f0bd55c5fe108ddde45d18bbe01fc99159fca47c' # the commit the work starts from, set before any code change
route: 'oneshot' # oneshot | full — set by step-02
route_source: 'pinned' # pinned | auto — set with route by step-02
risk: 'low' # low | medium | high — set by step-02
review: '' # none | quick | thorough — set by step-04
review_source: '' # pinned | auto — set with review by step-04
lenses_ran: [] # ids of the lenses launched, set by step-04
review_loop_iteration: 0 # incremented by step-04 before each review loopback
context: ['_bmad-output/epic-dual-timers-presets/epic-dual-timers-presets.md', 'school-timer/test.mjs'] # story and epic paths the implementer should load directly
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E02-REQ-12, E02-REQ-14, E02-REQ-15, E02-REQ-16, E02-REQ-17

**Problem:** The parent cannot save the timers they have set up, so every preset has to be seeded by hand. There is also no way to delete a preset.

**Approach:** Add a Save button and a Delete button to the preset bar. Save stores the current timers (one or two, with their targets and thresholds) under the name in the name box, replacing any preset with that name. An empty name saves nothing and shows a message asking for a name. Delete removes the selected preset from browser storage. Both change the storage key `schoolTimer.presets` only, so the list is restored on reload.

</frozen-after-approval>

## Implementation Notes

Oneshot route: one change confined to `school-timer/index.html` and `school-timer/test.mjs`. `savePreset` and `deletePreset` hold the storage logic and are exported to tests. The Save and Delete buttons and the message element are wired in the bootstrap block. E01-REQ-06 now counts four buttons and checks only the button labels for start, pause, stop, and reset, because the preset id `save-preset` contains "reset".

## Verification

**Commands:**
- `node --test school-timer/test.mjs` -- expected: all tests pass

**Manual checks (if no CLI):**
- Set two timers, type Bedtime, press Save. Select a different preset, then Bedtime again: the two timers come back with their targets and thresholds.
- Save again under Bedtime with the second timer hidden: the preset now has one timer and the second panel stays hidden on load.
- Press Save with the name box empty: a message asks for a name and no preset is added.
- Select Bedtime and press Delete: it leaves the selector, and after a reload it is still gone.
