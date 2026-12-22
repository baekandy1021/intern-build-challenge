import { verdictFor, type ListingAnalysis } from "@/lib/deal/analyze";
import type { Assumptions } from "@/lib/deal/assumptions";
import { shadeFor } from "@/lib/deal/shade";
import type { Strategy } from "@/lib/deal/types";
import { whyText } from "@/lib/deal/why";
import { VERDICT_LABEL } from "./ChipFace";

type Props = {
  houses: ListingAnalysis[];
  strategy: Strategy;
  assumptions: Assumptions;
  bestAt: Map<string, string[]>;
};

// Why each saved house is here, and what to verify before acting on it.
export function PickReasons({ houses, strategy, assumptions, bestAt }: Props) {
  return (
    <section aria-label="Before you decide" className="mb-5 bg-surface p-4 shadow-chip">
      <h2 className="text-lg font-extrabold">Before you decide</h2>
      <ul className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {houses.map((x) => {
          const verdict = verdictFor(x, strategy);
          const checks = x.flags.filter((f) => f.level === "warning");
          return (
            <li key={x.listing.id} className="flex gap-3 text-sm">
              <span aria-hidden className="w-3 shrink-0" style={{ background: shadeFor(x, strategy, assumptions).background }} />
              <div>
                <h3 className="text-base font-bold">{x.listing.address}</h3>
                <p>
                  <b>Why:</b> {bestAt.get(x.listing.id)?.join(", ") ?? (verdict ? VERDICT_LABEL[verdict] : "Can't judge")}.{" "}
                  {whyText(x, strategy, assumptions)}
                </p>
                <p className="mt-1">
                  <b className="text-warn">Check:</b>{" "}
                  {checks.length
                    ? checks.map((f) => f.message).join(" ")
                    : "Nothing looks odd, but the repair, sale and rent numbers are still estimates."}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
