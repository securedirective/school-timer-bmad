---
title: 'Parent loads a preset from typed text'
type: feature # feature | bugfix | refactor | chore
ticket: '2'
created: '2026-12-14'
status: in-review # draft | ready-for-dev | in-progress | in-review | built | done | blocked | dropped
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

**Traces:** E02-REQ-05, E02-REQ-08, E02-REQ-09, E02-REQ-10, E02-REQ-11, E02-REQ-12, E02-REQ-13, INV-1, INV-2

**Problem:** The timers have fixed colour bands, and a parent cannot set up a named preset with a second timer or custom thresholds on a phone.

**Approach:** Add a preset bar at the top of the page. A parent types preset text, presses "Add preset" to validate and save it, then selects it from the selector to load its timers and thresholds. Presets and the loaded timers persist in browser storage.

## Boundaries & Constraints

**Always:** INV-1: the page stays one standalone `school-timer/index.html` with no external CSS, JavaScript, or dependencies. INV-2: presets, targets, and thresholds live in browser storage. A preset that fails validation is not saved and does not change the loaded timers. A one-timer preset hides the second timer but keeps the stored second target (E02-REQ-13). Omitted thresholds default to yellow 10 and red 5 minutes (E02-REQ-11). Yellow must be greater than or equal to red (E02-REQ-12, Decision of 2026-12-14).

**Never:** saving the current timers as a preset, renaming, or deleting presets (story 3). Start, pause, or stop controls (INV-3). Any change to `targetFor`, `formatRemaining`, `parseTarget`, or `loadTarget` semantics. Changing the default thresholds seen by a timer that has no preset.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E02-REQ-09 | Unnamed single timer | Text `8:30` | Preset with no name, one timer 08:30, yellow 10, red 5; selector shows `8:30` | No error expected |
| E02-REQ-09 | Named two-timer preset | Text `Bedtime / 21:00,30,1 / 21:30,15,1` | Preset `Bedtime`, timers 21:00 (30, 1) and 21:30 (15, 1) | No error expected |
| E02-REQ-11 | Omitted thresholds | Text `Bedtime / 21:00,30` | Red defaults to 5; yellow 30, red 5 | No error expected |
| E02-REQ-12 | Invalid time | Text `Bedtime / 21:60` | Error names the bad time; nothing saved, selector and timers unchanged | Error shown on the page |
| E02-REQ-12 | Fractional threshold | Text `Bedtime / 21:00,30.5,1` | Error names the threshold; nothing saved | Error shown on the page |
| E02-REQ-12 | Yellow below red | Text `Bedtime / 21:00,3,5` | Error names yellow and red; nothing saved | Error shown on the page |
| E02-REQ-12 | Three timers | Text `A / 08:00 / 09:00 / 10:00` | Error says at most two timers; nothing saved | Error shown on the page |
| E02-REQ-12 | Malformed text | Text `21:00,abc` | Error names the bad threshold; nothing saved | Error shown on the page |
| E02-REQ-10 | Select a preset | Preset `Bedtime` selected | Both timers take the preset's targets and thresholds; second panel shown | No error expected |
| E02-REQ-13 | Select a one-timer preset | Second timer previously set to 09:45 | Second panel hidden; stored `schoolTimer.target2` still 09:45 | No error expected |
| E02-REQ-08 | Selector position | Page open | Preset selector sits in a bar above both timer panels, outside the timer area | No error expected |
| E02-REQ-06 | Reload with presets | Presets and loaded preset stored | Presets listed and selected preset's timers restored | Storage blocked: empty list, defaults, as today |

## Open Questions

(none)

</frozen-after-approval>

## Code Map

