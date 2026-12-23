import { afterEach, describe, expect, it, vi } from "vitest";
import { clearApiCache, getDailySummaryApi, listFoodsApi, loginApi } from "./api";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  clearApiCache();
});

describe("API response handling", () => {
  it("unwraps authentication tokens from the standard envelope", async () => {
    const auth = {
      user: {
        id: "user-1",
        username: "demo",
        email: "demo@example.com",
        first_name: "Demo",
        last_name: "User",
      },
      tokens: { access: "access-token", refresh: "refresh-token" },
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({ success: true, data: auth }),
      ),
    );

    await expect(loginApi("demo@example.com", "password")).resolves.toMatchObject({
      user: { name: "Demo User", email: "demo@example.com" },
      tokens: auth.tokens,
    });
  });

  it("unwraps the standard envelope for daily nutrition summaries", async () => {
    const summary = {
      date: "2026-12-22",
      meal_count: 0,
      item_count: 0,
      consumed: {
        calories: 0,
        protein_g: 0,
        carbs_g: 0,
        fat_g: 0,
        has_missing_values: false,
        missing_fields: [],
      },
      targets: null,
      remaining: null,
      exceeded: null,
      bmi: null,
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({ success: true, data: summary }),
      ),
    );

    await expect(getDailySummaryApi("2026-12-22")).resolves.toEqual(summary);
  });

  it("maps paginated envelope metadata into the food-list response shape", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          success: true,
          data: [
            {
              id: "food-1",
              name: "Apple",
              category: { name: "Fruit" },
              default_serving_size: "100.00",
              default_serving_unit: "g",
              nutrition_summary: {
                calories: "52.00",
                protein_g: "0.30",
                carbs_g: "14.00",
                fat_g: "0.20",
              },
            },
          ],
          meta: {
            pagination: {
              count: 21,
              page: 1,
              page_size: 20,
              total_pages: 2,
              next: 2,
              previous: null,
            },
          },
        }),
      ),
    );

    await expect(listFoodsApi()).resolves.toMatchObject({
      count: 21,
      next: "2",
      previous: null,
      results: [
        {
          id: "food-1",
          name: "Apple",
          calories: 52,
          category: "Fruit",
        },
      ],
    });
  });

  it("preserves backend error messages from the standard error envelope", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse(
          {
            success: false,
            error: {
              code: "not_authenticated",
              message: "Authentication credentials were not provided.",
            },
          },
          401,
        ),
      ),
    );

    await expect(getDailySummaryApi("2026-12-22")).rejects.toThrow(
      "Authentication credentials were not provided.",
    );
  });
});
