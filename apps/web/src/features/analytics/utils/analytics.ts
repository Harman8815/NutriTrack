export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatRangeLabel(range: string, endISO: string): string {
  if (range === "daily") return formatDate(endISO);
  const start = new Date(endISO);
  start.setDate(start.getDate() - (range === "weekly" ? 6 : 29));
  return `${formatDate(start.toISOString().slice(0, 10))} – ${formatDate(endISO)}`;
}
