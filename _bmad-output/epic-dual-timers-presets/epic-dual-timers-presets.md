---
tracker_id: ""
type: epic
title: "Dual timers and named presets"
parent: ""
covers: ["E02-REQ-01", "E02-REQ-02", "E02-REQ-03", "E02-REQ-04", "E02-REQ-05", "E02-REQ-06", "E02-REQ-07", "E02-REQ-08", "E02-REQ-09", "E02-REQ-10", "E02-REQ-11", "E02-REQ-12", "E02-REQ-13", "E02-REQ-14", "E02-REQ-15", "E02-REQ-16", "E02-REQ-17"]
okrs: []
invariants: ["INV-1", "INV-2", "INV-3"]
sources:
  - requests/dual-timers.md
companions: []
after: []
refined: true
risk: medium
---

# Dual timers and named presets

## Description

A parent can run a second countdown for a second child with a different target time. Both timers stack top and bottom, each using half the screen. Named presets at the top of the page load one or two timers in a single tap, and each timer can carry its own yellow and red thresholds. A preset is typed as plain text so it is quick to set up on a phone.

This epic supersedes the page-wide colour rules of [epic-initial-prototype](/home/kenneth/k/Repos/ai-workflow-eval/school-timer-bmad/_bmad-output/epic-initial-prototype/epic-initial-prototype.md): each timer now colours its own half of the screen.

## Outcome

A parent can set up a one-child or two-child schedule once as a text preset, load it on the phone, and both children see their own countdown without the page scrolling.

## OKRs

None. This is a personal prototype with no measured target.

## Invariants

- **INV-1 — Single file:** The page shall remain one standalone HTML file with no external CSS, JavaScript, or dependencies.
- **INV-2 — Browser storage:** The page shall keep every timer target, threshold, and preset in browser storage.
- **INV-3 — No run controls:** The page shall show no start, pause, or stop control for any timer.

## Requirements

- **E02-REQ-01 — Stacked timers:** WHEN two timers are defined, the page shall show them stacked top and bottom, each using half the screen height.
- **E02-REQ-02 — No scrolling:** WHILE two timers are shown, the page shall fit both timers in the viewport without scrolling.
- **E02-REQ-03 — Own target:** WHILE two timers run, the page shall let the parent change each timer's target time independently.
- **E02-REQ-04 — Own colour:** WHILE a timer runs, the page shall colour that timer's half of the screen from its own target time.
- **E02-REQ-05 — Own thresholds:** WHILE a timer runs, the page shall use that timer's yellow and red thresholds for its colour bands.
- **E02-REQ-06 — Restore timers:** WHEN the page reloads, the page shall restore each timer's target time and thresholds from browser storage.
- **E02-REQ-07 — Single default:** IF no second timer is defined, THEN the page shall show one timer using the full screen.
- **E02-REQ-08 — Preset selector:** WHILE the page is open, the page shall show a preset selector at the top, outside the timer area.
- **E02-REQ-09 — Preset text:** WHEN the parent enters preset text, the page shall read an optional name, then one to two timers written as `HH:MM` with optional `,yellow,red` minutes, separated by ` / `.
- **E02-REQ-10 — Load preset:** WHEN the parent selects a preset, the page shall set each timer's target time and thresholds from that preset and show one or two timers to match.
- **E02-REQ-11 — Default thresholds:** IF a timer's yellow or red value is omitted, THEN the page shall use 10 minutes for yellow and 5 minutes for red.
- **E02-REQ-12 — Reject bad text:** IF preset text has an invalid time, a threshold that is not a whole number of minutes, a yellow value less than its red value, or more than two timers, THEN the page shall refuse to save the preset and name the problem.
- **E02-REQ-13 — Hide second timer:** WHEN a one-timer preset loads, the page shall hide the second timer and keep its stored values.
- **E02-REQ-14 — Save preset:** WHEN the parent saves the current timers with a name, the page shall create a preset from their target times and thresholds.
- **E02-REQ-15 — Rename preset:** WHEN the parent renames a preset, the page shall keep its timers and thresholds under the new name.
- **E02-REQ-16 — Delete preset:** WHEN the parent deletes a preset, the page shall remove it from browser storage.
- **E02-REQ-17 — Restore presets:** WHEN the page reloads, the page shall restore all presets from browser storage.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Parent sees two stacked timers, each with its own target and colours, restored on reload | E02-REQ-01 to E02-REQ-04, E02-REQ-06, E02-REQ-07 | INV-1, INV-2, INV-3 | none |
| **S2** | Parent types preset text, selects it from the top bar, and both timers load with their own thresholds | E02-REQ-05, E02-REQ-08 to E02-REQ-13 | INV-1, INV-2 | none |
| **S3** | Parent saves, renames, and deletes presets, and the list survives a reload | E02-REQ-14 to E02-REQ-17 | INV-2 | none |

## Done when

- On the Android phone and the iPad, a parent enters `Bedtime / 21:00,30,1 / 21:30,15,1`, loads it, and sees two stacked timers with their own colours and no scrolling.
- After a page reload, the presets and both timers' targets are still there.
- Entering `21:00,abc` shows a clear error and saves nothing.

## Boundaries

- Non-goal: more than two timers.
- Non-goal: entering dates; the date rule from E01-REQ-08 still applies to every timer.
- Non-goal: syncing presets between devices.
- Non-goal: start, pause, or stop controls (INV-3).

## References

- parent — [epic-initial-prototype](/home/kenneth/k/Repos/ai-workflow-eval/school-timer-bmad/_bmad-output/epic-initial-prototype/epic-initial-prototype.md), section Requirements (E01-REQ-08 to E01-REQ-10 still apply per timer)
- request — [dual-timers.md](/home/kenneth/k/Repos/ai-workflow-eval/school-timer-bmad/requests/dual-timers.md), all sections

## Notes

- Decision: 2026-12-14, one epic covering dual timers and presets, not two. Chosen by the user.
- Decision: 2026-12-14, this epic supersedes the page-wide colour rules E01-REQ-01 to E01-REQ-03 and E01-REQ-12. Each timer colours its own half. The built E01 stories are unchanged and are the baseline.
- Decision: 2026-12-14, a one-timer preset hides the second timer rather than clearing its target.
- Decision: 2026-12-14, thresholds are whole minutes, and yellow must be greater than or equal to red. A preset with yellow below red is refused (E02-REQ-12). Confirmed by the user.
- Decision: 2026-12-14, the page is built on the existing `school-timer/index.html`. Confirmed by the user.
- Decision: 2026-12-14, the preset selector shows the preset name, and an unnamed preset appears by its time text. Confirmed by the user.
- Decision: 2026-12-14, preset text is submitted with an explicit "Add preset" button. Text that fails validation creates no preset, and the page names the problem (E02-REQ-12). Confirmed by the user.
- Decision: 2026-12-14, typed presets persist across reloads from story 2, using browser storage (INV-2). Confirmed by the user.
- Decision: 2026-12-14, a typed preset whose name matches an existing preset replaces it. Confirmed by the user.
