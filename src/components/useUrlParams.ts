"use client";

import { useSearchParams } from "next/navigation";

// The URL is the single source of truth for strategy, view and filters,
// so refresh, Back and shared links all show the same thing.
export function useUrlParams() {
  const params = useSearchParams();

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }

  const query = params.toString();
  return { params, setParam, query: query ? `?${query}` : "" };
}
