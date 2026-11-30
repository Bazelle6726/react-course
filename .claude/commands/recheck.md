---
description: Run every check on the e-commerce app and save the results with the date and a check number
argument-hint: "[optional note about why this run]"
---

Re-run all of the e-commerce app's checks and save the results.

1. In `ecommerce-project`, run `npm run recheck -- "$ARGUMENTS"` (leave out the
   `-- "…"` part if no note was given). It takes about 10 minutes, because each
   of the 10 property tests runs for 45 seconds, so run it in the background and
   wait for it to finish.
2. The script saves `ecommerce-project/recheck/<date>-check-<number>.md`. The
   number is one higher than the last saved check. Read that file.
3. Reply with the check number and date, a one-line result for each check, and
   for anything that failed, what failed and the likely cause from the saved
   output. Compare with the previous check file, if there is one, and say what
   changed (for example a property that now fails, or fewer inputs tried).
4. Don't fix anything or commit unless asked. The saved file stays in
   `recheck/` so the history builds up.
