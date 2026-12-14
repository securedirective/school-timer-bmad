Build a visual countdown timer that helps young children who don't usually have a sense of time see how much time is left before they need to get ready for school. This should be a standalone HTML file (no dependencies; no external CSS or Javascript files) that can be stored on an Android phone or an iPad and loaded directly into the browser.

My requirements:
- Everything on the timer is relative to a "target time". This time can be selected before starting the timer, but can also be adjusted while the timer is running.
- The user should select only the target *time*, not the *date*. The app should determine the date automatically, as follows. The target is assumed to be the current date unless that would be a date more than 1 hour ago. In that case, an extra day should be added to the target timestamp so that it is 23 hours from current time.
- When loading the page, the target time should default to whatever time was used last (again, time only, no date). On first load of the app the default time should be 8:30am.
- The timer does not have a start/paused/stopped state like a normal timer. Anytime the app is loaded, the timer should be already running.
- Use browser storage for all state that must be preserved, since an HTML file has no access to the local disk.
- In the middle of the screen is a large circular dial. The countdown of time is represented as an arc that shrinks over time. A full circle represents 1 hour of time.
- When there is at least 30 minutes remaining on the clock, the arc should be green. When it drops below 10 minutes, it should turn yellow. When it drops below 5 minutes, it should be red.
