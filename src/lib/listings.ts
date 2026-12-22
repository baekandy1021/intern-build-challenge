import "server-only";
import { db } from "./db";
import type { Listing } from "./deal/types";

// Postgres numeric can arrive as a string; turn it into a number or null, never NaN.
const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

function toListing(row: Record<string, unknown>): Listing {
  return {
    id: String(row.id),
    address: String(row.address ?? ""),
    city: String(row.city ?? ""),
    state: String(row.state ?? ""),
    zip: (row.zip as string) ?? null,
    property_type: (row.property_type as string) ?? null,
    beds: num(row.beds),
    baths: num(row.baths),
    sqft: num(row.sqft),
    year_built: num(row.year_built),
    list_price: num(row.list_price),
    arv_estimate: num(row.arv_estimate),
    repair_estimate: num(row.repair_estimate),
    rent_estimate_monthly: num(row.rent_estimate_monthly),
    days_listed: num(row.days_listed),
    status: (row.status as string) ?? null,
    source: (row.source as string) ?? null,
  };
}

export async function getListings(): Promise<Listing[]> {
  const { data, error } = await db().from("listings").select("*").order("id");
  if (error) throw new Error(`Could not load listings: ${error.message}`);
  return data.map(toListing);
}

export async function getListing(id: string): Promise<Listing | null> {
  const { data, error } = await db().from("listings").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load listing: ${error.message}`);
  return data ? toListing(data) : null;
}

export async function getShortlistIds(): Promise<string[]> {
  const { data, error } = await db().from("shortlist").select("listing_id");
  if (error) throw new Error(`Could not load shortlist: ${error.message}`);
  return data.map((r) => String(r.listing_id));
}
