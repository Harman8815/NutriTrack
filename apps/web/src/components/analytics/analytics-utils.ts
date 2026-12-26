import type {
  DailySummaryResponse,
} from "@/lib/api";
import type {
  DayPoint,
  MacroMix,
  Range,
  SummaryRow,
  SummaryTone,
} from "./types";

const MACRO_CALORIE_FACTORS = {
  protein: 4,
  carbs: 4,
  fat: 9,
} as const;

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDaysISO(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

const longDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const mediumDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const weekdayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
});

const shortDayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

export function formatLongDate(iso: string): string {
  return longDateFormatter.format(parseISODate(iso));
}

export function formatMediumDate(iso: string): string {
  return mediumDateFormatter.format(parseISODate(iso));
}

export function formatWeekday(iso: string): string {
  return weekdayFormatter.format(parseISODate(iso));
}

export function formatShortDay(iso: string): string {
  return shortDayFormatter.format(parseISODate(iso));
}

export function formatLedgerDate(iso: string): string {
  const date = parseISODate(iso);
  const base = `${formatWeekday(iso)} ${formatMediumDate(iso)}`;
  return date.getFullYear() === new Date().getFullYear()
    ? base
    : `${base}, ${date.getFullYear()}`;
}

export function formatInt(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return Math.round(value).toLocaleString("en-US");
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function buildRangeDates(endIso: string, count: number): string[] {
  const start = addDaysISO(endIso, -(count - 1));
  return Array.from({ length: count }, (_, index) =>
    addDaysISO(start, index),
  );
}

function toNullableNumber(value: number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function emptyDay(iso: string): DayPoint {
  return {
    iso,
    label: formatMediumDate(iso),
    shortLabel: formatShortDay(iso),
    longLabel: formatLongDate(iso),
    calories: null,
    protein: null,
    carbs: null,
    fat: null,
    mealCount: 0,
    itemCount: 0,
    incomplete: true,
    remainingCalories: null,
    exceededCalories: null,
    remainingProtein: null,
    exceededProtein: null,
    remainingCarbs: null,
    exceededCarbs: null,
    remainingFat: null,
    exceededFat: null,
  };
}

export function buildDayPoints(
  summaries: Array<DailySummaryResponse | null>,
  dates: string[],
): DayPoint[] {
  return dates.map((iso, index) => {
    const summary = summaries[index];
    if (!summary) return emptyDay(iso);

    const consumed = summary.consumed;
    const calories = toNullableNumber(consumed.calories);
    const protein = toNullableNumber(consumed.protein_g);
    const carbs = toNullableNumber(consumed.carbs_g);
    const fat = toNullableNumber(consumed.fat_g);
    const incomplete =
      Boolean(consumed.has_missing_values) ||
      calories === null ||
      protein === null ||
      carbs === null ||
      fat === null;

    return {
      iso,
      label: formatMediumDate(iso),
      shortLabel: formatShortDay(iso),
      longLabel: formatLongDate(iso),
      calories,
      protein,
      carbs,
      fat,
      mealCount: summary.meal_count ?? 0,
      itemCount: summary.item_count ?? 0,
      incomplete,
      remainingCalories: toNullableNumber(summary.remaining?.calories),
      exceededCalories: toNullableNumber(summary.exceeded?.calories),
      remainingProtein: toNullableNumber(summary.remaining?.protein_g),
      exceededProtein: toNullableNumber(summary.exceeded?.protein_g),
      remainingCarbs: toNullableNumber(summary.remaining?.carbs_g),
      exceededCarbs: toNullableNumber(summary.exceeded?.carbs_g),
      remainingFat: toNullableNumber(summary.remaining?.fat_g),
      exceededFat: toNullableNumber(summary.exceeded?.fat_g),
    };
  });
}

export interface AverageResult {
  value: number | null;
  count: number;
}

export function averageValues(
  values: Array<number | null>,
): AverageResult {
  const numeric = values.filter(
    (value): value is number =>
      typeof value === "number" && Number.isFinite(value),
  );
  if (numeric.length === 0) return { value: null, count: 0 };
  return {
    value: numeric.reduce((sum, value) => sum + value, 0) / numeric.length,
    count: numeric.length,
  };
}

export interface Goals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function emptyGoals(): Goals {
  return { calories: 0, protein: 0, carbs: 0, fat: 0 };
}

export function goalsFromSummary(
  summary: DailySummaryResponse | null,
): Goals {
  const targets = summary?.targets;
  return {
    calories: Number(targets?.daily_calories) || 0,
    protein: Number(targets?.protein_g) || 0,
    carbs: Number(targets?.carbs_g) || 0,
    fat: Number(targets?.fat_g) || 0,
  };
}

export function getSelectedDay(
  days: DayPoint[],
  endIso: string,
): DayPoint | undefined {
  return days.find((day) => day.iso === endIso) ?? days[days.length - 1];
}

export function getPeriodValues(
  days: DayPoint[],
  range: Range,
  endIso: string,
): {
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
} {
  if (range === "daily") {
    const day = getSelectedDay(days, endIso);
    return {
      calories: day?.calories ?? null,
      protein: day?.protein ?? null,
      carbs: day?.carbs ?? null,
      fat: day?.fat ?? null,
    };
  }

  return {
    calories: averageValues(days.map((day) => day.calories)).value,
    protein: averageValues(days.map((day) => day.protein)).value,
    carbs: averageValues(days.map((day) => day.carbs)).value,
    fat: averageValues(days.map((day) => day.fat)).value,
  };
}

function macroCalories(grams: number | null, factor: number): number {
  return grams === null ? 0 : grams * factor;
}

export function buildMacroMix(
  days: DayPoint[],
  range: Range,
  endIso: string,
): MacroMix {
  const values = getPeriodValues(days, range, endIso);
  const complete =
    values.calories !== null &&
    values.protein !== null &&
    values.carbs !== null &&
    values.fat !== null;

  const protein = {
    grams: values.protein,
    calories: macroCalories(values.protein, MACRO_CALORIE_FACTORS.protein),
  };
  const carbs = {
    grams: values.carbs,
    calories: macroCalories(values.carbs, MACRO_CALORIE_FACTORS.carbs),
  };
  const fat = {
    grams: values.fat,
    calories: macroCalories(values.fat, MACRO_CALORIE_FACTORS.fat),
  };

  return {
    protein,
    carbs,
    fat,
    totalCalories: protein.calories + carbs.calories + fat.calories,
    complete,
  };
}

function toneFor(metric: "calories" | "protein" | "carbs" | "fat"): SummaryTone {
  if (metric === "carbs") return "ochre";
  if (metric === "fat") return "slate";
  return "forest";
}

function describeGoal(
  value: number | null,
  goal: number,
): Pick<SummaryRow, "detail" | "state"> {
  if (value === null) return { detail: "No data", state: "no-data" };
  if (goal <= 0) return { detail: "No goal set", state: "no-goal" };
  const difference = goal - value;
  if (difference > 0) {
    return {
      detail: `${formatInt(Math.round(difference))} left`,
      state: "remaining",
    };
  }
  if (difference < 0) {
    return {
      detail: `${formatInt(Math.round(-difference))} over`,
      state: "over",
    };
  }
  return { detail: "Goal met", state: "met" };
}

export function buildSummaryRows(
  days: DayPoint[],
  range: Range,
  endIso: string,
  goals: Goals,
): SummaryRow[] {
  const values = getPeriodValues(days, range, endIso);
  const metrics = [
    {
      key: "calories" as const,
      label: "Calories",
      unit: "kcal",
      value: values.calories,
      goal: goals.calories,
    },
    {
      key: "protein" as const,
      label: "Protein",
      unit: "g",
      value: values.protein,
      goal: goals.protein,
    },
    {
      key: "carbs" as const,
      label: "Carbs",
      unit: "g",
      value: values.carbs,
      goal: goals.carbs,
    },
    {
      key: "fat" as const,
      label: "Fat",
      unit: "g",
      value: values.fat,
      goal: goals.fat,
    },
  ];

  return metrics.map((metric) => {
    const goalState = describeGoal(metric.value, metric.goal);
    return {
      key: metric.key,
      label: metric.label,
      value: metric.value,
      unit: metric.unit,
      goal: metric.goal,
      tone: toneFor(metric.key),
      detail: goalState.detail,
      state: goalState.state,
    };
  });
}

export function buildInsight(
  days: DayPoint[],
  range: Range,
  endIso: string,
  goals: Goals,
): string {
  if (days.length === 0) {
    return "No meals logged in this period yet. Add a meal to start the record.";
  }

  const values = getPeriodValues(days, range, endIso);
  const selectedDay = getSelectedDay(days, endIso);
  const isEmptyDay =
    range === "daily" &&
    selectedDay &&
    selectedDay.mealCount === 0 &&
    selectedDay.calories === 0;

  if (isEmptyDay) {
    return "No meals were logged on this day. Add a meal to start the record.";
  }

  if (values.calories === null) {
    return "Nutrition data is missing for this period, so there is not enough to summarize yet.";
  }

  const calorieGoal = goals.calories;
  const calorieDifference =
    calorieGoal > 0 ? calorieGoal - values.calories : null;
  const calorieSentence =
    range === "daily"
      ? `You logged ${formatInt(values.calories)} kcal`
      : `You averaged ${formatInt(values.calories)} kcal a day`;

  let calorieTail = ".";
  if (calorieGoal > 0 && calorieDifference !== null) {
    if (calorieDifference > 0) {
      calorieTail = `, ${formatInt(Math.round(calorieDifference))} under your ${formatInt(calorieGoal)} kcal goal`;
    } else if (calorieDifference < 0) {
      calorieTail = `, ${formatInt(Math.round(-calorieDifference))} over your ${formatInt(calorieGoal)} kcal goal`;
    } else {
      calorieTail = ", exactly at your goal";
    }
  }

  let proteinSentence = "";
  if (values.protein !== null) {
    const proteinGoal = goals.protein;
    const share =
      proteinGoal > 0 ? Math.round((values.protein / proteinGoal) * 100) : null;
    proteinSentence =
      proteinGoal > 0
        ? ` Protein was ${formatInt(values.protein)}g, ${share}% of your ${formatInt(proteinGoal)}g goal.`
        : ` Protein was ${formatInt(values.protein)}g.`;
  }

  return `${calorieSentence}${calorieTail}${proteinSentence}`;
}