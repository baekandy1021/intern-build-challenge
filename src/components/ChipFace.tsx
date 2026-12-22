import { rankMetric, verdictFor, type ListingAnalysis } from "@/lib/deal/analyze";
import type { Assumptions } from "@/lib/deal/assumptions";
import { shadeFor } from "@/lib/deal/shade";
import type { Strategy, Verdict } from "@/lib/deal/types";

export const VERDICT_LABEL: Record<Verdict, string> = { strong: "Worth a look", ok: "Maybe", pass: "Skip" };

type Props = {
  analysis: ListingAnalysis;
  strategy: Strategy;
  assumptions: Assumptions;
  prefix?: string; // shown before the verdict, such as "#1"
  action?: React.ReactNode;
  live?: boolean; // announce changes, for the sliders
};

// The colored half of a paint chip: the verdict in words, and the number it's based on.
export function ChipFace({ analysis: x, strategy, assumptions, prefix, action, live }: Props) {
  const verdict = verdictFor(x, strategy);
  const metric = rankMetric(x, strategy);
  return (
    <div
      aria-live={live ? "polite" : undefined}
      style={shadeFor(x, strategy, assumptions)}
      className="px-4 pt-3 pb-2 transition-colors duration-300 motion-reduce:transition-none"
    >
      <div className="flex min-h-11 items-start justify-between gap-3">
        <span className="pt-1.5 font-bold">
          {prefix && <span className="mr-2 tabular-nums">{prefix}</span>}
          {verdict ? VERDICT_LABEL[verdict] : "Can't judge"}
        </span>
        {action}
      </div>
      <p className="font-extrabold tracking-tighter tabular-nums">
        <span className="text-7xl leading-none">{metric === null ? "?" : (metric * 100).toFixed(1).replace("-", "−")}</span>
        <span className="ml-1 text-lg font-semibold tracking-normal">
          % {strategy === "flip" ? "cushion" : "cash-on-cash"}
        </span>
      </p>
    </div>
  );
}
