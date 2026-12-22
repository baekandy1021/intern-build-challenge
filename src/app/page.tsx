import { db } from "@/lib/db";

// Always read fresh from the database; never prerender at build time.
export const dynamic = "force-dynamic";

export default async function Home() {
  const { data, error } = await db()
    .from("listings")
    .select("id, address, city, state, list_price")
    .order("id");

  return (
    <main className="mx-auto max-w-2xl p-4">
      <h1 className="text-xl font-semibold">Deal Triage</h1>
      {error ? (
        <p className="mt-4 text-red-600">Database error: {error.message}</p>
      ) : (
        <>
          <p className="mt-1 text-sm text-gray-500">{data.length} listings loaded from Supabase</p>
          <ul className="mt-4 divide-y">
            {data.map((l) => (
              <li key={l.id} className="py-2 text-sm">
                {l.address}, {l.city} {l.state} · ${Number(l.list_price).toLocaleString()}
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
