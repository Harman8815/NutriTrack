export const MACROS = [
  { key: "protein", label: "Protein", color: "var(--chart-teal)" },
  { key: "carbs", label: "Carbohydrates", color: "var(--chart-orange)" },
  { key: "fat", label: "Fat", color: "var(--chart-purple)" },
] as const;

export const DEFAULT_GOALS = {
  calories: 2200,
  protein: 150,
  carbs: 250,
  fat: 70,
};
