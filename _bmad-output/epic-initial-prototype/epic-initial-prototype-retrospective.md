---
epic: epic-initial-prototype
date: 2026-12-14
verdict: accepted-with-open-items
criteria: declared
headless: false
---

# Retrospective: Initial prototype

## Epic summary

- **Epic:** [epic-initial-prototype](./epic-initial-prototype.md). The first build: a full-screen countdown page with colour bands, a target time, and browser storage.
- **Frontmatter status:** `done`. The epic file says so, and commit `775e01e` ("docs: mark epic-initial-prototype done") set it.
- **Tickets:** both are `built`, not `done`.
  - Story 1, child sees time left as colour and digits (`ref 1`, `built`, `review`).
  - Story 2, parent sets the target time and it persists (`ref 2`, `built`, `review`).
- **Unfinished (`pending_tickets`):** none. `built` counts as finished by the build, but the tickets were never called `done`, so they are listed here.
- **Plan range:** `2d026ca..775e01e` (5 commits, 0 merges).
- **Trace (`tickets.py trace`):** clean. All 12 requirements (E01-REQ-01 to 12) are covered by a plan.
- **Churn (`git_evidence.py`):** [index.html](../../school-timer/index.html) (+164 / −16) and [test.mjs](../../school-timer/test.mjs) (+185 / −16). The page was one file after this epic, 148 lines.

### Evidence inventory

| Evidence | Status |
|---|---|
| Epic file, requirements, Done-when, Notes | Available |
| Ticket entries, story files, plans | Available (2 plans) |
| Code and test diff | Available (5 commits, via git) |
| Device check on Android and iPad (Done-when) | User-confirmed in this retro. No record in the repository. |
| Session logs | Not provided. |
| Previous retro | None. This is the first epic. |

## Findings

### By aggregate view

- **Spec-to-implementation reconciliation.** Requirements E01-REQ-01 to 03 and E01-REQ-12 are still written as active in the epic file. Epic 2 supersedes them: the Notes say so (the epic's line 88, [the Epic 2 file](../epic-dual-timers-presets/epic-dual-timers-presets.md)), but the Epic 1 Requirements section carries no marker. **Propose:** mark those four requirements as superseded in Epic 1's Requirements section, using `bmad-agent-po`. The human applies it.
- **Status reconciliation.** The epic frontmatter reads `done` while both tickets read `built`. The commit that set `done` came before the tickets were marked. **Propose:** either mark both tickets `done` after the device check, or set the epic status to match the tickets. The human decides.
- **Done-when not evidenced in the repository.** The epic's Done-when needs a child to read the time from the colour on Android and iPad. The user confirmed the check happened. The repository has no record of it, so it rests on the user's word. **Propose:** record the check in the epic or the ticket.

### By lens (review of `2d026ca..775e01e`)

I read the code diff directly. It is small enough that a separate reviewer was not needed. I ran the three code lenses by reading the diff against the requirements.

| Finding | Source | Disposition |
|---|---|---|
| A typed target that is not a valid time is ignored, but the input keeps the invalid value. The countdown keeps the old target, so the box and the countdown disagree. | `change` handler: `if (!target) return;`, [index.html](../../school-timer/index.html) at commit `775e01e` | **Defer.** Small, and the child-facing page uses the native `type=time` picker, which rarely produces an invalid value. Revert the box to the stored target on an invalid change. |
| Late count-up and flash (E01-REQ-11, 12) are implemented and tested. | `formatRemaining`, `body.late` | No finding. |

### By behavior

Not run by me in a browser. The Epic 1 Done-when device check is not recorded (see above), so the runtime behaviour on device is unverified in this retro.

### Process

- **Done status ran ahead of the tickets.** Commit `775e01e` marked the epic `done` while both tickets were `built`. **Lesson:** only mark the epic `done` after its tickets are `done`, so the frontmatter and the ticket tree agree. This is a process change.
- **The epic was revised by a later epic.** Epic 2 superseded part of Epic 1 by decision rather than by a spec edit in Epic 1. That kept Epic 1 frozen as the baseline, which is intended, but the reader of Epic 1 cannot see the supersession without reading Epic 2.

## Behavior verification

Not exercised in this retro. Unit tests for the Epic 1 requirements exist in [test.mjs](../../school-timer/test.mjs) and pass at `e66f184`, but those run in a stub DOM, not on a device.

## Previous-retro follow-through

No previous retrospective exists. Epic 1 is the first epic, so there is nothing to follow through on.

## Action items

| Action | Owner | Type |
|---|---|---|
| Mark E01-REQ-01 to 03 and E01-REQ-12 as superseded in the Epic 1 Requirements section. | User, via `bmad-agent-po` | Spec reconciliation (proposed) |
| Reconcile Epic 1 status: set both tickets `done` after the device check, or set the epic to match the tickets. | User | Spec reconciliation (proposed) |
| Record the Android and iPad device check, or note it as not run. | User | Open item |
| Revert the target box to the stored target when an invalid time is entered. | Dev loop | Remediation (deferred) |
| Mark an epic `done` only after its tickets are `done`. | User and team | Process lesson |

## Decision records

- The Epic 2 decision to supersede page-wide colour (see the [Epic 2 retrospective](../epic-dual-timers-presets/epic-dual-timers-presets-retrospective.md)) is recorded in Epic 2, not as an ADR in this epic. No new decision record is proposed from Epic 1's plans. Epic 1's Notes record two decisions: the 10-minute green line and the late count-up. Both are product choices, easy to reverse, and do not meet the ADR test.

No record has been written.

## Acceptance verdict

**Accepted-with-open-items.** Criteria are declared (requirements E01-REQ-01 to 12 and the Done-when in the [epic](./epic-initial-prototype.md)).

- Every requirement is covered by a plan, and the code and tests implement them.
- The user confirmed the Done-when device check on Android and iPad. The repository holds no record of it.
- Both tickets are `built`, and none is unfinished. The epic status and the ticket status still disagree (see Action items).
- Requirements E01-REQ-01 to 03 and 12 are superseded by Epic 2, which is a decision rather than a failure.

## Open questions

- Should Epic 1's tickets be marked `done`, or should the epic status be changed to match them? Either choice clears the open item.

## Assumptions

Not applicable. This is an interactive run.
