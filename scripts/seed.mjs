// Upserts data/properties.json into the listings table.
// Usage: node --env-file=.env.local scripts/seed.mjs
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY");
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

const rows = JSON.parse(
  await readFile(new URL("../data/properties.json", import.meta.url), "utf8"),
);

const { error, count } = await db
  .from("listings")
  .upsert(rows, { onConflict: "id", count: "exact" });

if (error) {
  console.error(error);
  process.exit(1);
}
console.log(`Upserted ${count ?? rows.length} listings.`);
