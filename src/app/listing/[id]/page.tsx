import { notFound } from "next/navigation";
import { ListingDetail } from "@/components/ListingDetail";
import { getListing, getShortlistIds } from "@/lib/listings";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ strategy?: string }>;
};

export default async function ListingPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [listing, shortlist] = await Promise.all([getListing(id), getShortlistIds()]);
  if (!listing) notFound();

  return (
    <ListingDetail
      listing={listing}
      initialShortlisted={shortlist.includes(listing.id)}
      initialStrategy={sp.strategy === "rental" ? "rental" : "flip"}
    />
  );
}
