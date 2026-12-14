---
title: 'Parent sets the target time and it persists'
type: feature # feature | bugfix | refactor | chore
ticket: '2'
created: '2026-12-14'
status: built # draft | ready-for-dev | in-progress | in-review | built | done | blocked | dropped
baseline_revision: '992d34f' # the commit the work starts from, set before any code change
route: 'full' # oneshot | full — set by step-02
route_source: 'auto' # pinned | auto — set with route by step-02
risk: 'low' # low | medium | high — set by step-02; a CI process can read it to decide how much review the change gets
review: 'quick' # none | quick | thorough — set by step-04
review_source: 'pinned' # pinned | auto — set with review by step-04
lenses_ran: ['quick'] # ids of the lenses launched, set by step-04
review_loop_iteration: 0 # incremented by step-04 before each review loopback
context: ['_bmad-output/epic-initial-prototype/tickets/story-parent-sets-target-time.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-08, E01-REQ-09, E01-REQ-10

**Problem:** The page always targets 8:30am. A parent cannot change the target, and a reload forgets any change.

**Approach:** Show a small time input in a corner, always visible. A valid change becomes the target at once and is saved in browser storage. On load the page restores the saved target, and falls back to the 8:30am default when nothing valid is stored. The input shows the current target.

## Boundaries & Constraints

**Always:** The page stays one standalone HTML file with no external dependencies. The time input is the only new control and is not start, pause or stop. The colour bands and the late count-up behave as in story 1.

**Never:** No change to the default 8:30am (E01-REQ-07) when nothing is stored. No new storage backend, no network calls, no account or login.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E01-REQ-08 | Target later today | Now 07:00, set 08:15 | Target is 08:15 today; reading 1:15:00 | No error expected |
| E01-REQ-08 | Target more than 1 hour past | Now 09:31, stored 08:30 | Target moves to 23 hours from now | No error expected |
| E01-REQ-09 | New target while running | Running at 07:00, user sets 08:15 | Reading recomputes to 1:15:00 at once | No error expected |
| E01-REQ-09 | Cleared time input | User clears the input | Current target kept | Ignored, no error shown |
| E01-REQ-10 | Reload restores target | Saved "08:15", page loads | Target 08:15 | No error expected |
| E01-REQ-10 | Nothing stored | No saved value | Target 8:30am | No error expected |
| E01-REQ-10 | Invalid stored value | Saved "25:99" | Target 8:30am | Falls back to default |
| E01-REQ-10 | Storage unavailable | localStorage throws | Target 8:30am; page keeps working | Caught, no error shown |

## Code Map

- `school-timer/index.html` -- the whole page: `DEFAULT_TARGET`, `targetFor`, `formatRemaining`, `bandFor`, `render`, bootstrap block. Extend here; do not restructure the bands or count-up.
- `school-timer/test.mjs` -- loads the inline script in a `vm` sandbox and exposes the pure functions. Extend it; the stub document must also serve the new button and input so the bootstrap still runs without timers.
- `_bmad-output/epic-initial-prototype/tickets/story-parent-sets-target-time.md` -- the approved ticket. Read only.

## Tasks & Acceptance

**Execution:**
- `school-timer/index.html` -- add `parseTarget` (HH:MM string to `{hour, minute}` or null), `loadTarget`/`saveTarget` using `localStorage` key `schoolTimer.target` inside try/catch, an always-visible corner `<input type="time">` that shows the current target, and make `render` use the stored target -- covers E01-REQ-08 to 10
- [x] `school-timer/test.mjs` -- add matrix tests for each row above, using a stub storage in the sandbox; narrow the E01-REQ-06 markup check so only the time input is allowed -- covers the matrix rows

**Acceptance Criteria:**
- E01-REQ-08: WHEN a target time is set, the system shall use today unless that is more than 1 hour in the past, then 23 hours from now.
- E01-REQ-09: WHILE the countdown runs, the system shall accept a new target time and recompute the reading at once.
- E01-REQ-10: WHEN the page reloads, the system shall restore the last valid target time from browser storage.

## Design Notes

- One target value drives everything: `render` reads the current target, so the setter only saves it and calls `render`. No second timer.
- Storage format is `HH:MM` (24-hour), the same shape the time input returns, so no conversion layer is needed.
- The time input is always visible, so a change takes one tap. This is a deliberate user choice; it puts one control on the child-facing screen.

## Verification

**Commands:**
- `node --test school-timer/*.mjs` -- expected: all tests pass, 0 fail (the literal `node --test school-timer/` form fails on Node 24)

**Manual checks (if no CLI):**
- On the Android phone and iPad: change the time in the corner input, and the reading recomputes; reload and the same target remains.
</frozen-after-approval>

## Implementation Notes

- Tests: `node --test school-timer/*.mjs` -- 14 pass, 0 fail (10 from story 1, 4 new).
- Tests compare `HH:MM` strings, not objects, because vm-context objects fail strict prototype checks.
- Not run in a browser; device layout of the corner button and time input is untested.

## Plan Change Log

## Review Triage Log

- Quick review (code-review lens): no findings. Gap noted, not patched: the click and change handlers have no automated test. Covered by the manual device checks in Verification.
