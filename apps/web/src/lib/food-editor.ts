import type { UpdateFoodBody } from "@/lib/api";

export interface FoodEditorField {
  key: string;
  label: string;
  type?: "text" | "number" | "textarea" | "select";
  unit?: string;
  step?: string;
  nullable?: boolean;
  options?: { label: string; value: string }[];
}

export function buildFoodUpdatePayload(
  fields: FoodEditorField[],
  values: Record<string, string>,
): { payload: UpdateFoodBody | null; error: string | null } {
  const payload: Record<string, unknown> = {};
  const nutrition: Record<string, string | number | null> = {};

  for (const field of fields) {
    const value = values[field.key] ?? "";
    if (field.type === "number") {
      if (value.trim() === "") {
        if (field.nullable) {
          if (field.key.startsWith("nutrition.")) {
            nutrition[field.key.slice("nutrition.".length)] = null;
          } else {
            payload[field.key] = null;
          }
        } else {
          return { payload: null, error: `${field.label} is required.` };
        }
        continue;
      }

      const parsed = Number(value);
      const allowsZero =
        field.nullable &&
        field.key.startsWith("nutrition.") &&
        !field.key.endsWith("serving_quantity");
      const minimum = allowsZero ? 0 : 0.01;
      if (!Number.isFinite(parsed) || parsed < minimum) {
        return {
          payload: null,
          error: `${field.label} must be ${allowsZero ? "non-negative" : "greater than zero"}.`,
        };
      }
      if (field.key.startsWith("nutrition.")) {
        nutrition[field.key.slice("nutrition.".length)] = parsed;
      } else {
        payload[field.key] = parsed;
      }
    } else if (field.key.startsWith("nutrition.")) {
      nutrition[field.key.slice("nutrition.".length)] = value;
    } else {
      payload[field.key] = value;
    }
  }

  if (Object.keys(nutrition).length) payload.nutrition = nutrition;
  return { payload: payload as UpdateFoodBody, error: null };
}
