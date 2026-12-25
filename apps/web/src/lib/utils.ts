export function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

export function round2(value: number | null | undefined): number {
  if (value === null || value === undefined || Number.isNaN(value)) return 0;
  return Math.round(value * 100) / 100;
}

export function formatNumber(
  value: number | null | undefined,
  digits = 2,
): string {
  return round2(value)
    .toFixed(digits)
    .replace(/\.?0+$/, "");
}
