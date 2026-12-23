# Deal Triage

Helps Maya, a real estate investor, get from a week of listings to the 3 worth a closer look, in under 10 minutes, on her phone.

**Live URL:** https://andy-baek-intern-build-challenge.vercel.app (no login)
**Track:** 1, Investor Marketplace
**Video walkthrough:** https://youtu.be/42u41qqEt8M (3 min)

## The problem

Maya gets about 40 listings a week and has 10 minutes to choose 3. Her spreadsheet hides the numbers that matter, so she misses good deals. A good house to flip and a good house to rent out are also different things, and most of the numbers she's given are estimates that may be wrong.

## What I built

1. **Pick Flip or Rent.** Houses are ranked for that strategy: "Worth a look", "Maybe" or "Skip". Skips are hidden at first.
2. **Start at the top.** The first houses are strong, available and have no warnings. The rest are grouped by what they need, such as a check or a lower price. Filter by city, price, contract or warnings.
3. **Know what to offer.** Every house shows the highest price at which it's still worth a look.
4. **Open a house.** See every line of the math, and drag sliders to see what happens if the estimates are wrong.
5. **Save the good ones.** The Shortlist tab compares them side by side until 3 are left.
6. **Change the assumptions** (loan rate, fees, vacancy and so on) and everything is ranked again.

**Try this:** open [1525 Hickory Ln](https://andy-baek-intern-build-challenge.vercel.app/listing/P001) and drag "Sale price" down 10%. The paint chip turns from green to grey as it goes from "Worth a look" to "Skip".

## Key decisions

- **Two rankings, not one score.** Flips rank by cushion, rentals by cash-on-cash return.
- **Reasons instead of rank numbers.** Cards say what a house is best at, and the shortlist shows why each one is there and what to check.
- **An offer price, not only a verdict.** "Skip" at the asking price can be a good deal for less.
- **Color carries meaning.** Houses look like paint chips: deeper green is a stronger deal, yellow is a maybe, grey is a skip. The verdict is always written too, so color is never the only clue.
- **The top of the list has to be safe.** In a user test, someone picked the top three and skipped the warnings. Houses with odd data now sit under "Check the numbers first", below the solid ones.
- **Missing estimates are never guessed.** The house shows "Can't judge" and goes last.

More in the [decision log](docs/DECISION_LOG.md). Formulas and a worked example are in [docs/MATH.md](docs/MATH.md).

## Architecture

- **Next.js 15 (TypeScript, Tailwind) on Vercel.** Pages load data on the server. The math runs in the browser, so changes show instantly.
- **Supabase Postgres.** `listings` and `shortlist` tables. Row-level security is on with no policies, and only server code holds the key.
- **Where state lives:** shortlist in the database, edited assumptions in a cookie, strategy and filters in the URL.
- **Cost:** $0 a month on the free tiers.

```
src/lib/deal/     the math: pure functions, no database or UI
src/lib/          database access (server only)
src/app/          pages and the shortlist server action
src/components/   the interface
supabase/         database schema
```

## Running locally

Needs Node 22.12 or newer and a free Supabase project.

```bash
git clone https://github.com/baekandy1021/intern-build-challenge.git
cd intern-build-challenge
npm install
cp .env.example .env.local   # then fill in the two values
```

- `SUPABASE_URL`: ends in `.supabase.co`, with nothing after it
- `SUPABASE_SECRET_KEY`: starts with `sb_secret_`

Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor, then:

```bash
node --env-file=.env.local scripts/seed.mjs   # loads the 30 listings
npm run dev                                   # http://localhost:3000
```

## Tests

```bash
npm test
```

They cover flip and rental returns against a worked example, the loan payment against standard mortgage tables, the offer price for every listing, missing and bad data, warnings, ranking, comparison, saved assumptions, and that every section of math on screen adds up to its total for all 30 listings.

## AI usage

See the [AI log](docs/AI_LOG.md). The full interaction history was sent with my submission.

## Known limitations

- **One shared shortlist.** There are no accounts, so everyone with the link sees and edits the same saved houses.
- **No way to add listings in the app.** They come from the seed script.
- **One property tax rate for every state.** Real rates vary a lot. It can be edited, but not per house.
- **The warnings are simple rules.** They catch odd listings, not every wrong one.
- **Edited assumptions stay on one device**, because they're in a cookie.
- **The browser flow isn't in the automated tests.** It was checked with a one-off script.
