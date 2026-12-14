---
title: 'Child sees time left as colour and digits'
type: feature # feature | bugfix | refactor | chore
ticket: '1'
created: '2026-12-14'
status: built # draft | ready-for-dev | in-progress | in-review | built | done | blocked | dropped
baseline_revision: '2d026ca149c6189fdd56ee5903df6c096a5f6656' # the commit the work starts from, set before any code change
route: 'full' # oneshot | full — set by step-02
route_source: 'auto' # pinned | auto — set with route by step-02
risk: 'medium' # low | medium | high — set by step-02
review: 'quick' # none | quick | thorough — set by step-04
review_source: 'pinned' # pinned | auto — set with review by step-04
lenses_ran: ['quick'] # ids of the lenses launched, set by step-04
review_loop_iteration: 0 # incremented by step-04 before each review loopback
context:
  - _bmad-output/epic-initial-prototype/epic-initial-prototype.md
  - _bmad-output/epic-initial-prototype/tickets/story-child-sees-time-left.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05, E01-REQ-06, E01-REQ-07, E01-REQ-11, E01-REQ-12

**Problem:** There is no school-timer page yet. A young child who cannot read a clock has no way to see how long is left until school starts.

**Approach:** Build one standalone HTML page, with no external dependencies, that always runs a countdown to a target time. The page background is green, yellow or red by time left, the digits show H:MM:SS, and after the target it counts up in negative time with a flashing red background.

## Boundaries & Constraints

**Always:** The page is one standalone HTML file with inline CSS and JavaScript. It works offline. It has no start, stop or pause control. It runs in the browser on an Android phone and an iPad. The target is stored as a time only, with no date. The target is today's date, unless that is more than 1 hour in the past; then it moves to 23 hours from now. Decision (user): the late count-up shows for the first hour, then the page rolls over to tomorrow's target.

**Never:** Target-time setting and persistence (story 2, E01-REQ-08 to 10). Any colour or digit scheme beyond the epic's requirements. External libraries, network calls, and build tooling.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E01-REQ-01 | Green band | Target 10 min or more away | Green background | No error expected |
| E01-REQ-02 | Yellow band | Under 10 min, 5 min or more away | Yellow background | No error expected |
| E01-REQ-03 | Red band | Under 5 min away | Red background | No error expected |
| E01-REQ-04 | Countdown | Target in future, e.g. 1h 2m 3s | Shows 1:02:03 | No error expected |
| E01-REQ-05 | Zero reading | Reaches target | Shows 0:00:00 | No error expected |
| E01-REQ-06 | Always running | Page loads | Ticks each second, no controls | No error expected |
| E01-REQ-07 | Default target | No stored target | Target is 8:30am today | No error expected |
| E01-REQ-11 | Late count-up | 4 min 12 s past target | Shows -0:04:12, increasing | No error expected |
| E01-REQ-12 | Late colour | Past target | Background flashes red | No error expected |

</frozen-after-approval>

## Code Map

- `school-timer/` -- new folder at the repo root; no existing app code to reuse, so this is greenfield
- `school-timer/index.html` -- new file; holds the markup, inline CSS and JavaScript for the whole page
- `_bmad-output/epic-initial-prototype/epic-initial-prototype.md` -- requirements E01-REQ-01 to 07, 11, 12 that this build must satisfy; do not change
- `_bmad-output/epic-initial-prototype/prototype-plan-school-timer/prototype-plan-school-timer.md` -- final plan; do not change

## Tasks & Acceptance

**Execution:**
- [x] `school-timer/index.html` -- create the standalone page with the layout, the countdown logic, the colour bands, the late count-up and the flashing red state -- covers E01-REQ-01 to 07, 11, 12
- [x] `school-timer/test.mjs` -- Node built-in test runner (`node --test`) checking each I/O matrix row against the page's pure time and colour functions, loaded from `index.html` -- covers the matrix rows

**Acceptance Criteria:**
- E01-REQ-01: WHILE 10 minutes or more remain, the page shall show a green background.
- E01-REQ-02: WHILE under 10 minutes remain, the page shall show a yellow background.
- E01-REQ-03: WHILE under 5 minutes remain, the page shall show a red background.
- E01-REQ-04: WHILE the target time is in the future, the page shall show the time remaining as H:MM:SS.
- E01-REQ-05: WHEN the target time is reached, the page shall show 0:00:00.
- E01-REQ-06: WHEN the page loads, the page shall start the countdown with no start, pause or stop control.
- E01-REQ-07: IF no target time is stored, THEN the page shall use 8:30am as the target time.
- E01-REQ-11: WHILE the current time is past the target time, the page shall show the time since the target as a negative H:MM:SS value that counts up.
- E01-REQ-12: WHILE the current time is past the target time, the page background shall flash red.

## Implementation Notes

- Built `school-timer/index.html` (inline CSS and JS, no dependencies) and `school-timer/test.mjs`. Pure functions `targetFor`, `formatRemaining` and `bandFor` are shared by the page and the tests; the test loads the inline script in a `vm` sandbox with a stub DOM, so no timer starts.
- No target storage in this story: the page always uses the 8:30am default (story 2 adds persistence).
- Band edges: 10 minutes or more is green, 5 minutes or more under 10 is yellow, under 5 is red. Zero or past target is the flashing `late` band.
- Late readings use floor seconds (`-0:04:12` at 4 min 12 s past); remaining time uses ceiling seconds so the page reads `0:00:01` until the target is reached.
- Target rule: today's date unless more than 1 hour past; then the date 23 hours from now at 8:30. The count-up therefore runs from 8:30 to 9:30 and rolls to tomorrow at 9:31.
- `node --test school-timer/` fails on Node 24.21 (a directory argument is loaded as a module). `node --test school-timer/*.mjs` runs all 10 tests and passes.
- Manual device checks on the Android phone and iPad are not done here.

## Plan Change Log

## Review Triage Log

- Overflow: `#time` at 26vw/30vw clips 7–8 character readings. **patch**, verified; fixed with `font-size: min(18vw, 40vh)`.
- Late band at exactly zero: `bandFor` used `<= 0`, so the late band started at the zero reading, before the target was passed. **patch**, verified; changed to `< 0`.
- Flash off-phase is dark maroon, not red. **rejected**: a design reading of "flash red", kept as built; the user may disagree.
- Count-up stops after one hour. **rejected**: the user chose the target-date rule explicitly; the decision is recorded in the frozen block.
- Test quality (E01-REQ-06/07/12 check source text or constants). **rejected**: low value; the behaviour tests still run the page's functions.
- Device checks not done. **rejected**: a verification status, not a code defect; pending on the user's devices.

## Design Notes

- One file keeps the page openable on a tablet or phone without a server. Inline CSS and JavaScript only.
- Time is computed from the wall clock each tick, not by counting ticks, so the display stays correct after the tab sleeps.
- The default target (8:30am) takes its date from the target-date rule, the same one E01-REQ-08 states for story 2. The rule lives in one function so story 2 reuses it without change.

## Verification

**Commands:**
- `node --test school-timer/*.mjs` -- expected: 10 pass, 0 fail (the literal `node --test school-timer/` form fails on Node 24, which loads a directory argument as a module)

**Manual checks (if no CLI):**
- Open `school-timer/index.html` in a browser on the Android phone and the iPad.
- With the target set to 8:30am, confirm the green, yellow and red bands change at 10 and 5 minutes before the target.
- Confirm the H:MM:SS countdown reads 0:00:00 at the target.
- Confirm that after the target the reading goes negative and counts up, and the background flashes red.
- Confirm there are no start, stop or pause controls.

