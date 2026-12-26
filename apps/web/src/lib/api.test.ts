import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearApiCache,
  getDailySummaryApi,
  getFoodApi,
  getFoodFavoriteApi,
  listFoodsApi,
  loginApi,
  removeFoodImageApi,
  setFoodFavoriteApi,
  updateFoodImageApi,
  updateFoodApi,
} from "./api";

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
      vi.fn().mockResolvedValue(jsonResponse({ success: true, data: auth })),
    );

    await expect(
      loginApi("demo@example.com", "password"),
    ).resolves.toMatchObject({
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
      vi.fn().mockResolvedValue(jsonResponse({ success: true, data: summary })),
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

  it("maps nullable detail nutrition and scaled serving values without inventing zeroes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        jsonResponse({
          success: true,
          data: {
            id: "food-1",
            name: "Apple",
            fullname: "apple",
            category: { name: "Fruit", slug: "fruit" },
            default_serving_size: "1.00",
            default_serving_unit: "piece",
            supported_units: ["piece", "g"],
            nutrition: {
              serving_quantity: "100.00",
              serving_unit: "g",
              calories: "52.00",
              protein_g: null,
              carbs_g: "14.00",
              fat_g: "0.20",
            },
            nutrition_per_100g: { calories: "52.00", protein_g: null },
            nutrition_per_serving: { calories: "94.64", protein_g: null },
          },
        }),
      ),
    );

    await expect(getFoodApi("apple")).resolves.toMatchObject({
      categorySlug: "fruit",
      calories: 94.64,
      nutrition: {
        serving_quantity: 100,
        protein_g: null,
      },
      nutritionPer100g: { calories: 52, protein_g: null },
    });
  });

  it("sends nested food nutrition updates to the edit endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        success: true,
        data: {
          id: "food-1",
          name: "Apple",
          fullname: "apple",
          default_serving_size: "100.00",
          default_serving_unit: "g",
          nutrition: { calories: "53.00", protein_g: null },
          nutrition_per_serving: { calories: "53.00" },
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await updateFoodApi("apple", {
      nutrition: { calories: 53, protein_g: null },
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/foods/apple/edit/"),
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({
          nutrition: { calories: 53, protein_g: null },
        }),
      }),
    );
  });

  it("uses PUT to create a food favorite", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        jsonResponse({ success: true, data: { is_favorite: true } }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(setFoodFavoriteApi("apple", true)).resolves.toEqual({
      is_favorite: true,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/foods/apple/favorite/"),
      expect.objectContaining({ method: "PUT" }),
    );
  });

  it("submits a remote image URL as multipart form data and removes saved images", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({
          success: true,
          data: { image: "/media/foods/apple.webp" },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ success: true, data: { image: "" } }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      updateFoodImageApi("apple", "https://images.example/apple.png"),
    ).resolves.toEqual({ image: "/media/foods/apple.webp" });
    const uploadOptions = fetchMock.mock.calls[0][1] as RequestInit;
    expect(uploadOptions.method).toBe("POST");
    expect(uploadOptions.body).toBeInstanceOf(FormData);
    expect((uploadOptions.body as FormData).get("image_url")).toBe(
      "https://images.example/apple.png",
    );

    await expect(removeFoodImageApi("apple")).resolves.toEqual({ image: "" });
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: "DELETE" });
  });

  it("does not cache favorite state across users or mutations", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ success: true, data: { is_favorite: false } }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ success: true, data: { is_favorite: true } }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(getFoodFavoriteApi("apple")).resolves.toEqual({
      is_favorite: false,
    });
    await expect(getFoodFavoriteApi("apple")).resolves.toEqual({
      is_favorite: true,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
