---
epic: epic-dual-timers-presets
date: 2026-12-14
verdict: accepted-with-open-items
criteria: declared
headless: false
---

# Retrospective: Dual timers and named presets

## Epic summary

- **Epic:** [epic-dual-timers-presets](./epic-dual-timers-presets.md). Adds a second stacked timer and named presets to the page.
- **Tickets:** all three are `done` (per `tickets.py status`).
  - Story 1, two stacked timers with their own colours (`ref 1`, `done`).
  - Story 2, load a preset by name (`ref 2`, `done`).
  - Story 3, save and delete presets by name (`ref 3`, `done`).
- **Still at `built`:** none.
- **Unfinished (`pending_tickets`):** none.
- **Plan ranges:** code range `1803bfa^..HEAD` (19 commits, 0 merges). Story plans are in [tickets/](./tickets/).
- **Trace (`tickets.py trace`):** clean. All 17 requirements (E02-REQ-01 to 17) are covered by a plan. Invariants INV-1 to INV-3 are declared. No OKRs are declared, so none are unmapped.
- **Churn (`git_evidence.py`):** largest is [index.html](../../school-timer/index.html) (+766 / −387, 10 commits), then [test.mjs](../../school-timer/test.mjs) (+415 / −140). The app is one 527-line file after the epic.

### Evidence inventory

| Evidence | Status |
|---|---|
| Epic file, requirements, invariants, Notes | Available |
| Ticket entries, story files, plans | Available (3 plans) |
| Code and test diff | Available (19 commits, via git) |
| Decision log | Available: [.memlog.md](./.memlog.md) |
| Browser or device run | User-run. The user tested on device and reported all tests passing. I did not run a browser myself. |
| Session logs | Not provided. Process lessons below rely on commit history and the ticket files. |
| Previous retro | None. Epic 2 is the second epic; [Epic 1](../epic-initial-prototype/epic-initial-prototype.md) has no retrospective file yet. |

## Findings

### By aggregate view

- **Spec-to-implementation reconciliation:** the trace is clean, and each requirement has a plan. Two requirements were superseded by a decision recorded in the epic Notes (line 88 in [the epic](./epic-dual-timers-presets.md)): E01-REQ-01 to 03 and E01-REQ-12 page-wide colour. The shipped code matches the superseding rule: each timer colours its own half.
- **Size growth:** [index.html](../../school-timer/index.html) is now 527 lines in one file with inline CSS and script. That is still small for a single page, so I do not call it a god-class. Watch it if Epic 3 adds more.
- **Duplication:** the preset save and load paths share the storage helpers. I found no duplicated logic in the narrowed scope I read.
- **Pattern divergence:** none found in the narrowed scope.

### By lens (review of `1803bfa^..HEAD`)

I ran the code lenses (adversarial, edge-case, verification-gap) on the epic diff. The user then reviewed the findings. The result:

| Finding | Source | Disposition |
|---|---|---|
| The bottom timer can show with no target | `loadSecondShown`, [index.html](../../school-timer/index.html) | **Fix now.** Fixed in `e66f184`. Test: E02-REQ-06, "a stored second-timer-shown flag without a second target". |
| Stale "Type a name" message | `#preset-message` span and its JS | **Fix now.** Replaced with the input's `placeholder` in `e66f184`. |
| Preset names are case-sensitive | `savePreset` | **Accept as-is** (user decision). Names are trimmed before save, in `e66f184`. |
| yellow < red is not rejected | `bandFor` | **Accept as-is** (user decision). Test added in `e66f184`. Yellow is never shown, and the colour goes green to red. |
| `secondShown && secondTarget` redundant guard | `render`, `savePreset` | **Fix now.** Invariant is "shown implies target", and the guards are removed in `e66f184`. |
| Delete leaves the old name in the name box | Delete handler | **Accept as-is** (user decision). |
| Storage failures on Save and Delete are silent | Save and Delete handlers | **Accept as-is** (user decision). |
| Delete with no selection gives no feedback | Delete handler | **Accept as-is** (user decision). |
| Selecting a preset overwrites unsaved typed text | `selectPreset` | **Accept as-is** (user decision). |
| Timer #2 on copies only the top target | Timer #2 toggle | **Accept as-is** (user decision). |
| No cap on preset count | `savePreset` | **Accept as-is** (user decision). |

