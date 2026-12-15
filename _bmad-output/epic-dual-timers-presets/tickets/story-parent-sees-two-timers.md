---
tracker_id: ""
id: 1
type: story
title: "Parent sees two stacked timers with their own colours"
parent: epic-dual-timers-presets
covers: ["E02-REQ-01", "E02-REQ-02", "E02-REQ-03", "E02-REQ-04", "E02-REQ-06", "E02-REQ-07"]
okrs: []
invariants: ["INV-1", "INV-2", "INV-3"]
context: []
after: []
assignee: ""
refined: true
hitl: true
risk: medium
---

# Parent sees two stacked timers with their own colours

## Description

A parent can see a second countdown stacked under the first, each with its own target time and colour bands. Both targets are kept after a reload. With only one timer defined, that timer fills the screen. Story 1 uses the 10-minute yellow and 5-minute red defaults for every timer until story 2 adds preset thresholds.

Hands-on step: the parent checks on the Android phone and the iPad that both timers fit without scrolling.

## Invariants & Boundaries

- Binding invariants: INV-1 (single standalone HTML file), INV-2 (browser storage), INV-3 (no run controls).
- Must not change: the colour rule for a single timer, which keeps the E01 bands, now applied to its own half when two timers are shown.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-01 | Two timers defined | Two timers stacked top and bottom, each half the height | Manual on device |
| E02-REQ-02 | Two timers shown on phone and iPad | Both fit with no scrolling | Manual on device |
| E02-REQ-03 | Change one timer's target | Only that timer's target changes | Manual on device |
| E02-REQ-04 | One timer 8 minutes from its target, the other 30 minutes | Lower half yellow, upper half green | Manual on device |
| E02-REQ-06 | Reload the page | Both targets and thresholds still shown | Manual on device |
| E02-REQ-07 | Only one timer defined | That timer fills the full screen | Manual on device |

Verify: On the Android phone and the iPad, with two timers defined, both show stacked without scrolling, each colours its own half from its own target, and both targets are still there after a reload. With one timer defined, it fills the screen.

## References

- parent — _bmad-output/epic-dual-timers-presets/epic-dual-timers-presets.md, section Requirements
- superseded — _bmad-output/epic-initial-prototype/epic-initial-prototype.md, section Requirements (E01-REQ-01 to E01-REQ-03 and E01-REQ-12 for page-wide colour)

## Notes

- Decision: 2026-12-14, each timer colours its own half, superseding the page-wide colour rule from the first epic. Recorded in the parent epic.
