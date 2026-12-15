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

A parent can run a second countdown for a second child with a different target time. Both timers stack top and bottom, each using half the screen. Named presets at the top of the page load one or two timers in a single tap, and each timer can carry its own yellow and red thresholds. A parent makes a preset by setting the timers on the page, typing a name, and pressing save. The text box at the top shows the name of the selected preset, and it is also where a new name is typed to save.

This epic supersedes the page-wide colour rules of [epic-initial-prototype](/home/kenneth/k/Repos/ai-workflow-eval/school-timer-bmad/_bmad-output/epic-initial-prototype/epic-initial-prototype.md): each timer now colours its own half of the screen.

## Outcome

A parent can save a one-child or two-child schedule once as a named preset, load it on the phone later, and both children see their own countdown without the page scrolling.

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
- **E02-REQ-08 — Preset bar:** WHILE the page is open, the page shall show a preset bar at the top, outside the timer area, with a name text box and a preset selector.
- **E02-REQ-09 — Name shows selection:** WHILE a preset is selected, the page shall show that preset's name in the name text box.
- **E02-REQ-10 — Load preset:** WHEN the parent selects a preset, the page shall set each timer's target time and thresholds from that preset and show one or two timers to match.
- **E02-REQ-11 — Default thresholds:** IF a timer has no yellow or red value stored, THEN the page shall use 10 minutes for yellow and 5 minutes for red.
- **E02-REQ-12 — Name required:** IF the parent presses save with an empty name, THEN the page shall save nothing and ask for a name.
- **E02-REQ-13 — Hide second timer:** WHEN a one-timer preset loads, the page shall hide the second timer and keep its stored values.
- **E02-REQ-14 — Save current timers:** WHEN the parent presses save with a name, the page shall save the current timers, one or two, with their target times and thresholds, as a preset under that name.
- **E02-REQ-15 — Overwrite preset:** IF a preset with the saved name already exists, THEN the page shall replace it with the current timers.
- **E02-REQ-16 — Delete preset:** WHEN the parent deletes the selected preset, the page shall remove it from browser storage.
- **E02-REQ-17 — Restore presets:** WHEN the page reloads, the page shall restore all presets from browser storage.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Parent sees two stacked timers, each with its own target and colours, restored on reload | E02-REQ-01 to E02-REQ-04, E02-REQ-06, E02-REQ-07 | INV-1, INV-2, INV-3 | none |
| **S2** | Parent selects a preset from the top bar, its name shows, and the timers load its times and thresholds | E02-REQ-05, E02-REQ-08 to E02-REQ-11, E02-REQ-13 | INV-1, INV-2 | none |
| **S3** | Parent saves the current timers under a name, overwrites or deletes presets, and the list survives a reload | E02-REQ-12, E02-REQ-14 to E02-REQ-17 | INV-2 | none |

## Done when

- On the Android phone and the iPad, a parent sets two timers, types `Bedtime` in the name box, presses save, and after a reload selects `Bedtime` and sees two stacked timers with their own colours and no scrolling.
- Saving a second time under `Bedtime` replaces it, and saving with an empty name saves nothing.
- After a page reload, the presets and both timers' targets are still there.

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
- Decision: 2026-12-14, the page is built on the existing `school-timer/index.html`. Confirmed by the user.
- Decision: 2026-12-14, presets persist across reloads, using browser storage (INV-2).
- Decision: 2026-12-14 (revised), a preset is made by saving the current timers under a name, not by typing preset text. The user discarded the earlier text-format requirements, so the text format, the `HH:MM,yellow,red` syntax, and the "Add preset" button are removed. The earlier decisions on unnamed presets, whole-minute threshold text, and yellow-below-red refusal no longer apply.
- Decision: 2026-12-14 (revised), the name text box shows the selected preset's name, and it is also where a new name is typed to save. Saving with a name that already exists overwrites that preset. Confirmed by the user.

## Open questions

- Thresholds: nothing in the new design sets a timer's yellow or red value. This draft keeps the thresholds a loaded preset carries, or the 10/5 defaults, and saves them with the timers. Confirm, or specify a way to edit thresholds.
- Rename: the request asked for rename, but the new save-and-overwrite process has no rename step. This draft drops rename; to rename, save the timers under the new name and delete the old one. Confirm, or add a rename action.
