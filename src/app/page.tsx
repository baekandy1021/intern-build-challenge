import { DealBoard, type View } from "@/components/DealBoard";
import type { Strategy } from "@/lib/deal/types";
import { getListings, getShortlistIds } from "@/lib/listings";

// Always read fresh from the database; never prerender at build time.
export const dynamic = "force-dynamic";

type Search = Promise<{ strategy?: string; view?: string }>;

export default async function Home({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const strategy: Strategy = sp.strategy === "rental" ? "rental" : "flip";
  const view: View = sp.view === "shortlist" || sp.view === "all" ? sp.view : "top";

  const [listings, shortlist] = await Promise.all([getListings(), getShortlistIds()]);

  return (
    <DealBoard
      listings={listings}
      initialShortlist={shortlist}
      initialStrategy={strategy}
      initialView={view}
    />
  );
}