- `school-timer/index.html` -- `bandFor(diffMs)` hard-codes 10 and 5 minutes; change it to take yellow and red minutes, with defaults 10 and 5 so existing calls keep their meaning. `renderPanel(panelEl, timeEl, target, now)` takes a target only; extend it to carry thresholds. `loadTarget`, `saveTarget`, `loadSecondTarget`, `saveSecondTarget`, and `SECOND_KEY` (`schoolTimer.target2`) hold the current storage; keep `TARGET_KEY` for the first timer. The second panel visibility is currently tied to `secondTarget` being non-null; E02-REQ-13 needs a separate visibility flag so a hidden timer keeps its stored target. The top-right `.target-input` controls stay as they are.
- `school-timer/test.mjs` -- `loadPage` runs the page script in `vm` and exposes listed functions through `this.api`. The E02 tests pass `elements` for panels. `makeStorage` supports `throws` for blocked storage. Extend the exposed API when new pure functions are added.

## Tasks & Acceptance

**Execution:**
- [x] `school-timer/index.html` -- make `bandFor` take yellow and red minutes with defaults 10 and 5 -- E02-REQ-05, E02-REQ-11
- [x] `school-timer/index.html` -- add pure `parsePreset(text)` returning `{ name, timers }` or `{ error }`, following the I/O matrix; the name is the first segment only when it is not a timer spec -- E02-REQ-09, E02-REQ-11, E02-REQ-12
- [x] `school-timer/index.html` -- add a preset bar above the timer panels with a text box, an "Add preset" button, and a selector; store the preset list under a new key and show the parse error on the page without saving -- E02-REQ-08, E02-REQ-09, E02-REQ-12
- [x] `school-timer/index.html` -- on selecting a preset, set each timer's target and thresholds, show or hide the second panel, and persist the loaded state -- E02-REQ-10, E02-REQ-13, E02-REQ-06
- [x] `school-timer/index.html` -- render each panel with its own yellow and red thresholds -- E02-REQ-05
- [x] `school-timer/test.mjs` -- unit-test `parsePreset` for each row of the I/O matrix, `bandFor` with custom thresholds, and selecting a one-timer preset keeping the stored second target -- E02-REQ-05, E02-REQ-09, E02-REQ-10, E02-REQ-12, E02-REQ-13

**Acceptance Criteria:**
- E02-REQ-05: WHILE a timer runs, the page shall use that timer's yellow and red thresholds for its colour bands.
- E02-REQ-08: WHILE the page is open, the page shall show a preset selector at the top, outside the timer area.
- E02-REQ-09: WHEN the parent enters preset text, the page shall read an optional name, then one to two timers written as `HH:MM` with optional `,yellow,red` minutes, separated by ` / `.
- E02-REQ-10: WHEN the parent selects a preset, the page shall set each timer's target time and thresholds from that preset and show one or two timers to match.
- E02-REQ-11: IF a timer's yellow or red value is omitted, THEN the page shall use 10 minutes for yellow and 5 minutes for red.
- E02-REQ-12: IF preset text has an invalid time, a threshold that is not a whole number of minutes, a yellow value less than its red value, or more than two timers, THEN the page shall refuse to save the preset and name the problem.
- E02-REQ-13: WHEN a one-timer preset loads, the page shall hide the second timer and keep its stored values.

## Design Notes

Keep `targetFor`, `formatRemaining`, `parseTarget`, and `loadTarget` unchanged. Store the preset list as one JSON array of `{ name, timers }` under a new key, and let a selected preset id or name pick the active one. A duplicate name replaces the existing preset in place (Decision of 2026-12-14). Store the current first and second targets with their thresholds so a reload restores them. The second panel's visibility is a flag: a one-timer preset sets it false, and the stored `schoolTimer.target2` stays.

Golden example for `parsePreset`:
- `"Bedtime / 21:00,30,1 / 21:30,15,1"` gives name `Bedtime` and two timers.
- `"21:00,30,1"` gives no name and one timer.

## Verification

**Commands:**
- `node --test school-timer/test.mjs` -- expected: all tests pass (17 at baseline, plus the new cases)

**Manual checks (if no CLI):**
- On the Android phone and the iPad, type `Bedtime / 21:00,30,1 / 21:30,15,1`, press "Add preset", select it, and check two timers with those targets and thresholds. Type `21:00,abc` and check the error appears and the selector does not gain a preset.
