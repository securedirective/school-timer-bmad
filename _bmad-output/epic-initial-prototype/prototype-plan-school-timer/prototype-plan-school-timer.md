---
title: "School Timer"
template: prototype-plan
version: 1.3.0
status: final
created: "2026-12-14"
updated: "2026-12-14"
sources:
  - requests/school-timer-project.md
---

# School Timer

## Ask and goal

Build a visual countdown timer that helps young children, who do not yet have a sense of time, see how much time is left before they need to get ready for school.

The one question this prototype must answer: **after being taught what the background colours mean, can a young child use them to tell whether there is plenty of time, a little, or almost none before getting ready?** `[ASSUMPTION: the test is a qualitative look at whether the child learns and applies the colour meanings, not a measured study]`

Drop criterion: `[ASSUMPTION: the idea is dropped if the child still cannot tell roughly how much time is left from the background colour after being taught what each colour means and watching it for a few days]`

## Timebox

`[ASSUMPTION: a weekend-sized effort; the prototype stops once it can be loaded on the target devices and the colours and countdown work]`

## Where to build

A single standalone HTML file in the existing `school-timer-bmad` repository. `[ASSUMPTION: a new folder at the repo root, for example school-timer/, on the current branch]`

## Platform and technology

- Target devices: an Android phone and an iPad, loaded directly in the browser.
- One self-contained HTML file: no dependencies, no external CSS or JavaScript files.
- Browser storage (`localStorage`) is the only persistence, since an HTML file has no access to local disk.

No starter project. `[ASSUMPTION: plain HTML, CSS and JavaScript written by hand]`

## Existing ground truth

Not applicable: the repository has no existing timer code to build on.

## Options to compare

Not applicable: the requirements fix one design, so there are no options to compare.

## Look and feel

- The whole page background is the time-remaining signal. No arc or dial: a child who does not know what a full circle represents cannot read one.
- Background colour by time remaining:
  - 30 minutes or more: green.
  - Under 10 minutes: yellow.
  - Under 5 minutes: red.
- A large digital countdown in the middle of the screen, formatted `H:MM:SS` (for example `0:00:00` at the target time), showing the time remaining.
- `[ASSUMPTION: the digital countdown and the target time control are the only visible elements]`

## Validation

`[ASSUMPTION: the user checks it by loading the file on the Android phone and the iPad and watching it with the child]`

## Decisions

- **Target time, not date.** The user selects only a time. The target is today's date unless that would be more than 1 hour in the past; then it moves forward to 23 hours from now. Reason: the timer is for the next school start, not a calendar event.
- **No arc; colour plus digits.** The shrinking arc is dropped. A child who does not know how long an hour is cannot read it. The page colour and the `H:MM:SS` countdown replace it.
- **Colours are taught.** The child is taught what green, yellow, and red mean; the prototype does not need to be self-explanatory. Reason: the user confirmed children can learn the colour meanings.
- **Target time is adjustable while running.** Reason: plans change during the morning.
- **Default target time.** The last time used. On first load, 8:30am. Reason: the child's routine is stable day to day.
- **Always running.** No start, pause, or stop state. Loading the page starts the countdown. Reason: children should not need to operate the timer.
- **Full state in browser storage.** Anything that must survive a reload, including the target time, is kept in browser storage.

## Build

This is a prototype, so it may skip polish, accessibility work, and edge-case handling outside the requirements above. Build autonomously with `bmad-build-auto` once the user agrees, stopping as little as possible. Review depth: `quick`. `[ASSUMPTION: review depth quick]`

## Outcome

<!-- include when: the prototype has run; written through an Update. -->
