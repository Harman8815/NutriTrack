import { describe, expect, it } from "vitest";
import type { FoodNutritionValues } from "@/types/index";
import { getMacroEnergyShares, scaleNutritionForGrams } from "./food-nutrition";

const almondsPer100g: FoodNutritionValues = {
  calories: 579,
  protein_g: 21.2,
  carbs_g: 21.6,
  fat_g: 49.9,
  fiber_g: 12.5,
  sugar_g: 4.4,
  saturated_fat_g: 3.8,
  sodium_mg: 1,
  potassium_mg: 733,
  cholesterol_mg: 0,
  calcium_mg: 269,
  iron_mg: 3.7,
  vitamin_a_mcg: null,
  vitamin_c_mg: null,
  vitamin_d_mcg: null,
  vitamin_e_mg: null,
  vitamin_k_mcg: null,
  thiamin_mg: null,
  riboflavin_mg: null,
  niacin_mg: null,
  vitamin_b6_mg: null,
  folate_mcg: null,
  vitamin_b12_mcg: null,
  magnesium_mg: null,
  phosphorus_mg: null,
  zinc_mg: null,
  selenium_mcg: null,
};

describe("food nutrition presentation", () => {
  it("scales known per-100g values for a custom serving and preserves unavailable values", () => {
    expect(scaleNutritionForGrams(almondsPer100g, 28)).toMatchObject({
      calories: 162.12,
      protein_g: 5.94,
      calcium_mg: 75.32,
      vitamin_a_mcg: null,
    });
  });

  it("does not calculate a custom serving when the gram basis is unavailable", () => {
    expect(scaleNutritionForGrams(undefined, 28)).toBeNull();
    expect(scaleNutritionForGrams(almondsPer100g, 0)).toBeNull();
  });

  it("uses standard macro energy factors and withholds percentages for missing macros", () => {
    const shares = getMacroEnergyShares(almondsPer100g);
    expect(shares.map((share) => share.percentage)).toEqual([13.7, 13.9, 72.4]);
    expect(
      getMacroEnergyShares({ ...almondsPer100g, fat_g: null })[0].percentage,
    ).toBeNull();
  });
});
