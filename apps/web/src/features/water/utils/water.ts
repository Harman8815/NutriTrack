export function computeTrend(days: { ml: number }[], windowSize = 3) {
  return days.map((d, i) => {
    const slice = days.slice(Math.max(0, i - windowSize + 1), i + 1);
    const avg = slice.reduce((sum, x) => sum + x.ml, 0) / slice.length;
    return { ...d, trend: Number(avg.toFixed(0)) };
  });
}

export function weekTotal(days: { ml: number }[]) {
  return days.reduce((sum, d) => sum + d.ml, 0);
}

export function weekAvg(days: { ml: number }[]) {
  if (!days.length) return 0;
  return Math.round(weekTotal(days) / days.length);
}

export function bestDay(days: { day: string; ml: number }[]) {
  if (!days.length) return null;
  return days.reduce((a, b) => (b.ml > a.ml ? b : a));
}
