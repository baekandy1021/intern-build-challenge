"use client";

import { useState } from "react";
import { DEFAULT_ASSUMPTIONS, type Assumptions } from "@/lib/deal/assumptions";
import { FIELDS, getField, inRange, serialize, setField, type Field } from "@/lib/deal/settings";
import type { Strategy } from "@/lib/deal/types";

type Props = { assumptions: Assumptions; strategy: Strategy; onChange: (a: Assumptions) => void };

// 0.075 * 100 is 7.500000000000001 in floating point; trim that for display.
const shown = (f: Field, v: number) => (f.unit === "%" ? Number((v * 100).toFixed(4)) : v);

export function AssumptionsPanel({ assumptions, strategy, onChange }: Props) {
  const [resets, setResets] = useState(0);
  const changed = serialize(assumptions) !== "{}";

  return (
    <details className="mb-3 rounded-xl border border-border bg-surface text-sm">
      <summary className="cursor-pointer px-4 py-3 font-medium">
        Assumptions {changed && <span className="text-accent">(edited)</span>}
      </summary>
      <div className="border-t border-border px-4 pt-3 pb-4">
        <p className="text-muted">
          Costs the listings don&apos;t include. Change one and every house is ranked again.
        </p>
        <div className="mt-2 grid gap-x-8 sm:grid-cols-2">
          {FIELDS.filter((f) => f.group === strategy).map((f) => (
            <NumberField
              key={`${f.group}.${f.key}.${resets}`}
              field={f}
              value={getField(assumptions, f)}
              onChange={(v) => onChange(setField(assumptions, f, v))}
            />
          ))}
        </div>
        {changed && (
          <button
            onClick={() => {
              onChange(DEFAULT_ASSUMPTIONS);
              setResets((n) => n + 1);
            }}
            className="mt-2 py-2 font-medium text-accent"
          >
            Reset all to defaults
          </button>
        )}
      </div>
    </details>
  );
}

function NumberField({ field: f, value, onChange }: { field: Field; value: number; onChange: (v: number) => void }) {
  // While typing, the text may be empty or out of range; the math keeps the last good value.
  const [draft, setDraft] = useState<string | null>(null);
  const toValue = (s: string) => (s.trim() === "" ? NaN : f.unit === "%" ? Number((Number(s) / 100).toFixed(6)) : Number(s));
  const invalid = draft !== null && !inRange(f, toValue(draft));

  return (
    <label className="block py-1.5">
      <span className="flex items-center justify-between gap-3">
        <span>{f.label}</span>
        <span className="flex shrink-0 items-center gap-1.5 text-muted">
          <input
            type="number"
            inputMode="decimal"
            step="any"
            value={draft ?? shown(f, value)}
            aria-invalid={invalid}
            onChange={(e) => {
              setDraft(e.target.value);
              const v = toValue(e.target.value);
              if (inRange(f, v)) onChange(v);
            }}
            onBlur={() => setDraft(null)}
            className={`w-20 rounded-md border bg-bg px-2 py-1.5 text-right text-base text-text tabular-nums ${
              invalid ? "border-warn" : "border-border"
            }`}
          />
          <span className="w-12">{f.unit}</span>
        </span>
      </span>
      {invalid && (
        <span className="mt-1 block text-right text-xs text-warn">
          Use {shown(f, f.min)} to {shown(f, f.max).toLocaleString("en-US")}
        </span>
      )}
    </label>
  );
}
