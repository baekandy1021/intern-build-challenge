"use client";

import { useEffect, useState } from "react";
import type { Assumptions } from "@/lib/deal/assumptions";
import { COOKIE, parse, serialize } from "@/lib/deal/settings";

function readCookie(): string | undefined {
  const hit = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`));
  return hit && decodeURIComponent(hit.slice(COOKIE.length + 1));
}

// Kept in a cookie so the server renders with the same numbers and the page never flickers.
export function useAssumptions(initial: Assumptions) {
  const [assumptions, setAssumptions] = useState(initial);

  // The browser's Back button can restore a page rendered before the last change.
  useEffect(() => {
    const saved = parse(readCookie());
    setAssumptions((prev) => (serialize(prev) === serialize(saved) ? prev : saved));
  }, []);

  function save(next: Assumptions) {
    setAssumptions(next);
    document.cookie = `${COOKIE}=${encodeURIComponent(serialize(next))}; path=/; max-age=31536000; samesite=lax`;
  }

  return [assumptions, save] as const;
}
