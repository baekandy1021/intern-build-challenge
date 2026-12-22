import { cookies } from "next/headers";
import { DealBoard } from "@/components/DealBoard";
import { COOKIE, parse } from "@/lib/deal/settings";
import { getListings, getShortlistIds } from "@/lib/listings";

// Always read fresh from the database; never prerender at build time.
export const dynamic = "force-dynamic";

export default async function Home() {
  const [listings, shortlist, jar] = await Promise.all([getListings(), getShortlistIds(), cookies()]);
  return (
    <DealBoard
      listings={listings}
      initialShortlist={shortlist}
      initialAssumptions={parse(jar.get(COOKIE)?.value)}
    />
  );
}
