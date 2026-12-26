import { describe, expect, it } from "vitest";
import { buildFoodUpdatePayload } from "./food-editor";

describe("food tile editing payload", () => {
  it("creates nested metadata and nutrition payloads while preserving unknown values", () => {
    const result = buildFoodUpdatePayload(
      [
        { key: "name", label: "Food name" },
        { key: "category", label: "Category", type: "select" },
        {
          key: "nutrition.calories",
          label: "Calories",
          type: "number",
          nullable: true,
        },
        {
          key: "nutrition.protein_g",
          label: "Protein",
          type: "number",
          nullable: true,
        },
      ],
      {
        name: "Apple",
        category: "fruit",
        "nutrition.calories": "52",
        "nutrition.protein_g": "",
      },
    );

    expect(result.error).toBeNull();
    expect(result.payload).toEqual({
      name: "Apple",
      category: "fruit",
      nutrition: { calories: 52, protein_g: null },
    });
  });

  it("rejects zero serving quantities and negative nutrients", () => {
    expect(
      buildFoodUpdatePayload(
        [{ key: "default_serving_size", label: "Serving", type: "number" }],
        { default_serving_size: "0" },
      ),
    ).toMatchObject({
      payload: null,
      error: "Serving must be greater than zero.",
    });

    expect(
      buildFoodUpdatePayload(
        [
          {
            key: "nutrition.iron_mg",
            label: "Iron",
            type: "number",
            nullable: true,
          },
        ],
        { "nutrition.iron_mg": "-1" },
      ),
    ).toMatchObject({ payload: null, error: "Iron must be non-negative." });
  });

  it("allows explicit zero nutrient values and requires non-nullable numeric fields", () => {
    expect(
      buildFoodUpdatePayload(
        [
          {
            key: "nutrition.fat_g",
            label: "Fat",
            type: "number",
            nullable: true,
          },
        ],
        { "nutrition.fat_g": "0" },
      ).payload,
    ).toEqual({ nutrition: { fat_g: 0 } });

    expect(
      buildFoodUpdatePayload(
        [{ key: "default_serving_size", label: "Serving", type: "number" }],
        { default_serving_size: "" },
      ).error,
    ).toBe("Serving is required.");
  });
});
