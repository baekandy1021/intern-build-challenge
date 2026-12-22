import Link from "next/link";
import { keyStats, notes, type ListingAnalysis } from "@/lib/deal/analyze";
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
  const warnings = x.flags.filter((f) => f.level === "warning");
  const info = x.flags.filter((f) => f.level === "info");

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
    <article className="bg-surface shadow-chip">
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
      <div className="px-4 pt-3 pb-2">
        <h2 className="text-xl leading-tight font-extrabold">
          <Link href={href} className="hover:underline">{l.address}</Link>
        </h2>
        <p className="text-sm text-muted">{l.city}, {l.state}. {facts.join(", ")}</p>

        {why && <p className="mt-2 font-semibold">{why}</p>}
        {warnings.map((f) => (
          <p key={f.message} className="mt-2 border-l-4 border-maybe-bg pl-3 text-sm font-semibold">
            <span className="text-warn">Check first:</span> {f.message}
          </p>
        ))}

        <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 sm:gap-x-3.5">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-muted">{s.label}</dt>
              <dd className="text-lg leading-tight font-bold tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-2 text-sm text-muted">
          {[...notes(x, strategy).map((n) => `${n}.`), ...info.map((f) => f.message)].join(" ")}
        </p>
        <Link
          href={href}
          aria-label={`See the math for ${l.address}`}
          className="inline-block py-2.5 text-sm font-bold text-accent underline underline-offset-4"
        >
          See the math
        </Link>
      </div>
    </article>
  );
}
