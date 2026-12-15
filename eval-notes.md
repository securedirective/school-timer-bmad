# Evaluation of BMad Method
BMAD stands for Breakthrough Method of Agile [AI-Driven] Development. According to [one page](https://awsgalaxy.com/learning/bmad-method/what-is-bmad), the core principal is treating documentation is the source of truth, so AI conversations don't start from zero each time.

The primary workflow is this:
1. The PO (John) can accept an idea and create the concise PRD (Product Requirements Document).
2. The PM (Sofia) can use a PRD to create epics and stories. If the idea is already well-defined, you could skip John and go straight to Sofia.
3. The Architect (Winston) can identify implied decisions that could constrain the project in ways that are hard to undo later.
4. The Developer (Amelia) writes the code, using a given refined story.
5. Call /bmad-retrospective to perform an adversarial review and can create ADRs. Everything is is committed to the code in the end.

But there are many other agents that can be helpful
* The Analyst (Mary)
* The UX Designer (Sally)
* ...

If you don't call for a specific agent, BMad will automatically determine whether to send the request through the full workflow or shortcut it with a "quick flow" workflow.

# Context

This evaluation was performed on 12/14/2026 using the following tooling:
- BMad Method v7.2.1 (but v7.1.0 intentionally installed first to show how upgrading works)
- Visual Studio Code
- Copilot Chat extension built-in to Code
- Claude Haiku 5.5, effort level Medium, Context size 100K

At time of evaluation, this model was priced by Github as follows:
- 10 credits per 1M input tokens
- 50 credits per 1M output tokens

# Apparent prerequisites
Refer to the official documentation for a complete answer, but these are a few tools that stood out as non-standard on a typical company system:
- uv - a LOT of the BMad tooling expects to run this, so if it's not installed it'll have to fallback to other options
- npx
- The "skills" skill

# Clone the company's fork of the tool
Run this in a location of your choice:
```
cd ~/Repos/
git clone -b v7.1.0 https://github.com/bmad-code-org/BMAD-METHOD.git
```

# Install the tooling within the project
Then back in your project directory:
```
npx skills add ~/Repos/BMAD-METHOD/skills/core-tools --project --skill '*'
  # Select project scope, select only the necessary additional agents, no need for the "find skills" skill.
npx skills add ~/Repos/BMAD-METHOD/skills/method --project --skill '*'
  # Select project scope, select only the necessary additional agents, no need for the "find skills" skill.
git add .agents skills-lock.json && git commit -m "Installed BMad Method v7.1.0"
```

In the chat sidebar:
```
/bmad setup
/bmad-project-context
/bmad status
```

To upgrade the tooling later:
1. Update the BMad repo: cd ~/Repos/BMAD-METHOD; git checkout v7.2.1
2. Back in your project directory, run the same install commands from above
3. Commit the result: `git add .agents skills-lock.json && git commit -m "Upgrade BMad Method to v7.2.1"`

# Start the project
The standard practice in BMad is to use a `./requests` folder for customer requests.

Contents of requests/school-timer-project.md:
```
Build a visual countdown timer that helps young children who don't usually have a sense of time see how much time is left before they need to get ready for school. This should be a standalone HTML file (no dependencies; no external CSS or Javascript files) that can be stored on an Android phone or an iPad and loaded directly into the browser.

My requirements:
- Everything on the timer is relative to a "target time". This time can be selected before starting the timer, but can also be adjusted while the timer is running.
- The user should select only the target *time*, not the *date*. The app should determine the date automatically, as follows. The target is assumed to be the current date unless that would be a date more than 1 hour ago. In that case, an extra day should be added to the target timestamp so that it is 23 hours from current time.
- When loading the page, the target time should default to whatever time was used last (again, time only, no date). On first load of the app the default time should be 8:30am.
- The timer does not have a start/paused/stopped state like a normal timer. Anytime the app is loaded, the timer should be already running.
- Use browser storage for all state that must be preserved, since an HTML file has no access to the local disk.
- In the middle of the screen is a large circular dial. The countdown of time is represented as an arc that shrinks over time. A full circle represents 1 hour of time.
- When there is at least 30 minutes remaining on the clock, the arc should be green. When it drops below 10 minutes, it should turn yellow. When it drops below 5 minutes, it should be red.
```

Get started:
```
John, can you plan requests/school-timer-project.md
```

REMINDER: Any file open in the editor is provided to the model as context. Sometimes that can confuse it, if it's not related to the current task.

John pointed out a concern, that kids might not interpret the shrinking arc correctly. I changed direction and opted for just background colors that represent the time remaining.

John planned a prototype epic (_bmad-output/epic-initial-prototype/prototype-plan-school-timer/prototype-plan-school-timer.md) and then offered to run `bmad-build-auto` to start implementation.

I opted instead to call in the Product Manager to slice the project into tickets:
```
Let's plan the tickets with Sofia.
```

Sofia turned this into 1 epic (`_bmad-output/epic-initial-prototype/epic-initial-prototype.md`) and then vaguely described the 2 stories in `_bmad-output/epic-initial-prototype/tickets/tickets.toml`:
1. Color and digits
2. Target time and persistence

Sofia found the flaw in the color bands: 10-30 min had no color. I changed that to >10min.

She never asked what should happen after the target time is reached. I felt that was ambiguous on the plan, so I steered that one manually:
```
I see one possible gap in the plan. It doesn't say anywhere what happens AFTER the target time has elapsed. I want it to show a negative number that is counting UP, representing how late the children are now getting to school.
```

Sofia asked for a post-target color. I chose "Flashing red".

It's up to me to decide when the Epic is ready.
```
Let's consider this Epic ready for implementation now.
```

Sofia refused to mark the Epic ready, since the tickets were still only in tickets.toml. She needed to make them real stories (individual markdown files), which is what BMad calls "refining" the tickets.

This process created the two tickets as `_bmad-output/epic-initial-prototype/tickets/<ticket_name>-plan.md`, and suggested to install a dependency-free Nodejs test suite (this part was done under a subagent).

I then told it to start implementation. It wasn't obvious what agent was being used for this, but upon asking it said it was using the "bmad-build" workflow. So I guess Sofia was just coordinating?

To implement each story, the build workflow created a new `_bmad-output/epic-initial-prototype/tickets/<ticket_name>.md` for each, with a lot more detail than what was in the `<ticket_name>.md`.

When Sofia offered to start implementation, I let her. I asked it specifically what agent/workflow it was using, it said it was using the official "bmad-build" workflow. I could see in the thinking log that it renders the skill on the fly: `uv run --no-cache _bmad/scripts/render_skill.py --project-root . --skill .agents/skills/bmad-build --require-version 2 --set workflow.review=quick 2>&1 | head -150`.

When all tickets were complete, I added an adjustment that wasn't fully defined on my plan:
```
I'd like to adjust something on ticket 2: Instead of a "Set time" button, let's just put the time input field right there in the corner. That eliminates one more click/tap.
```

BMad implemented my request and also adjusted Ticket 2 (including the ticket plan) to match my request, as if it had been part of the original ticket.

Total from blank project to fully-built tool:
* 100 minutes (including my time answering questions)
* 35 credits

All of that was done in a single chat window.

# Add more features
Contents of requests/dual-timers.md:
```
I've got a few new features to add. Let's plan this out.

* I'd like there to be an second timer, as sometimes there are two kids with differing target times. They should be stacked top and bottom, each using half the screen, no scrolling.
* At the top of the page, I want named presets. This selector is outside of the timer area. It could be a single-timer preset, or a dual-timer preset. Each preset loads in the hour/minute target time(s) to the timers. And of course, the user should be able to save the current state to a new preset, delete the presents, rename the presets, etc. All of this is stored in browser storage, so it persists across a page refresh.
* These presets should also cover the yellow/red thresholds. But that part should be optional and default to the 10min/5min that is currently in use.
* These presets should be entered as text, so that it's really easy on a phone to set them up.

Here are some examples:
- "8:30" means an unnamed preset that creates one 8:30 AM timer, with the default 10min yellow and 5min red thresholds.
- "Bedtime / 21:00,30,1" means a "Bedtime" preset that creates one 9:00 PM timer, with a 30min yellow and 1min red threshold.
- "Bedtime / 21:00,30,1 / 21:30,15,1" means a "Bedtime" preset that creates two timers, one at 9:00 PM and one at 9:30PM, with differing yellow/red thresholds.
```

This time I did not call on any particular agent. I let BMad decide:
```
/bmad requests/dual-timers.md
```

BMad said this was one cohesive capability in a single app, so it should be a single epic. The recommendation is John (the PO) in `prd-epic` mode, followed by Sofia (the PM). But it's really up to me to decide who should start (and as with all questions, a custom answer is possible, so I could have asked for Mary the Analyst). I opted for Sofia.

On my first iteration with this, BMad insisted I start a fresh chat to call in Sofia, and it gave me an exact prompt to copy/paste into the new chat. But when I tried that, it once again told me to start a fresh chat with Sofia. I decided to just go back to the previous chat and call `/bmad-agent-po`; that successfully got Sofia involved. On my second iteration with this, it brought in Sofia on its own.

Sofia asked a few questions:
1. Two epics? I selected "one epic covering both features".
2. Amend Epic #1 through a replan, so its requirements match the new feature set, or just leave it as the baseline. I chose to leave it.
3. It pointed out several assumptions it had made and asked me to confirm them or clarify.

I then told it to start to implementing. During that process, there were a few more minor questions about where input boxes should be placed on screen.

BMad is really good about adjusting the plan to match new information. For example, it asked if the yellow threshold must be greater than the red, and I told it "greater or equal". It went back to REQ-12 and added that language.

During implementation, I realized my epic was heading in a direction very different from what I was imagining, so I steered it mid-implementation:
```
Oops, my original requirements for this epic is not what I was imagining, now that I see it. Please discard all my requirements about how the preset text is formatted, since none of that matters really.

The process of creating a preset should be just (1) choose a name, (2) hit save. The current timers, and the detail of whether it is currently one timer or two timers, is saved as the new new preset. If a preset by that name already exists, it should be overwritten. There's no need to provide for renaming presets, since the user can just save under a new name, and then go delete the old one.

So the text box at the top serves two purposes: it shows the name of the currently select preset, and it is also where I'd type the name if I want to save a new preset. Please adjust the epic and tickets accordingly.

This also means much of the explanation about omitted thresholds needs to change too. Those need to be selectable within each of the timer's areas, rather than the user typing them in with comma-separated numbers.
```

It didn't offer to go undo the code changes, so I nudged it:
```
Let's go back to Story 1 and make sure it matches the new plan. Remove anything added that is now unnecessary.
```

I found it interesting that the way it accomplished that task was by using native `git` commands to revert the code files back to before it had started implementing Story 1. It didn't revert the entire commit, as the commit included other changes to the plan. It only reverted the code. However, I seem to have confused it, because Story 1 remained as `status: done`.

```
Since you reverted all the code changes for Story 1, set that back to `ready-for-dev` and start implementation.
```

After it was done with that, further steering:
```
Move the yellow/red input boxes to the top-right corner within each timer's pane. They should show in this order: time selector, yellow, red.

Do not mark Story 2 as done yet. I cannot fully test it, as there are no presets to choose. Move on to Story 3, and we'll come back to this one.
```

And more steering later:
```
Found a bug: If I type a new name, or if I adjust anything about the timers, the preset box should immediately switch to "No preset" since I'm no longer on a set of data that matches that preset. The text box can retain the name, though, so it's ready to save as a new preset.

While you're at it, instead of "No preset", just use a blank string.
```

And yet more (smaller and smaller adjustments now):
```
And one last thing... Let's move the "Add second timer" and "Remove second timer" buttons. Just use one button with a text of "Timer #2" (never changes). And place the button to the right of the Save/Delete buttons.
```

As often happens with BMad, I'm left wondering if I'm supposed to something next, or is it done.
```
Anything remaining for this epic?
```

It pointed out a few minor things, and then recommended a retrospective, since Epics don't have a status.

All of this used:
- 104 minutes (including my time answering questions)
- 44 credits

# Retro
```
/bmad-retrospective Let's retro both epics
```

This gave an excellent "adversarial review" of the code, and pointed out several gaps in testing, inconsistencies, etc. that I had not found in my own testing.

This retro process:
- 37 minutes
- 9 credits


# Cumulative data
- 241 minutes
- 88 credits

# My notes
- By default, it wants to work in a clean git repo. This means it will offer (or sometimes automatically) commit its work. Not sure if this is a good thing, but it was convenient during the evaluation.
- The various tickets that belong to an epic are stored by name, not by number. But it will refer to them as Story 1.1 (Epic #1 > Story #1). In some files, it will just say "1", which implies Story #1 in the current epic. It also refers to Epics my number (E01), although Epics don't have numbers. This behavior is definitely less than perfect.
- Sometimes agents that are not implementers (John, Sofia) would offer to implement. It's not obvious that this is safe; it looks like the agent is offering to do something beyond its skill, but it actually is fine. The chat window will just load the new skill, and it all works.
- It was really cool that it suggested and implemented a test suite even though I never thought about having one (and wouldn't even know how to build one for a single HTML like this)
- It's not obvious how to "upgrade" the tooling later. I ran `/bmad setup` again after upgrading the separate tooling repo, and that seemed to work. Not sure if that's the right way.
- Sometimes, BMad will say Epics don't have a status field. But then later it asked if I should set the Epic to 'done' or 'built'. What's the difference? And why is it asking me?
- Completely changing direction in the middle of implementation confused it a little, but it seemed to recover nicely.
