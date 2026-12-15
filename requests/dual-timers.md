I've got a few new features to add. Let's plan this out.

* I'd like there to be an second timer, as sometimes there are two kids with differing target times. They should be stacked top and bottom, each using half the screen, no scrolling.
* At the top of the page, I want named presets. This selector is outside of the timer area. It could be a single-timer preset, or a dual-timer preset. Each preset loads in the hour/minute target time(s) to the timers. And of course, the user should be able to save the current state to a new preset, delete the presents, rename the presets, etc. All of this is stored in browser storage, so it persists across a page refresh.
* These presets should also cover the yellow/red thresholds. But that part should be optional and default to the 10min/5min that is currently in use.
* These presets should be entered as text, so that it's really easy on a phone to set them up.

Here are some examples:
- "8:30" means an unnamed preset that creates one 8:30 AM timer, with the default 10min yellow and 5min red thresholds.
- "Bedtime / 21:00,30,1" means a "Bedtime" preset that creates one 9:00 PM timer, with a 30min yellow and 1min red threshold.
- "Bedtime / 21:00,30,1 / 21:30,15,1" means a "Bedtime" preset that creates two timers, one at 9:00 PM and one at 9:30PM, with differing yellow/red thresholds.
