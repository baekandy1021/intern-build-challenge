# Decision Log

## The user and the problem, in my own words

Maya buys houses to flip or rent out. She has 10 minutes to cut about 40 listings to 3, often on her phone. Success is knowing where to look first within 30 seconds, and trusting the reason enough to act on it.

## Six decisions I made

1. **Decision (product):** Rank separately for flipping and renting, and always show the reasons.
   **Options:** one combined score; one list with a sort menu; a ranking per strategy.
   **Why:** The two make money differently. A flip depends on the gap between cost and sale price, a rental on rent against cost. A score like "82" gives Maya nothing to check.
2. **Decision (product):** Put houses with odd data in their own group, below the solid ones.
   **Options:** hide them; warn but leave them ranked first; group them under a clear heading.
   **Why:** I first chose to warn and leave them on top. A user test proved that wrong: people take the top three and skip the warnings, and three of the top four flips had one. Hiding them could cost Maya a real deal, so they're still shown, under "Check the numbers first".
3. **Decision (domain):** Work out cap rate on price plus repairs, not price alone.
   **Options:** the textbook version (price only); price plus repairs.
   **Why:** Maya pays for repairs before the house earns rent. Price alone makes a run-down house look better than it is. The app labels it so nobody mistakes it for the textbook number.
4. **Decision (technical):** Build the math first, as plain functions with tests, and run it in the browser.
   **Options:** design first; math in the database or on the server; math in the browser.
   **Why:** The screens depend on real numbers. Running it in the browser means strategy, sliders and assumptions update instantly from the same tested code.
5. **Decision (hosting):** Vercel and Supabase, deployed before building any features.
   **Options:** Vercel with Neon; Vercel with Supabase; one server with SQLite.
   **Why:** Both are free at this size and deploy on every push. Deploying first brought out the setup problems while the app was still one page.
6. **Decision (product):** Show the highest price worth offering.
   **Options:** judge only the asking price; show the 70% rule; solve our own formulas for price.
   **Why:** Asking prices are negotiable, so a verdict alone hides good deals. 4082 Ash Ln misses "Worth a look" by about $1,000. The 70% rule ignores the costs Maya can edit, so it's only a cross-check.

## Assumptions

- **Costs the listings don't include** are typical rules of thumb, not local quotes: 6 months to flip, 8% selling fees, 25% down at 7.5%, 1.8% property tax. All can be edited in the app. If they're wrong for her market, the order changes.
- **Cutoffs:** a flip is "Worth a look" at a 15% cushion, a rental at a 10% cash-on-cash return. If Maya is more careful, these should become settings too.
- **Maya works alone.** With a team, the shortlist would need accounts.

## What user testing changed

I asked someone with no real estate experience to pick 3 houses in 2 minutes.

| What happened | What I changed |
|---|---|
| "Initially a lot of text." They only read what was bold. | Cut each card to one reason, three numbers and a short warning. The rest moved to the house page. |
| They didn't notice Flip or Rent. | Made it a large choice at the top: "Fix it and sell it" or "Fix it and rent it out". |
| They picked the top three without using the reasons. | Kept the top for available houses with no warnings, replaced rank numbers with what each house is best at, and added "Before you decide" to the shortlist. |

What I learned: people trust the top of a list, so the top has to deserve it.

The test has limits. Maya knows this business and my tester didn't, so it says more about layout than about whether she'd trust the numbers.

_TODO: how many people tested it, and whether anyone tried the version after these changes._

## What I cut

- **Accounts:** the brief wants no login wall, and one user doesn't need them.
- **AI-written summaries:** the plain-English reasons come straight from the math, so they can't invent a number.
- **Adding listings, and alerts:** useful each week, but they don't help her choose 3 from the list in front of her.

## What broke

- **Loading the data failed** with "Invalid path". The Supabase URL had been copied with `/rest/v1/` on the end, which the client adds itself. Trimming it fixed it.
- **The first deploy returned 404 on every page.** One image in `public/` still loaded, which showed Vercel was serving static files and not running Next.js. Setting the framework in `vercel.json` fixed it for any future deploy too.
- **The build failed locally** because Tailwind needs a newer Node than 22.9. The required version is now in `package.json`.
- **The Back button could forget Rent mode.** Strategy was stored in two places. Now it's only in the URL.

## Hosting and cost

Vercel Hobby and Supabase Free: $0 a month. With 1,000 users tomorrow, the shared shortlist breaks first, because everyone would be editing the same one. That's a design limit, not a server one. Real use would also need paid plans: Supabase pauses free projects that go unused, and Vercel's free plan is for non-commercial use.

## If I had one more week

1. **Accounts with private shortlists**, because nothing else matters if users overwrite each other.
2. **Importing listings**, so Maya can use it on her real weekly batch.
3. **Property tax and insurance by location**, because one national rate is the weakest number in the rental math.
