---
tracker_id: ""
id: 1
type: story
title: "Child sees time left as colour and digits"
parent: epic-initial-prototype
covers: ["E01-REQ-01", "E01-REQ-02", "E01-REQ-03", "E01-REQ-04", "E01-REQ-05", "E01-REQ-06", "E01-REQ-07", "E01-REQ-11", "E01-REQ-12"]
okrs: []
invariants: []
context: []
after: []
assignee: ""
refined: true
hitl: true
risk: medium
---

# Child sees time left as colour and digits

## Description

A child who has been taught the colours can read roughly how much time is left from the page background, and can read the exact time from the large H:MM:SS countdown. This story is the first slice of the epic, so it covers the display and not the target-time settings.

## Requirements

- **E01-REQ-01 — Green band:** WHILE 10 minutes or more remain, the page background shall be green.
- **E01-REQ-02 — Yellow band:** WHILE under 10 minutes remain, the page background shall be yellow.
- **E01-REQ-03 — Red band:** WHILE under 5 minutes remain, the page background shall be red.
- **E01-REQ-04 — Digital countdown:** WHILE the target time is in the future, the page shall show the time remaining as H:MM:SS.
- **E01-REQ-05 — Zero reading:** WHEN the target time is reached, the page shall show 0:00:00.
- **E01-REQ-06 — Always running:** WHEN the page loads, the page shall start the countdown with no start, pause or stop control.
- **E01-REQ-07 — Default target:** IF no target time is stored, THEN the page shall use 8:30am as the target time.
- **E01-REQ-11 — Late count-up:** WHILE the current time is past the target time, the page shall show the time since the target as a negative H:MM:SS value that counts up (for example -0:04:12).
- **E01-REQ-12 — Late colour:** WHILE the current time is past the target time, the page background shall flash red.

## Invariants & Boundaries

- Binding invariants: none in the epic.
- Must not change: the page must stay one standalone HTML file with no external dependencies.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-01 | 10 minutes or more before target | Green background | Manual on device |
| E01-REQ-02 | Between 5 and under 10 minutes before target | Yellow background | Manual on device |
| E01-REQ-03 | Under 5 minutes before target | Red background | Manual on device |
| E01-REQ-04 | Any time before target | H:MM:SS countdown shown | Manual on device |
| E01-REQ-05 | Target time reached | 0:00:00 shown | Manual on device |
| E01-REQ-06 | Page loaded | Countdown runs with no controls | Manual on device |
| E01-REQ-07 | No stored target | Target is 8:30am | Manual on device |
| E01-REQ-11 | 4 minutes 12 seconds after target | -0:04:12 shown, counting up | Manual on device |
| E01-REQ-12 | After target | Background flashes red | Manual on device |

Verify: On the Android phone and the iPad, the page starts at the 8:30am default, shows green from 10 minutes, yellow under 10, red under 5, counts down in H:MM:SS, shows 0:00:00 at the target time, then shows a negative H:MM:SS count-up with a flashing red background.

## References

- parent — _bmad-output/epic-initial-prototype/epic-initial-prototype.md, section Requirements
- prototype-plan — _bmad-output/epic-initial-prototype/prototype-plan-school-timer/prototype-plan-school-timer.md, section Look and feel

## Notes

- Decision: green covers 10 minutes or more, not 30, and the page shows a negative count-up and flashing red after the target. Both are recorded in the epic.