Verification gaps, not yet tested:

- The Save and Delete click handlers have no test. The save and delete logic is tested through `savePreset` and `deletePreset`, but the click wiring is not. **Defer.** Add one wiring test in a later batch.
- The `loadSecondShown` fallback for a missing or invalid stored value is covered only by the new hidden-bottom test. **Defer.**

### By behavior

Not run by me in a browser. The user tested on device and approved Stories 2 and 3 (`d9ea23f`). The suite (37 tests in [test.mjs](../../school-timer/test.mjs)) passes at `e66f184` and exercises the page script in a stub DOM.

### Process

- **The interaction model changed five times after Story 1 was built.** Commits `d7b9022` (save by name), `f3fdce1` (per-timer thresholds, no rename), `3da352c` (Story 2 reverted), `69a95f9` (Story 1 rebuilt), and `a804a6e` (clear selection on edit) each reversed earlier work. The first epic draft was written from requirements the user later said were not what they meant. **Lesson:** before writing an epic for a UI, agree the interaction in a short description or sketch, then write the epic. This is a process change, not a one-off fix.
- **Stories 2 and 3 show `refined: false` in `tickets.py status`** while `refine` is `true` (both tickets in [tickets.toml](./tickets/tickets.toml)). Story 1 shows `refined: true`. **Open question:** whether the refinement flag was ever set for Stories 2 and 3, or whether the flag is only set by a tool path that was not used.

## Behavior verification

Runtime behaviour was checked by the user on device, not by this retro. Passing unit tests in the stub DOM do not replace that check. No behaviour regression was reported after `e66f184`.

## Previous-retro follow-through

No previous retrospective exists. Epic 1 has no `epic-initial-prototype-retrospective.md`, so there were no action items to follow through. (Epic 1's retro is written alongside this one.)

## Action items

| Action | Owner | Type |
|---|---|---|
| Add the verification gap: a wiring test for the Save and Delete click handlers. | Dev loop | Remediation (deferred) |
| Confirm the refinement flag for Stories 2 and 3 in `tickets.toml`. | User, via `bmad-agent-po` | Spec reconciliation (proposed) |
| Record the five accepted-as-is review findings as accepted deviations, so later reviews stop re-flagging them. | This retro (done in Findings above) | Process |
| Before writing an epic for a UI, agree the interaction in a short description or sketch. | User and team | Process lesson |

## Decision records

Candidates from the plans and the epic Notes (per the acceptance-verdict test: hard to reverse, surprising without context, and a real trade-off). No `adr-*.md` file exists in the repository, so each is new.

1. **Presets are saved by name. Saving under an existing name overwrites it, and there is no rename.** Hard to reverse because it sets the stored data shape. Source: epic Notes, and commits `d7b9022`, `f3fdce1`. **Approved.** Written to [adr-presets-saved-by-name.md](../../school-timer/adr-presets-saved-by-name.md), beside the code it governs.
2. **Each timer colours its own half, superseding the page-wide colour rule.** Source: epic Notes line 88, and [story-parent-sees-two-timers.md](./tickets/story-parent-sees-two-timers.md) line 51. **Not approved by the user.** No record written.
3. **The preset selector clears whenever a timer or the name changes.** Surprising without context. Source: commit `a804a6e`, and the Story 3 plan. **Not approved by the user.** No record written.

## Acceptance verdict

**Accepted-with-open-items.** Criteria are declared (requirements E02-REQ-01 to 17 and invariants INV-1 to 3 in the [epic](./epic-dual-timers-presets.md)).

- All requirements are covered by a plan, and the trace is clean.
- All three tickets are `done`, and none is unfinished.
- The user reviewed the code findings and approved all fixes and accepted deviations.
- Open items are the two deferred verification gaps and the refinement-flag question above.

## Open questions

- Whether Stories 2 and 3 were ever refined. The `refined` flag is `false` for both. This changes whether the process lesson is about the flag or about the work.

## Assumptions

Not applicable. This is an interactive run.
