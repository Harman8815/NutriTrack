import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  apiCache,
  clearApiCache,
  createMealApi,
  getDailySummaryApi,
  getFoodApi,
  getFoodFavoriteApi,
  listFoodsApi,
  loginApi,
  removeFoodImageApi,
  setFoodFavoriteApi,
  setTokens,
  clearTokens,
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

describe("API cache layer", () => {
  beforeEach(() => {
    clearApiCache();
    if (typeof window !== "undefined") {
      localStorage.removeItem("health_access_token");
      localStorage.removeItem("health_refresh_token");
    }
  });

  it("deduplicates concurrent identical GET requests into one fetch", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        jsonResponse({
          success: true,
          data: [],
          meta: {
            pagination: {
              count: 0,
              page: 1,
              page_size: 20,
              total_pages: 0,
              next: null,
              previous: null,
            },
          },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const [a, b] = await Promise.all([listFoodsApi(), listFoodsApi()]);
    expect(a).toEqual({ results: [], count: 0, next: null, previous: null });
    expect(b).toEqual(a);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("expires cache entries after the configured TTL", () => {
    vi.useFakeTimers();
    try {
      const now = Date.now();
      vi.setSystemTime(now);
      apiCache.set("ttl:key", "cached-value");
      expect(apiCache.get("ttl:key")).toBe("cached-value");
      vi.setSystemTime(now + 60_000 + 1);
      expect(apiCache.get("ttl:key")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("bounds cache size and evicts the oldest entries", () => {
    const total = 600;
    for (let i = 0; i < total; i++) {
      apiCache.set(`lru:key-${i}`, i);
    }
    expect(apiCache.size()).toBe(500);
    expect(apiCache.get("lru:key-0")).toBeNull();
    expect(apiCache.get(`lru:key-${total - 1}`)).toBe(total - 1);
  });

  it("invalidates related resources but not unrelated ones on mutation", async () => {
    const base = "http://localhost:8000/api/v1";
    apiCache.set(`anonymous:${base}/meals/`, [{ id: "m-1" }]);
    apiCache.set(
      `anonymous:${base}/dashboard/daily-summary/?date=2026-12-22`,
      { consumed: {} },
    );
    apiCache.set(`anonymous:${base}/foods/`, [{ id: "f-1" }]);

    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ success: true, data: { id: "m-2" } }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await createMealApi({
      meal_date: "2026-12-22",
      meal_type: "breakfast",
      items: [],
    });

    expect(apiCache.get(`anonymous:${base}/meals/`)).toBeNull();
    expect(
      apiCache.get(`anonymous:${base}/dashboard/daily-summary/?date=2026-12-22`),
    ).toBeNull();
    expect(apiCache.get(`anonymous:${base}/foods/`)).toEqual([{ id: "f-1" }]);
  });

  it("does not serve one user's cached data under another user's namespace", () => {
    clearApiCache();
    const base = "http://localhost:8000/api/v1";
    apiCache.set(
      `user:access-a:${base}/auth/me/`,
      { id: "user-a" },
    );
    expect(
      apiCache.get(`user:access-b:${base}/auth/me/`),
    ).toBeNull();
    expect(apiCache.get(`user:access-a:${base}/auth/me/`)).toEqual({
      id: "user-a",
    });
  });

  it("clears the cache on login and logout", async () => {
    const store: Record<string, string> = {};
    const fakeStorage = {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
    };
    const fakeWindow = {
      localStorage: fakeStorage,
      dispatchEvent: () => true,
    };
    Object.defineProperty(globalThis, "window", {
      value: fakeWindow,
      configurable: true,
    });
    Object.defineProperty(globalThis, "localStorage", {
      value: fakeStorage,
      configurable: true,
    });
    try {
      clearApiCache();
      apiCache.set("some:key", "value");
      expect(apiCache.size()).toBe(1);

      setTokens("access-a", "refresh-a");
      expect(apiCache.size()).toBe(0);

      apiCache.set("other:key", "value");
      expect(apiCache.size()).toBe(1);

      clearTokens();
      expect(apiCache.size()).toBe(0);
    } finally {
      delete (globalThis as any).window;
      delete (globalThis as any).localStorage;
    }
  });
});
