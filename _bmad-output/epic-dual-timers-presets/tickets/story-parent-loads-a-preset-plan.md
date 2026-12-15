---
title: 'Parent selects a preset to load its timers'
type: feature # feature | bugfix | refactor | chore
ticket: '2'
created: '2026-12-14'
status: built # draft | ready-for-dev | in-progress | in-review | built | done | blocked | dropped
baseline_revision: 'a0ee62940680974fc094e99913a6f6da4238bd20' # the commit the work starts from, set before any code change
route: 'full' # oneshot | full — set by step-02
route_source: 'auto' # pinned | auto — set with route by step-02
risk: 'medium' # low | medium | high — set by step-02
review: '' # none | quick | thorough — set by step-04
review_source: '' # pinned | auto — set with review by step-04
lenses_ran: [] # ids of the lenses launched, set by step-04
review_loop_iteration: 0 # incremented by step-04 before each review loopback
context: ['_bmad-output/epic-dual-timers-presets/epic-dual-timers-presets.md', 'school-timer/test.mjs'] # story and epic paths the implementer should load directly
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E02-REQ-05, E02-REQ-08, E02-REQ-09, E02-REQ-10, E02-REQ-11, E02-REQ-13, INV-1, INV-2

**Problem:** The timers have fixed colour bands, and a parent cannot load a saved two-timer preset with its own thresholds on a phone.

**Approach:** Add a preset bar at the top of the page with a name text box and a preset selector. Selecting a preset loads its timers, their target times and thresholds, and shows or hides the second timer. The name box shows the selected preset's name. Each timer's panel has a yellow and a red threshold text box, each taking a whole number of minutes, that change that timer's colour bands. Saving presets is story 3.

## Boundaries & Constraints

**Always:** INV-1: the page stays one standalone `school-timer/index.html` with no external CSS, JavaScript, or dependencies. INV-2: presets, targets, and thresholds live in browser storage. Timers without stored yellow or red values use 10 and 5 minutes (E02-REQ-11). A one-timer preset hides the second timer but keeps the stored second target (E02-REQ-13).

**Never:** the typed preset format, parsing preset text, or an "Add preset" button (the design was revised on 2026-12-14). Saving the current timers, overwriting, or deleting presets (story 3). Start, pause, or stop controls (INV-3). Any change to `targetFor`, `formatRemaining`, `parseTarget`, or `loadTarget` semantics.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E02-REQ-10 | Select a two-timer preset | Stored preset `Bedtime`: 21:00 (30, 1), 21:30 (15, 1) | Both timers take those targets and thresholds; second panel shown | No error expected |
| E02-REQ-09 | Name shows selection | `Bedtime` selected | Name box shows `Bedtime` | No error expected |
| E02-REQ-13 | Select a one-timer preset | Stored preset `Morning`: 08:30; second timer previously 09:45 | Second panel hidden; stored `schoolTimer.target2` still 09:45 | No error expected |
| E02-REQ-11 | Missing thresholds | Stored timer with no yellow or red | Yellow 10, red 5 for that timer | No error expected |
| E02-REQ-11 | Enter thresholds in a panel | Parent types a whole number in one timer's yellow or red text box | That timer's colour bands change; the other timer is unchanged; value saved to storage | Non-whole or non-numeric value: box keeps its last valid value |
| E02-REQ-05 | Own thresholds | Two timers with different thresholds | Each panel colours from its own yellow and red | No error expected |
| E02-REQ-08 | Selector position | Page open | Name box and selector sit in a bar above both timer panels, outside the timer area | No error expected |
| E02-REQ-10 | Reload with a selected preset | Preset list and selected preset stored | Selector lists the presets; the selected preset's timers are restored | Storage blocked: empty list, defaults, as today |

## Open Questions

(none)

</frozen-after-approval>


## Code Map

- `school-timer/index.html` -- the story 1 build (`69a95f9`). The typed-text code from `e6c5d57` was reverted in `3da352c`, so there is nothing to remove. Add the preset bar (name box and selector), the threshold text boxes in each panel, and the load logic. Storage keys: `schoolTimer.presets` (JSON array), `schoolTimer.bands` (JSON, `{ top, second }` each `{ yellow, red }`), `schoolTimer.secondShown` (`'true'`/`'false'`), and `schoolTimer.selectedPreset` (name).
- `school-timer/test.mjs` -- `loadPage` runs the page script in `vm` and exposes listed functions through `this.api`. Remove the `parsePreset` tests and the preset-text API. Seed presets through storage in the new tests. `makeStorage` supports `throws` for blocked storage.

## Tasks & Acceptance

**Execution:**
- [x] `school-timer/index.html` -- remove the typed-text path (`parsePreset`, the text input handling, and the "Add preset" button) -- E02-REQ-08
- [x] `school-timer/index.html` -- show the preset selector and name box in the bar, and show the selected preset's name in the name box -- E02-REQ-08, E02-REQ-09
- [x] `school-timer/index.html` -- on selecting a preset, set each timer's target and thresholds, show or hide the second panel, and persist the loaded state -- E02-REQ-10, E02-REQ-13
- [x] `school-timer/index.html` -- default a missing yellow or red value to 10 and 5 minutes -- E02-REQ-11
- [x] `school-timer/test.mjs` -- replace the typed-text tests with tests for selecting a two-timer preset, a one-timer preset keeping the stored second target, missing thresholds defaulting, and the name box showing the selection -- E02-REQ-09, E02-REQ-10, E02-REQ-11, E02-REQ-13

**Acceptance Criteria:**
- E02-REQ-05: WHILE a timer runs, the page shall use that timer's yellow and red thresholds for its colour bands.
- E02-REQ-08: WHILE the page is open, the page shall show a preset bar at the top, outside the timer area, with a name text box and a preset selector.
- E02-REQ-09: WHILE a preset is selected, the page shall show that preset's name in the name text box.
- E02-REQ-10: WHEN the parent selects a preset, the page shall set each timer's target time and thresholds from that preset and show one or two timers to match.
- E02-REQ-11: IF a timer has no yellow or red value stored, THEN the page shall use 10 minutes for yellow and 5 minutes for red.
- E02-REQ-13: WHEN a one-timer preset loads, the page shall hide the second timer and keep its stored values.

## Design Notes

Keep `targetFor`, `formatRemaining`, `parseTarget`, and `loadTarget` unchanged. The selected preset name is kept in `schoolTimer.selectedPreset`. Presets are stored as one JSON array of `{ name, timers }`, where each timer is `{ hour, minute, yellow, red }`. The selector lists the preset names, and selecting one loads it. A one-timer preset sets the visibility flag false, and the stored `schoolTimer.target2` stays. Story 3 adds saving and deleting. A timer's thresholds come from the loaded preset, or the 10/5 defaults. See the open questions in the epic.

## Verification

**Commands:**
- `node --test school-timer/test.mjs` -- expected: all tests pass (26 at this story)

**Manual checks (if no CLI):**
- On the Android phone and the iPad, select a two-timer preset and check two timers with its targets and thresholds, and that its name shows in the name box. Select a one-timer preset and check the second panel hides.
