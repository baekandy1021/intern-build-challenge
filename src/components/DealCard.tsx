import { keyStats, notes, verdictFor, type ListingAnalysis } from "@/lib/deal/analyze";
import { usd } from "@/lib/deal/format";
import type { Strategy, Verdict } from "@/lib/deal/types";

const VERDICT: Record<Verdict, { label: string; className: string }> = {
  strong: { label: "Worth a look", className: "bg-good-bg text-good" },
  ok: { label: "Maybe", className: "bg-maybe-bg text-maybe" },
  pass: { label: "Skip", className: "bg-bad-bg text-bad" },
};

type Props = {
  analysis: ListingAnalysis;
  strategy: Strategy;
  rank: number;
  shortlisted: boolean;
  onToggleShortlist: () => void;
};

export function DealCard({ analysis: x, strategy, rank, shortlisted, onToggleShortlist }: Props) {
  const l = x.listing;
  const verdict = verdictFor(x, strategy);
  const stats = keyStats(x, strategy);
  const warnings = x.flags.filter((f) => f.level === "warning");
  const info = x.flags.filter((f) => f.level === "info");

  const facts = [
    l.beds != null && `${l.beds} bd`,
    l.baths != null && `${l.baths} ba`,
    l.sqft != null && `${l.sqft.toLocaleString("en-US")} sq ft`,
    l.list_price != null && usd(l.list_price),
  ].filter(Boolean);

  return (
    <article className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 w-7 shrink-0 text-sm font-semibold text-muted tabular-nums">#{rank}</span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-semibold">{l.address}</h2>
          <p className="text-sm text-muted">
            {l.city}, {l.state} · {facts.join(" · ")}
          </p>
        </div>
        <button
          onClick={onToggleShortlist}
          aria-pressed={shortlisted}
          aria-label={shortlisted ? `Remove ${l.address} from shortlist` : `Add ${l.address} to shortlist`}
          className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-bg"
        >
          <svg viewBox="0 0 24 24" className={`h-6 w-6 ${shortlisted ? "fill-maybe stroke-maybe" : "fill-none stroke-muted"}`} strokeWidth="1.8" aria-hidden>
            <path strokeLinejoin="round" d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6-4.5-4.2 6.1-.8L12 3Z" />
          </svg>
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2 pl-10">
        {verdict && (
          <span className={`self-center rounded-full px-2.5 py-1 text-xs font-semibold ${VERDICT[verdict].className}`}>
            {VERDICT[verdict].label}
          </span>
        )}
        {stats.map((s) => (
          <div key={s.label}>
            <div className="text-xs text-muted">{s.label}</div>
            <div className="text-lg font-semibold tabular-nums">{s.value}</div>
          </div>
        ))}
      </div>

      <ul className="mt-2 space-y-0.5 pl-10 text-sm text-muted">
        {notes(x, strategy).map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>

      {warnings.length > 0 && (
        <ul className="mt-3 ml-10 space-y-1 rounded-lg bg-warn-bg px-3 py-2 text-sm text-warn">
          {warnings.map((f) => (
            <li key={f.message} className="flex gap-2">
              <span aria-hidden>⚠</span>
              <span>{f.message}</span>
            </li>
          ))}
        </ul>
      )}

      {info.length > 0 && (
        <p className="mt-2 pl-10 text-xs text-muted">{info.map((f) => f.message).join(" ")}</p>
      )}
    </article>
  );
}
