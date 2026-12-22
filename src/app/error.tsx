"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-lg font-semibold">The listings didn&apos;t load</h1>
      <p className="mt-2 text-sm text-muted">The database may be waking up. Your shortlist is safe.</p>
      <button onClick={reset} className="mt-4 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-bg">
        Try again
      </button>
    </main>
  );
}
