---
title: 'Parent sees two stacked timers with their own colours'
type: feature # feature | bugfix | refactor | chore
ticket: '1'
created: '2026-12-14'
status: done # draft | ready-for-dev | in-progress | in-review | built | done | blocked | dropped
baseline_revision: '991ec4a' # the commit the work starts from, set before any code change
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

**Traces:** E02-REQ-01, E02-REQ-02, E02-REQ-03, E02-REQ-04, E02-REQ-06, E02-REQ-07, INV-1, INV-2, INV-3

**Problem:** The page shows one countdown that colours the whole background. A parent with a second child needs a second countdown with its own target and colour.

**Approach:** Split the page into a top and a bottom panel. Each panel has its own target, countdown, and colour bands. The bottom panel appears only when a second target is set. Both targets persist in browser storage.

## Boundaries & Constraints

**Always:** INV-1: the page stays one standalone `school-timer/index.html` with no external CSS, JavaScript, or dependencies. INV-2: both targets are stored in browser storage, and the first target keeps the existing `schoolTimer.target` key. INV-3: no start, pause, or stop control. Each panel keeps the E01 bands (green from 10 minutes, yellow under 10, red under 5), the negative count-up, and the late flash, all using the 10 and 5 minute defaults.

**Never:** presets, a preset selector, per-timer thresholds (story 2), more than two timers, or any change to `targetFor`, `formatRemaining`, `bandFor`, or `parseTarget` semantics.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E02-REQ-01 | Two targets set | Top 08:30, bottom 09:00 | Two panels stacked, each half the screen height | No error expected |
| E02-REQ-02 | Two panels shown | Phone viewport | Both panels fit, no scrollbar | No error expected |
| E02-REQ-03 | Parent changes bottom target | Bottom input 10:00 | Only the bottom panel recomputes | Invalid time is ignored, as today |
| E02-REQ-04 | Panels differ in distance | Top 8 minutes away, bottom 30 minutes | Top panel yellow, bottom panel green, background not shared | No error expected |
| E02-REQ-06 | Page reloads | Both targets stored | Both targets shown again | Storage blocked: defaults, as today |
| E02-REQ-07 | Second target cleared | Bottom input empty | One panel fills the full screen | No error expected |

## Decisions (from the user's answers at Checkpoint 1)

- The second timer is turned on and off with one **Timer #2** toggle button, placed after Delete in the preset bar. Its label never changes; `aria-pressed` shows whether the second timer is on. This supersedes E01-REQ-06's "only control is the target time input" for story 1; the E01-REQ-06 test now checks that the only controls are time inputs and that one button, with no start, pause, stop, or reset.
- Each panel has its own target input in its top-right corner.

</frozen-after-approval>

## Code Map

- `school-timer/index.html` -- the whole app: CSS (`body.green|yellow|red|late`, `#time`, `#target-input`), the pure functions (`parseTarget`, `loadTarget`, `saveTarget`, `targetFor`, `formatRemaining`, `bandFor`), and `render(now)`, which writes one `#time` and sets the band on `document.body`. Reuse every pure function unchanged; `render` changes to take a panel.
- `school-timer/test.mjs` -- loads the page through `vm` and reads the `script` block via `loadPage`. Tests call `render` with a fake `#time` element and read `document.body.className`. Those body-based assertions change with the panels; the rest of the E01 tests stay.

## Tasks & Acceptance

**Execution:**
- [x] `school-timer/index.html` -- replace the single `#time` with two panels, top and bottom, each half the height, each with its own countdown and band class -- E02-REQ-01, E02-REQ-02, E02-REQ-04
- [x] `school-timer/index.html` -- add a second target input and store it under `schoolTimer.target2`, with a loader that returns null (not the default) when unset -- E02-REQ-03, E02-REQ-06, E02-REQ-07
- [x] `school-timer/index.html` -- hide the bottom panel and let the top panel fill the screen when no second target is set -- E02-REQ-07
- [x] `school-timer/test.mjs` -- point render tests at panels, and add cases for per-panel bands, second-target restore, and the single-panel case -- E02-REQ-04, E02-REQ-06, E02-REQ-07

**Acceptance Criteria:**
- E02-REQ-01: WHEN two targets are set, the page shall show two panels stacked top and bottom, each using half the screen height.
- E02-REQ-02: WHILE two panels are shown, the page shall fit both in the viewport without scrolling.
- E02-REQ-03: WHILE the page is open, the page shall recompute only the panel whose target the parent changed.
- E02-REQ-04: WHILE a timer runs, the page shall colour only its own panel from its own target.
- E02-REQ-06: WHEN the page reloads, the page shall restore both targets from browser storage.
- E02-REQ-07: IF no second target is set, THEN the page shall show one panel using the full screen.

## Design Notes

Keep the pure functions as they are. Introduce a panel object per timer (element plus target key) so `render` can run once per panel. Set the band class on the panel, not on `body`, so one panel's colour cannot change the other's. Set the body background to a neutral grey so the panel colours show through. The late flash moves to the panel as well.

## Verification

**Commands:**
- `node --test school-timer/test.mjs` -- expected: all tests pass (14 at baseline, plus the new cases)

**Manual checks (if no CLI):**
- On the Android phone and the iPad, with two targets set, both panels stack with no scrolling, each colours from its own target, and both targets survive a reload. With the second target cleared, one panel fills the screen.

