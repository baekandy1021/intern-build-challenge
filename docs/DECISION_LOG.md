# Decision Log

## The user and the problem, in my own words

Maya buys houses to flip or rent out. She has 10 minutes to cut about 40 listings to 3, often on her phone. Success is knowing where to look first within 30 seconds, and trusting the reason enough to act on it.

## Five decisions I made

1. **Decision (product):** Rank separately for flipping and renting, and show the reasons.
   **Options:** one combined score; a sort menu; one ranking per plan.
   **Why:** A flip depends on the gap between cost and sale price. A rental depends on rent against cost. A score like "82" gives Maya nothing to check.
2. **Decision (product):** Keep the top of the list for solid, available houses. Houses with odd data get their own group below.
   **Options:** hide them; warn but leave them first; group them.
   **Why:** I first chose to warn and leave them first. A user test changed my mind (see below). Hiding them could cost Maya a real deal.
3. **Decision (product):** Show the highest price worth offering.
   **Options:** judge only the asking price; use the 70% rule; solve our own formulas for price.
   **Why:** Asking prices are negotiable, so a verdict alone hides good deals. The 70% rule ignores the costs Maya can edit, so it's only a cross-check.
4. **Decision (technical):** Build the math first, as plain tested functions that run in the browser.
   **Options:** design first; math on the server; math in the browser.
   **Why:** The screens depend on real numbers. The same tested code updates the ranking, sliders and assumptions instantly.
5. **Decision (hosting):** Vercel and Supabase, deployed before building features.
   **Options:** Vercel with Neon; Vercel with Supabase; one server with SQLite.
   **Why:** Both are free at this size, and Vercel deploys on every push. Deploying first brought out setup problems while the app was one page.

## What user testing changed

Five people helped. Some compared design options, and others tried the app. The most useful feedback came from someone with no real estate experience, who I asked to pick 3 houses:

| What happened | What I changed |
|---|---|
| "Initially a lot of text." They only read what was bold. | One reason, three numbers and a short warning per card |
| They didn't notice Flip or Rent. | A large first choice, in plain words |
| They picked the top three without using the reasons. | A safer top group, and "Before you decide" on the shortlist |

People trust the top of a list, so the top has to deserve it. The test has limits: that tester isn't an investor, so it says more about layout than about whether Maya would trust the numbers.

## Assumptions

- **Costs the listings leave out** are rules of thumb: 6 months to flip, 8% selling fees, 25% down at 7.5%, 1.8% property tax. Maya can edit them. If they're wrong for her market, the order changes.
- **Cap rate uses price plus repairs**, not the textbook price alone, because she pays for repairs before earning rent. The app labels it.
- **"Worth a look"** means a 15% cushion or a 10% cash-on-cash return. If Maya is more careful, these should become settings.
- **Maya works alone.** A team would need accounts.

## What I cut

- **Accounts:** one user doesn't need them, and the brief wants no login wall.
- **AI-written summaries:** the reasons come straight from the math, so they can't invent a number.
- **Adding listings and alerts:** useful each week, but they don't help her choose from the list in front of her.

## What broke

- **Loading data failed.** The Supabase URL had `/rest/v1/` on the end, which the client adds itself.
- **The first deploy gave a 404 on every page.** An image still loaded, which showed Vercel was serving files without running Next.js. Setting the framework in `vercel.json` fixed it.
- **Back forgot Rent mode**, because the choice was stored in two places. Now it's only in the URL.

## Hosting and cost

Vercel Hobby and Supabase Free: $0 a month. With 1,000 users tomorrow, the shared shortlist breaks first, because everyone would edit the same one. Real use would also need paid plans: Supabase pauses unused free projects, and Vercel's free plan is for non-commercial use.

## If I had one more week

1. **Accounts with private shortlists**, because nothing else matters if users overwrite each other.
2. **Importing listings**, so Maya can use her real weekly batch.
3. **Property tax and insurance by location**, the weakest numbers in the rental math.
