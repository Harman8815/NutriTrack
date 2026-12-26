export type Range = "daily" | "weekly" | "monthly";

export interface DayPoint {
  iso: string;
  label: string;
  shortLabel: string;
  longLabel: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  mealCount: number;
  itemCount: number;
  incomplete: boolean;
  remainingCalories: number | null;
  exceededCalories: number | null;
  remainingProtein: number | null;
  exceededProtein: number | null;
  remainingCarbs: number | null;
  exceededCarbs: number | null;
  remainingFat: number | null;
  exceededFat: number | null;
}

export interface MacroAmount {
  grams: number | null;
  calories: number;
}

export interface MacroMix {
  protein: MacroAmount;
  carbs: MacroAmount;
  fat: MacroAmount;
  totalCalories: number;
  complete: boolean;
}

export type SummaryTone = "forest" | "ochre" | "slate" | "clay";

export interface SummaryRow {
  key: "calories" | "protein" | "carbs" | "fat";
  label: string;
  value: number | null;
  unit: string;
  goal: number;
  tone: SummaryTone;
  detail: string;
  state: "remaining" | "over" | "met" | "no-goal" | "no-data";
}