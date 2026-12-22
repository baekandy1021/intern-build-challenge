import type { Shade } from "@/lib/deal/shade";

type Props = { address: string; on: boolean; shade: Shade; onToggle: () => void };

// Sits on a paint chip: outlined in the chip's text color, and inverted once saved.
export function SaveButton({ address, on, shade, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={on}
      aria-label={`Shortlist ${address}`}
      style={on ? { background: shade.color, color: shade.background, borderColor: shade.color } : undefined}
      className="relative z-10 min-h-11 min-w-20 shrink-0 border-2 border-current px-3 font-bold"
    >
      {on ? "Saved" : "Save"}
    </button>
  );
}
