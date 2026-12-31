import type { FoodNutritionValues } from "@/types/index";

const NUTRIENT_KEYS = [
  "calories",
  "protein_g",
  "carbs_g",
  "fat_g",
  "fiber_g",
  "sugar_g",
  "saturated_fat_g",
  "sodium_mg",
  "potassium_mg",
  "cholesterol_mg",
  "calcium_mg",
  "iron_mg",
  "vitamin_a_mcg",
  "vitamin_c_mg",
  "vitamin_d_mcg",
  "vitamin_e_mg",
  "vitamin_k_mcg",
  "thiamin_mg",
  "riboflavin_mg",
  "niacin_mg",
  "vitamin_b6_mg",
  "folate_mcg",
  "vitamin_b12_mcg",
  "magnesium_mg",
  "phosphorus_mg",
  "zinc_mg",
  "selenium_mcg",
] as const satisfies readonly (keyof FoodNutritionValues)[];

export function scaleNutritionForGrams(
  per100g: FoodNutritionValues | undefined,
  grams: number,
): FoodNutritionValues | null {
  if (!per100g || !Number.isFinite(grams) || grams <= 0) return null;

  const scaled = {} as FoodNutritionValues;
  for (const key of NUTRIENT_KEYS) {
    const value = per100g[key];
    scaled[key] =
      value == null ? null : Number(((value * grams) / 100).toFixed(2));
  }
  return scaled;
}

export interface MacroEnergyShare {
  key: "protein_g" | "carbs_g" | "fat_g";
  energyKcal: number | null;
  percentage: number | null;
}

export function getMacroEnergyShares(
  nutrition: FoodNutritionValues | null | undefined,
): MacroEnergyShare[] {
  const macros = [
    { key: "protein_g", factor: 4 },
    { key: "carbs_g", factor: 4 },
    { key: "fat_g", factor: 9 },
  ] as const;
  const energy = macros.map(({ key, factor }) => {
    const grams = nutrition?.[key];
    return grams == null ? null : grams * factor;
  });
  const total = energy.every((value) => value != null)
    ? energy.reduce<number>((sum, value) => sum + (value ?? 0), 0)
    : null;

  return macros.map(({ key }, index) => ({
    key,
    energyKcal: energy[index],
    percentage:
      total && energy[index] != null
        ? Number(((energy[index]! / total) * 100).toFixed(1))
        : null,
  }));
}
