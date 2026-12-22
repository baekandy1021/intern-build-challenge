import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ListingDetail } from "@/components/ListingDetail";
import { COOKIE, parse } from "@/lib/deal/settings";
import { getListing, getShortlistIds } from "@/lib/listings";

export const dynamic = "force-dynamic";

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, jar] = await Promise.all([params, cookies()]);
  const [listing, shortlist] = await Promise.all([getListing(id), getShortlistIds()]);
  if (!listing) notFound();

  return (
    <ListingDetail
      listing={listing}
      initialShortlisted={shortlist.includes(listing.id)}
      initialAssumptions={parse(jar.get(COOKIE)?.value)}
    />
  );
}
