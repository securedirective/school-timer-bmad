---
tracker_id: ""
id: 2
type: story
title: "Parent sets the target time and it persists"
parent: epic-initial-prototype
covers: ["E01-REQ-08", "E01-REQ-09", "E01-REQ-10"]
okrs: []
invariants: []
context: []
after: [1]
assignee: ""
refined: true
hitl: false
risk: low
---

# Parent sets the target time and it persists

## Description

A parent changes the target time while the countdown runs, and the page keeps that target after a reload. The child-facing display from story 1 does not change. A small time input, always visible in a corner, is added for the parent.

## Requirements

- **E01-REQ-08 — Target date rule:** WHEN a target time is set, the page shall use today unless that is more than 1 hour in the past, then 23 hours from now.
- **E01-REQ-09 — Adjustable target:** WHILE the countdown runs, the page shall accept a new target time and recompute the countdown.
- **E01-REQ-10 — Persisted target:** WHEN the page reloads, the page shall restore the last target time from browser storage.

## Invariants & Boundaries

- Binding invariants: none in the epic.
- Must not change: the page must stay one standalone HTML file with no external dependencies. The time input is the only new control. It must not be a start, pause or stop control (E01-REQ-06), and it must not change the colour bands or the late count-up.
- Must not change: the default 8:30am target from E01-REQ-07 still applies when nothing is stored.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-08 | Set a target time later today | Countdown targets today at that time | Node test on the target function |
| E01-REQ-08 | Set a time more than 1 hour past | Target moves to 23 hours from now | Node test on the target function |
| E01-REQ-09 | Set a new target while running | Countdown recomputes at once | Node test on the recompute path; manual on device |
| E01-REQ-10 | Set a target, reload the page | Same target restored | Node test with a stubbed storage; manual on device |
| E01-REQ-07 | Nothing stored | Target is 8:30am | Existing test in `school-timer/test.mjs` |

Verify: On the Android phone and the iPad, a parent changes the time in the corner input, and the countdown recomputes. After a reload the same target is shown. A time more than 1 hour past moves the target to tomorrow.

## References

- parent — _bmad-output/epic-initial-prototype/epic-initial-prototype.md, section Requirements
- story-1 — _bmad-output/epic-initial-prototype/tickets/story-child-sees-time-left.md

## Notes

- Decision: the parent uses a small, always-visible time input in a corner, not a button. Changed by the user from the earlier "Set time" button to save a tap; the epic does not name a control.
