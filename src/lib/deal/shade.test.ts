import { expect, it } from "vitest";
import seed from "../../../data/properties.json";
import { analyzeListing, rankListings } from "./analyze";
import { DEFAULT_ASSUMPTIONS as A } from "./assumptions";
import { shadeFor } from "./shade";
import type { Listing } from "./types";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

it("gets lighter down the ranking, and stays readable", () => {
  const all = (seed as Listing[]).map((l) => analyzeListing(l, A));
  for (const s of ["flip", "rental"] as const) {
    const shades = rankListings(all, s).map((x) => shadeFor(x, s, A));
    const light = shades.map((c) => luminance(c.background));
    const greens = light.slice(0, shades.findIndex((c) => c.background === "#f0c04a"));
    expect(greens).toEqual([...greens].sort((a, b) => a - b));
    for (const c of shades) {
      const [hi, lo] = [luminance(c.background), luminance(c.color)].sort((a, b) => b - a);
      expect((hi + 0.05) / (lo + 0.05), c.background).toBeGreaterThanOrEqual(4.5);
    }
  }
});
