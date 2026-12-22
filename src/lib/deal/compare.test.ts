import { expect, it } from "vitest";
import seed from "../../../data/properties.json";
import { analyzeListing } from "./analyze";
import { DEFAULT_ASSUMPTIONS as A } from "./assumptions";
import { compare } from "./compare";
import type { Listing } from "./types";

const get = (id: string) => (seed as Listing[]).find((l) => l.id === id)!;
const P001 = analyzeListing(get("P001"), A);
const P010 = analyzeListing(get("P010"), A);
const row = (c: ReturnType<typeof compare>, label: string) => c.metrics.find((m) => m.label === label)!;

it("marks the best house, where lower is better for costs", () => {
  const c = compare([P010, P001], "flip");
  expect(row(c, "Profit").values).toEqual(["−$64,480", "$40,200"]);
  expect(row(c, "Profit").best).toEqual([false, true]);
  expect(row(c, "Total cost").best).toEqual([false, true]); // P001 costs less
  expect(c.verdicts).toEqual(["pass", "strong"]);
});
it("marks nothing when houses tie", () => {
  expect(row(compare([P001, P001], "rental"), "Cap rate").best).toEqual([false, false]);
});
it("shows ? for a house it can't judge, and never calls it best", () => {
  const broken = analyzeListing({ ...get("P001"), rent_estimate_monthly: null }, A);
  const r = row(compare([broken, P001, P010], "rental"), "Cap rate");
  expect(r.values[0]).toBe("?");
  expect(r.best).toEqual([false, true, false]);
});
