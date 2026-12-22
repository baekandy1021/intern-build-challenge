"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

// Server actions are public endpoints, so check the input before it reaches the database.
const ID = /^[A-Za-z0-9_-]{1,40}$/;

export async function setShortlisted(listingId: string, on: boolean): Promise<{ ok: boolean }> {
  if (typeof listingId !== "string" || !ID.test(listingId) || typeof on !== "boolean") {
    return { ok: false };
  }
  const table = db().from("shortlist");
  const { error } = on
    ? await table.upsert({ listing_id: listingId }, { onConflict: "listing_id", ignoreDuplicates: true })
    : await table.delete().eq("listing_id", listingId);

  if (error) {
    console.error("shortlist update failed", error);
    return { ok: false };
  }
  revalidatePath("/");
  return { ok: true };
}
