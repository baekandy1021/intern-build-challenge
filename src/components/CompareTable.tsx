import Link from "next/link";
import type { ListingAnalysis } from "@/lib/deal/analyze";
import type { Assumptions } from "@/lib/deal/assumptions";
import { compare } from "@/lib/deal/compare";
import { usd } from "@/lib/deal/format";
import { shadeFor } from "@/lib/deal/shade";
import type { Strategy } from "@/lib/deal/types";
import { VERDICT_LABEL } from "./ChipFace";

type Props = { houses: ListingAnalysis[]; strategy: Strategy; assumptions: Assumptions; query: string };

export function CompareTable({ houses, strategy, assumptions, query }: Props) {
  // The chosen strategy comes first; the other is still shown, since a house can suit both.
  const order: Strategy[] = strategy === "flip" ? ["flip", "rental"] : ["rental", "flip"];
  const label = "sticky left-0 bg-surface py-2 pr-3 pl-4 text-left font-normal text-muted";
  const cell = "px-3 py-2 text-right whitespace-nowrap tabular-nums";

  return (
    <section aria-label="Compare shortlist" className="mb-5 bg-surface shadow-chip">
      <p className="px-4 pt-4 text-sm">
        <span className="font-semibold">Side by side.</span>{" "}
        <span className="text-muted">
          {houses.length > 3
            ? `You have ${houses.length} saved. Remove ${houses.length - 3} to get to your 3.`
            : "The best number in each row is bold."}
        </span>
      </p>
      <div className="mt-2 overflow-x-auto pb-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="align-bottom">
              <th className={label}><span className="sr-only">Measure</span></th>
              {houses.map((x) => (
                <th
                  key={x.listing.id}
                  scope="col"
                  style={shadeFor(x, strategy, assumptions)}
                  className="h-20 min-w-28 border-l-4 border-surface px-3 py-2 text-right font-bold"
                >
                  <Link href={`/listing/${x.listing.id}${query}`} className="underline underline-offset-4">
                    {x.listing.address}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-border">
              <th scope="row" className={label}>Asking price</th>
              {houses.map(({ listing: l }) => (
                <td key={l.id} className={cell}>{l.list_price === null ? "?" : usd(l.list_price)}</td>
              ))}
            </tr>
            <tr className="border-t border-border">
              <th scope="row" className={label}>Things to check</th>
              {houses.map((x) => {
                const n = x.flags.filter((f) => f.level === "warning").length;
                return <td key={x.listing.id} className={`${cell} ${n ? "text-warn" : "text-muted"}`}>{n || "None"}</td>;
              })}
            </tr>
          </tbody>
          {order.map((s) => {
            const c = compare(houses, s);
            return (
              <tbody key={s}>
                <tr className="border-t-2 border-border">
                  <th scope="row" className="sticky left-0 bg-surface py-2 pr-3 pl-4 text-left font-semibold">
                    {s === "flip" ? "As a flip" : "As a rental"}
                  </th>
                  {c.verdicts.map((v, i) => (
                    <td key={houses[i].listing.id} style={shadeFor(houses[i], s, assumptions)} className={`${cell} border-l-4 border-surface font-bold`}>
                      {v ? VERDICT_LABEL[v] : "?"}
                    </td>
                  ))}
                </tr>
                {c.metrics.map((m) => (
                  <tr key={m.label} className="border-t border-border">
                    <th scope="row" className={label}>{m.label}</th>
                    {m.values.map((v, i) => (
                      <td key={houses[i].listing.id} className={`${cell} ${m.best[i] ? "font-extrabold text-good" : ""}`}>
                        {v}{m.best[i] && <span className="sr-only"> (best)</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
    </section>
  );
}
