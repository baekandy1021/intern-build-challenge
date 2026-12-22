# AI Log

## Tools I used

- **Claude Code** (Claude Opus models): planning, explaining the real estate math, writing the code, tests and docs, diagnosing deploy problems, and browser testing.
- _TODO: add any other AI tool used, or delete this line._

## Three prompts that mattered

1. **"explain to me the return math"**, then **"explain using easy english"**. I wanted to understand the formulas before any code existed. The worked example it produced became the test cases, and the plain wording became the wording in the app.
2. **"include repairs and use those loan defaults... biggest part is maya is able to see different options and decide... is it better to get the math going first or have a design first"**. This settled the cap rate choice, the build order, and the focus on comparing options.
3. **"build everything and come back to me when youre done"**. This produced the comparison table, filters, editable assumptions and first drafts of these documents.

## Where the AI was wrong

- **A bug in its own code.** It kept Flip/Rent both in the page's memory and in the URL. Opening a house in Rent mode and pressing Back could return to Flip. Type checks and unit tests all passed. It was found while reviewing how the pages connect, fixed by keeping the choice only in the URL, and confirmed in a real browser.
- **Unclear setup instructions.** Its directions for finding the Supabase URL led to one ending in `/rest/v1/`, and loading the data failed when I ran it.
- **Overstated checking.** It called the worked example "hand-checked" when the AI had done the working. The wording was corrected.

## How I verified the work

- **30 automated tests.** Expected values were worked out line by line before the code was written. The loan payment is compared with standard mortgage tables.
- **Every section of math on screen** is tested to add up to its total, for all 30 listings.
- **A real browser at phone size** (run by the AI): starring, refreshing, comparing, filtering, editing assumptions, the sliders, and Back.
- **The live site** was checked after each deploy.
- _TODO: what you checked yourself. Suggested: redo P001 with a calculator using docs/MATH.md, and try the live app on your phone._

## What I did without AI

- Chose the track and Supabase, and decided that cap rate should include repairs.
- Set up the Supabase and Vercel projects and their keys.
- _TODO: in your own words, what you would not trust AI to do on a team, based on this._

## Full history

_TODO: link or file path._
