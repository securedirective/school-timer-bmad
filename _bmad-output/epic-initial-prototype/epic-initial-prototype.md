---
type: epic
title: "Initial prototype"
parent: none
covers: []
okrs: []
invariants: []
sources:
  - _bmad-output/epic-initial-prototype/prototype-plan-school-timer/prototype-plan-school-timer.md
companions: []
after: []
refined: true
risk: low
status: done
---

# Initial prototype

## Description

A single standalone HTML page that shows a young child how much time is left before school, using a background colour and a large digital countdown. The child is taught what the colours mean, and a parent sets the target time. The final plan is the input: `prototype-plan-school-timer.md`.

## Outcome

After being taught the colours, a young child can tell whether there is plenty of time, a little, or almost none before getting ready.

## Requirements

- **E01-REQ-01 — Green band:** WHILE 10 minutes or more remain, the page background shall be green.
- **E01-REQ-02 — Yellow band:** WHILE under 10 minutes remain, the page background shall be yellow.
- **E01-REQ-03 — Red band:** WHILE under 5 minutes remain, the page background shall be red.
- **E01-REQ-04 — Digital countdown:** WHILE the target time is in the future, the page shall show the time remaining as H:MM:SS.
- **E01-REQ-05 — Zero reading:** WHEN the target time is reached, the page shall show 0:00:00.
- **E01-REQ-06 — Always running:** WHEN the page loads, the page shall start the countdown with no start, pause or stop control.
- **E01-REQ-07 — Default target:** IF no target time is stored, THEN the page shall use 8:30am as the target time.
- **E01-REQ-08 — Target date rule:** WHEN a target time is set, the page shall use today unless that is more than 1 hour in the past, then 23 hours from now.
- **E01-REQ-09 — Adjustable target:** WHILE the countdown runs, the page shall accept a new target time and recompute the countdown.
- **E01-REQ-10 — Persisted target:** WHEN the page reloads, the page shall restore the last target time from browser storage.
- **E01-REQ-11 — Late count-up:** WHILE the current time is past the target time, the page shall show the time since the target as a negative H:MM:SS value that counts up (for example -0:04:12).
- **E01-REQ-12 — Late colour:** WHILE the current time is past the target time, the page background shall flash red.

## Done when

- A child who has been taught the colours reads the time left correctly from the background colour on the Android phone and the iPad.

## Boundaries

- Non-goal: no shrinking arc or dial.
- Non-goal: no start, pause or stop control.
- Non-goal: no storage beyond browser storage.

## References

- prototype-plan — _bmad-output/epic-initial-prototype/prototype-plan-school-timer/prototype-plan-school-timer.md, all sections

## Notes

- Decision: green covers 10 minutes or more, not 30. The plan's 30-minute green line leaves 10 to under 30 minutes with no colour. The user chose green from 10 minutes, so yellow is under 10 and red is under 5. The final plan is unchanged; this line overrides it for E01-REQ-01.
- Decision: after the target time, the countdown shows a negative H:MM:SS value that counts up to show how late the child is, and the background flashes red. Requested by the user; it adds E01-REQ-11 and E01-REQ-12, and the final plan is unchanged.
- Assumption: the build goes in a `school-timer/` folder at the repository root, on the current branch.
