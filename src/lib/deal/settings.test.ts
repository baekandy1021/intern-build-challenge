import { describe, expect, it } from "vitest";
import seed from "../../../data/properties.json";
import { analyzeListing } from "./analyze";
import { DEFAULT_ASSUMPTIONS as A } from "./assumptions";
import { FIELDS, inRange, parse, serialize, setField } from "./settings";
import type { Listing } from "./types";

const field = (group: string, key: string) => FIELDS.find((f) => f.group === group && f.key === key)!;

describe("saved assumptions", () => {
  it("survive a round trip", () => {
    const a = setField(setField(A, field("rental", "interestRate"), 0.065), field("flip", "holdingMonths"), 9);
    expect(parse(serialize(a))).toEqual(a);
    expect(serialize(A)).toBe("{}");
  });
  it("fall back to defaults when the cookie is junk or out of range", () => {
    for (const raw of [undefined, "", "nope", "null", "[]", '{"rental.interestRate":99}', '{"rental.interestRate":"5"}']) {
      expect(parse(raw)).toEqual(A);
    }
  });
  it("have in-range defaults", () => {
    for (const f of FIELDS) expect(inRange(f, f.group === "flip" ? A.flip[f.key] : A.rental[f.key]), f.label).toBe(true);
  });
  it("never break the math at their limits", () => {
    for (const limit of ["min", "max"] as const) {
      const a = FIELDS.reduce((acc, f) => setField(acc, f, f[limit]), A);
      for (const l of seed as Listing[]) {
        const x = analyzeListing({ ...l, repair_estimate: 0 }, a);
        for (const res of [x.flip, x.rental])
          for (const v of Object.values(res)) if (typeof v === "number") expect(Number.isFinite(v)).toBe(true);
      }
    }
  });
});
