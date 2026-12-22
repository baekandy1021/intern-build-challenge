import Link from "next/link";
import { keyStats, warningsFor, type ListingAnalysis } from "@/lib/deal/analyze";
import type { Assumptions } from "@/lib/deal/assumptions";
import { usd } from "@/lib/deal/format";
import { shadeFor } from "@/lib/deal/shade";
import type { Strategy } from "@/lib/deal/types";
import { whyText } from "@/lib/deal/why";
import { ChipFace } from "./ChipFace";
import { SaveButton } from "./SaveButton";

type Props = {
  analysis: ListingAnalysis;
  strategy: Strategy;
  assumptions: Assumptions;
  query: string; // keeps strategy and filters when opening a house
  tag?: string;
  shortlisted: boolean;
  onToggleShortlist: () => void;
};

export function DealCard({ analysis: x, strategy, assumptions, query, tag, shortlisted, onToggleShortlist }: Props) {
  const l = x.listing;
  const href = `/listing/${l.id}${query}`;
  const offer = x.offer[strategy];
  const why = whyText(x, strategy, assumptions);
  const [money] = keyStats(x, strategy); // profit or monthly cash flow; the chip already shows the return
  const check = [...new Set(warningsFor(x, strategy).map((f) => f.short))];
  const pending = l.status === "Pending";

  const facts = [
    l.beds != null && `${l.beds} bd`,
    l.baths != null && `${l.baths} ba`,
    l.sqft != null && `${l.sqft.toLocaleString("en-US")} sq ft`,
  ].filter(Boolean);

  const stats = [
    { label: "Asking", value: l.list_price === null ? "?" : usd(l.list_price) },
    ...(money ? [money] : []),
    ...(money && offer !== null ? [{ label: "Offer up to", value: offer ? usd(offer) : "No price" }] : []),
  ];

  return (
    <article className="relative bg-surface shadow-chip transition-opacity active:opacity-80">
      <ChipFace
        analysis={x}
        strategy={strategy}
        assumptions={assumptions}
        tag={tag}
        action={
          <SaveButton
            address={l.address}
            on={shortlisted}
            shade={shadeFor(x, strategy, assumptions)}
            onToggle={onToggleShortlist}
          />
        }
      />
      <div className="px-4 pt-3 pb-4">
        <h2 className="text-xl leading-tight font-extrabold">
          {/* Stretched over the whole card, so a tap anywhere but Save opens the house. */}
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0 hover:underline focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {l.address}
          </Link>
        </h2>
        <p className="text-sm text-muted">{l.city}, {l.state}. {facts.join(", ")}</p>

        {why && <p className="mt-2 text-lg leading-snug font-bold">{why}</p>}
        {(check.length > 0 || pending) && (
          <p className="mt-2 inline-block bg-maybe-bg px-2 py-1 text-sm font-bold text-[#14231c]">
            {[...(pending ? ["Under contract"] : []), ...check].join(". ")}
          </p>
        )}

        <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 sm:gap-x-3.5">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-muted">{s.label}</dt>
              <dd className="text-lg leading-tight font-medium tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
