import type { Verdict } from "@/lib/deal/types";

const VERDICT: Record<Verdict, { label: string; className: string }> = {
  strong: { label: "Worth a look", className: "bg-good-bg text-good" },
  ok: { label: "Maybe", className: "bg-maybe-bg text-maybe" },
  pass: { label: "Skip", className: "bg-bad-bg text-bad" },
};

export function VerdictPill({ verdict }: { verdict: Verdict }) {
  const v = VERDICT[verdict];
  return (
    <span className={`self-center rounded-full px-2.5 py-1 text-xs font-semibold ${v.className}`}>{v.label}</span>
  );
}
