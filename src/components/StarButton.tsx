type Props = { address: string; on: boolean; onToggle: () => void };

export function StarButton({ address, on, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={on}
      aria-label={`Shortlist ${address}`}
      className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-bg"
    >
      <svg
        viewBox="0 0 24 24"
        className={`h-6 w-6 ${on ? "fill-maybe stroke-maybe" : "fill-none stroke-muted"}`}
        strokeWidth="1.8"
        aria-hidden
      >
        <path strokeLinejoin="round" d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6-4.5-4.2 6.1-.8L12 3Z" />
      </svg>
    </button>
  );
}
