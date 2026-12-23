# AI Log

## Tools I used

- **Claude Code** (Claude Opus models): explaining the real estate math, planning, writing the code, tests and drafts of these documents, fixing deploy problems, and testing in a browser.

**The video:** Claude Code helped write my video script, recorded the live app with a script, and edited the video and captions. The voice is mine. I said one number wrong, and the check against the screen caught it, so I re-recorded it.

## Three prompts that mattered

1. **"explain to me the return math"**, then **"explain using easy english"**. I wanted to understand the formulas before any code existed. The worked example became the test cases, and the plain wording became the wording in the app.
2. **"first i do want the design to stand out more than this generic look. come back to me with some options"**. I got three working mockups with real listings and picked paint chips, where deeper green means a stronger deal.
3. **"they said its initally a lot of text and just looked at what was bolded... and picked off the top three options still"**. I gave the AI my user test results. It cut the text, made Flip or Rent a clear first choice, and changed what gets to be at the top of the list.

## Where the AI was wrong

- **It ranked risky houses first.** Its first design put the best numbers on top with a warning. My tester took the top three and skipped the warnings. Now those houses sit in their own group.
- **Its own code had a bug that tests missed.** Opening a house in Rent mode and pressing Back could return to Flip. The AI found it while reviewing its code, fixed it, and added a browser check.
- **It counted a flip problem against rentals.** "Check the sale price" was lowering rentals, which don't use the sale price. A new test failed and exposed it.
- **It pushed an empty README.** A script wiped the file. The AI noticed the missing output and restored it from git.
- **It overstated its checking.** It called the worked example "hand-checked" when the AI had done the working. The wording was corrected.

## How I verified the work

- **44 automated tests.** Expected values were worked out before the code was written, and the loan payment is compared with standard mortgage tables.
- **Tests on all 30 listings** check that the math on screen adds up, and that the offer price is exactly where the verdict changes.
- **A phone-size browser test**, run by the AI on the live site after each major change.
- **Five people:** some helped me choose the design, and others tried the app.
- **By hand:** I worked out the profit on 1525 Hickory Ln with a calculator and got the same $40,200 as the app.

## What I did without AI

- Chose the track, Supabase and the paint chip design, and decided cap rate should include repairs.
- Asked for the filters, tappable cards and fixed Flip/Rent bar.
- Set up the Supabase and Vercel projects and their keys.
- Got five people to give feedback on the design and the app.

**What I would not trust AI to do on a team:** decide on its own that a design works. AI does well with the math because it's objective, and I could check it. Design is different. It's an iterative process with people, and I only learned what was confusing by watching them use it.

## Full history

Sent with my submission. It has every message in full, with a one-line summary of each action the AI took. My email and keys are removed.
