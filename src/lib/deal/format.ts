export const usd = (n: number) =>
  (n < 0 ? "−$" : "$") + Math.round(Math.abs(n)).toLocaleString("en-US");

export const pct = (n: number, digits = 1) => `${(n * 100).toFixed(digits)}%`;
