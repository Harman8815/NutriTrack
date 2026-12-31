import type {
  Food,
  FoodNutritionProfile,
  FoodNutritionValues,
  MealEntry,
  MealType,
  NutritionGoals,
  User,
  UserProfile,
} from "@/types/index";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api/v1";

const TOKEN_KEY = "health_access_token";
const REFRESH_KEY = "health_refresh_token";
export const AUTH_STATE_CHANGE_EVENT = "health-auth-state-change";

function notifyAuthStateChange(): void {
  window.dispatchEvent(new Event(AUTH_STATE_CHANGE_EVENT));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeApiResponse(response: unknown): unknown {
  if (!isRecord(response)) return response;

  if (response.success === false && isRecord(response.error)) {
    return {
      message:
        typeof response.error.message === "string"
          ? response.error.message
          : "Request failed",
      code: response.error.code,
      details: response.error.details,
    };
  }

  if (response.success !== true || !("data" in response)) return response;

  const pagination =
    isRecord(response.meta) && isRecord(response.meta.pagination)
      ? response.meta.pagination
      : null;
  if (Array.isArray(response.data) && pagination) {
    return {
      results: response.data,
      count: pagination.count,
      next: pagination.next == null ? null : String(pagination.next),
      previous:
        pagination.previous == null ? null : String(pagination.previous),
    };
  }

  const unwrapped = response.data;
  if (isRecord(unwrapped) && typeof response.message === "string") {
    return { ...unwrapped, message: response.message };
  }
  return unwrapped;
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setTokens(access: string, refresh: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
  apiCache.clear();
  notifyAuthStateChange();
}

export function clearTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  apiCache.clear();
  notifyAuthStateChange();
}

export function isAuthenticated(): boolean {
  return getAccessToken() !== null;
}

// Bounded, user-scoped, TTL cache for GET API responses (shared across the
// page lifetime). Keys are namespaced by the current access token so cache
// entries can never leak across login/logout or account switching.
interface CacheEntry {
  data: unknown;
  expiry: number;
}

interface CacheConfig {
  ttlMs: number;
  maxSize: number;
}

const DEFAULT_CACHE_TTL_MS = 60 * 1000;
const DEFAULT_CACHE_MAX_SIZE = 500;

class ApiCache {
  private map = new Map<string, CacheEntry>();
  private readonly ttlMs: number;
  private readonly maxSize: number;

  constructor(config: CacheConfig) {
    this.ttlMs = config.ttlMs;
    this.maxSize = config.maxSize;
  }

  get<T>(key: string): T | null {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiry) {
      this.map.delete(key);
      return null;
    }
    // Mark as recently used (LRU eviction order via delete + re-set).
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.data as T;
  }

  set(key: string, data: unknown): void {
    if (this.map.has(key)) {
      this.map.delete(key);
    } else if (this.map.size >= this.maxSize) {
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) this.map.delete(oldest);
    }
    this.map.set(key, { data, expiry: Date.now() + this.ttlMs });
  }

  delete(key: string): boolean {
    return this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }

  size(): number {
    return this.map.size;
  }

  invalidateByPredicate(predicate: (key: string) => boolean): void {
    for (const key of this.map.keys()) {
      if (predicate(key)) this.map.delete(key);
    }
  }
}

export const apiCache = new ApiCache({
  ttlMs: DEFAULT_CACHE_TTL_MS,
  maxSize: DEFAULT_CACHE_MAX_SIZE,
});

export function clearApiCache(): void {
  apiCache.clear();
}

function cacheKey(url: string): string {
  const token = getAccessToken();
  const ns = token ? `user:${token}` : "anonymous";
  return `${ns}:${url}`;
}

// Map mutation endpoints to the resource prefixes whose cached entries must be
// invalidated when they change. Keeps invalidation resource-scoped instead of
// wiping the whole /api/v1 prefix.
function relatedResourcePaths(url: string): string[] {
  const base = url.split("?")[0];
  let path = base;
  if (path.startsWith(API_BASE_URL)) path = path.slice(API_BASE_URL.length);
  const segments = path.split("/").filter(Boolean);
  const resource = segments[0];
  switch (resource) {
    case "foods":
      return ["/foods/"];
    case "meals":
      return ["/meals/", "/dashboard/daily-summary/"];
    case "profile":
      return ["/profile/"];
    case "goals":
      return ["/goals/"];
    case "metrics":
      return ["/metrics/"];
    case "dashboard":
      return ["/dashboard/daily-summary/"];
    case "auth":
      return segments.includes("me") ? ["/profile/", "/auth/me/"] : [];
    default:
      return [];
  }
}

function invalidateCacheFor(url: string): void {
  const resources = relatedResourcePaths(url);
  if (resources.length === 0) return;
  apiCache.invalidateByPredicate((key) => {
    const colon = key.indexOf(":");
    const rest = colon === -1 ? key : key.slice(colon + 1);
    return resources.some((r) => rest.includes(r));
  });
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh =
    typeof window !== "undefined" ? localStorage.getItem(REFRESH_KEY) : null;
  if (!refresh) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return null;
    const data = normalizeApiResponse(await res.json());
    if (isRecord(data) && typeof data.access === "string") {
      const access = data.access;
      localStorage.setItem(TOKEN_KEY, access);
      return access;
    }
    return null;
  } catch {
    return null;
  }
}

// In-flight request deduplication. Keyed by method, URL, and request body so
// overlapping effects never issue duplicate network calls. Entries are removed
// when the request settles so errors/cancellations never poison the map.
interface PendingRequest {
  promise: Promise<{ ok: boolean; status: number; data: any }>;
}
const PENDING_REQUESTS = new Map<string, PendingRequest>();

function dedupKey(method: string, url: string, body: unknown): string {
  const bodyPart = body == null ? "" : JSON.stringify(body);
  return `${method}:${url}:${bodyPart}`;
}

function attachAbortListener(
  controller: AbortController,
  signal: AbortSignal | null | undefined,
): (() => void) | undefined {
  if (!signal) return undefined;
  if (signal.aborted) {
    controller.abort();
    return undefined;
  }
  const onAbort = () => controller.abort();
  signal.addEventListener("abort", onAbort, { once: true });
  return () => signal.removeEventListener("abort", onAbort);
}

async function request(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<{ ok: boolean; status: number; data: any }> {
  const url = String(input);
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;
  const isGet = (init.method || "GET").toUpperCase() === "GET";
  const shouldCache = isGet && init.cache !== "no-store";
  const method = (init.method || "GET").toUpperCase();

  const body = isFormData ? undefined : init.body;
  const key = shouldCache ? cacheKey(url) : dedupKey(method, url, body);

  const pending = PENDING_REQUESTS.get(key);
  if (pending) return pending.promise;

  const controller = new AbortController();
  const removeSignalListener = attachAbortListener(controller, init.signal);

  const promise = (async () => {
    try {
      if (shouldCache) {
        const cached = apiCache.get(key);
        if (cached !== null) {
          return { ok: true, status: 200, data: cached };
        }
      }

      const headers: Record<string, string> = {};
      if (!isFormData) headers["Content-Type"] = "application/json";
      const token = getAccessToken();
      if (token) headers.Authorization = `Bearer ${token}`;
      const mergedHeaders = {
        ...headers,
        ...(init.headers as Record<string, string>),
      };

      const res = await fetch(url, {
        ...init,
        headers: mergedHeaders,
        signal: controller.signal,
      });

      const data = await readResponseData(res);

      if (res.status === 401 && token) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          mergedHeaders.Authorization = `Bearer ${refreshed}`;
          const retry = await fetch(url, {
            ...init,
            headers: mergedHeaders,
            signal: controller.signal,
          });
          return {
            ok: retry.ok,
            status: retry.status,
            data: await readResponseData(retry),
          };
        }
        clearTokens();
        return { ok: false, status: 401, data };
      }

      if (shouldCache && res.ok) apiCache.set(key, data);
      if (!isGet && res.ok) invalidateCacheFor(url);

      return { ok: res.ok, status: res.status, data };
    } finally {
      PENDING_REQUESTS.delete(key);
      removeSignalListener?.();
    }
  })();

  PENDING_REQUESTS.set(key, { promise });
  return promise;
}

async function readResponseData(response: Response): Promise<any> {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) return null;

  try {
    return normalizeApiResponse(await response.json());
  } catch {
    return null;
  }
}

function get(path: string, init?: RequestInit) {
  return request(`${API_BASE_URL}${path}`, { ...init, method: "GET" });
}

function post(path: string, body: any, init?: RequestInit) {
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;
  return request(`${API_BASE_URL}${path}`, {
    ...init,
    method: "POST",
    body: isFormData ? body : JSON.stringify(body),
  });
}

function patch(path: string, body: any, init?: RequestInit) {
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;
  return request(`${API_BASE_URL}${path}`, {
    ...init,
    method: "PATCH",
    body: isFormData ? body : JSON.stringify(body),
  });
}

function del(path: string, init?: RequestInit) {
  return request(`${API_BASE_URL}${path}`, { ...init, method: "DELETE" });
}

function foodIcon(name: string, category: string | null | undefined): string {
  const n = (name || "").toLowerCase();
  const c = (category || "").toLowerCase();
  const fruit = ["apple", "banana", "avocado", "strawberry", "fruit", "berry"];
  const protein = [
    "chicken",
    "salmon",
    "egg",
    "almond",
    "protein",
    "beef",
    "fish",
    "meat",
  ];
  const grain = ["rice", "oat", "quinoa", "grain", "bread", "pasta"];
  const dairy = ["yogurt", "milk", "cheese", "dairy"];
  const vegetable = ["broccoli", "spinach", "vegetable", "carrot", "kale"];

  for (const key of fruit) {
    if (n.includes(key) || c.includes(key)) return "🍎";
  }
  for (const key of protein) {
    if (n.includes(key) || c.includes(key)) return "🍗";
  }
  for (const key of grain) {
    if (n.includes(key) || c.includes(key)) return "🍚";
  }
  for (const key of dairy) {
    if (n.includes(key) || c.includes(key)) return "🥛";
  }
  for (const key of vegetable) {
    if (n.includes(key) || c.includes(key)) return "🥦";
  }
  return "🍽";
}

function mapBackendFood(food: any): Food {
  const nutrition =
    food.nutrition_summary ||
    food.nutrition_per_serving ||
    food.nutrition ||
    {};
  const mapNutrition = (values: any): FoodNutritionValues => {
    const fields = [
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
    ] as const;
    const mapped = {} as FoodNutritionValues;
    for (const field of fields) {
      mapped[field] = values?.[field] == null ? null : Number(values[field]);
    }
    return mapped;
  };

  const detailNutrition = food.nutrition
    ? ({
        ...mapNutrition(food.nutrition),
        serving_quantity: Number(food.nutrition.serving_quantity),
        serving_unit: food.nutrition.serving_unit,
      } satisfies FoodNutritionProfile)
    : null;
  return {
    id: food.id,
    name: food.name,
    fullname: food.fullname,
    servingSize: Number(food.default_serving_size ?? 100),
    servingUnit: food.default_serving_unit ?? "g",
    gramEquivalent:
      food.gram_equivalent == null ? null : Number(food.gram_equivalent),
    mlEquivalent:
      food.ml_equivalent == null ? null : Number(food.ml_equivalent),
    calories: Number(nutrition.calories ?? 0),
    protein: Number(nutrition.protein_g ?? 0),
    carbs: Number(nutrition.carbs_g ?? 0),
    fat: Number(nutrition.fat_g ?? 0),
    category: food.category?.name ?? "Other",
    brand: food.brand ?? null,
    cuisine: food.cuisine ?? "",
    dietaryType: food.dietary_type ?? "",
    source: food.source ?? "verified",
    isFavorite: Boolean(food.is_favorite),
    icon: foodIcon(food.name, food.category?.name),
    description: food.description ?? "",
    image: food.image ?? "",
    bestEnjoyed: food.best_enjoyed ?? "",
    categorySlug: food.category?.slug ?? "",
    nutrition: detailNutrition,
    nutritionPer100g: food.nutrition_per_100g
      ? mapNutrition(food.nutrition_per_100g)
      : undefined,
    nutritionPerServing: food.nutrition_per_serving
      ? mapNutrition(food.nutrition_per_serving)
      : undefined,
    supportedUnits: food.supported_units ?? [],
  };
}

export interface AuthResponse {
  user: User;
  tokens: { access: string; refresh: string };
}

interface BackendAuthUser {
  id: string;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  date_joined?: string;
}

interface BackendAuthPayload {
  user?: BackendAuthUser;
  tokens?: { access?: string; refresh?: string };
}

function unwrapApiData<T>(response: unknown): T {
  if (response !== null && typeof response === "object" && "data" in response) {
    return (response as { data: T }).data;
  }
  return response as T;
}

function parseAuthResponse(response: unknown): AuthResponse {
  const payload = unwrapApiData<BackendAuthPayload>(response);
  const backendUser = payload?.user;
  const access = payload?.tokens?.access;
  const refresh = payload?.tokens?.refresh;

  if (
    !backendUser ||
    typeof access !== "string" ||
    typeof refresh !== "string"
  ) {
    throw new Error(
      "The server returned an incomplete authentication response.",
    );
  }

  const name = [backendUser.first_name, backendUser.last_name]
    .filter(Boolean)
    .join(" ");

  return {
    user: {
      id: backendUser.id,
      name: name || backendUser.username,
      email: backendUser.email,
      createdAt: backendUser.date_joined ?? "",
    },
    tokens: { access, refresh },
  };
}

export async function loginApi(
  emailOrUsername: string,
  password: string,
): Promise<AuthResponse> {
  const res = await post("/auth/login/", {
    email: emailOrUsername,
    password,
  });
  if (!res.ok) {
    throw new Error(
      res.data?.error?.message || res.data?.message || "Login failed",
    );
  }
  const { user, tokens } = parseAuthResponse(res.data);
  setTokens(tokens.access, tokens.refresh);
  return { user, tokens };
}

export async function registerApi(body: {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
}): Promise<AuthResponse> {
  const res = await post("/auth/register/", body);
  if (!res.ok) {
    throw new Error(
      res.data?.error?.message || res.data?.message || "Registration failed",
    );
  }
  const { user, tokens } = parseAuthResponse(res.data);
  setTokens(tokens.access, tokens.refresh);
  return { user, tokens };
}

export async function logoutApi(): Promise<void> {
  const refresh =
    typeof window !== "undefined" ? localStorage.getItem(REFRESH_KEY) : null;
  if (refresh) {
    try {
      await post("/auth/logout/", { refresh });
    } catch {
      // ignore logout failures; always clear local tokens
    }
  }
  clearTokens();
}

export async function getCurrentUserApi(): Promise<User> {
  const res = await get("/auth/me/");
  if (!res.ok) {
    throw new Error(
      res.data?.error?.message || res.data?.message || "Failed to load user",
    );
  }
  const data = unwrapApiData<BackendAuthUser>(res.data);
  const first = data.first_name ?? "";
  const last = data.last_name ?? "";
  return {
    id: data.id,
    name: (first + " " + last).trim() || data.username,
    email: data.email,
    createdAt: data.date_joined ?? "",
  };
}

export async function updateCurrentUserApi(body: {
  first_name?: string;
  last_name?: string;
  email?: string;
}): Promise<User> {
  const res = await patch("/auth/me/", body);
  if (!res.ok) throw new Error(res.data?.message || "Failed to update user");
  const data = res.data as {
    id: string;
    username: string;
    email: string;
    first_name?: string;
    last_name?: string;
    date_joined?: string;
  };
  const first = data.first_name ?? "";
  const last = data.last_name ?? "";
  return {
    id: data.id,
    name: (first + " " + last).trim() || data.username,
    email: data.email,
    createdAt: data.date_joined ?? "",
  };
}

export interface ListFoodResponse {
  results: any[];
  count: number;
  next: string | null;
  previous: string | null;
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next: string | null;
  previous: string | null;
}

interface BackendMealItem {
  id: string;
  food_id: string;
  food_name: string;
  quantity: string | number;
  serving_unit: string;
  nutrition?: {
    calories: number | null;
  };
}

export interface BackendMealRecord {
  id: string;
  meal_date: string;
  meal_type: MealType;
  recorded_time: string | null;
  notes: string;
  items: BackendMealItem[];
  created_at: string;
  updated_at: string;
}

export async function listFoodsApi(
  params?: {
    search?: string;
    category?: string;
    cuisine?: string;
    dietary_type?: string;
    source?: string;
    high_protein?: string;
    low_calorie?: string;
    favorites?: string;
    sort?: string;
    page?: string;
    page_size?: string;
  },
  init?: RequestInit,
): Promise<ListFoodResponse> {
  const qs = new URLSearchParams();
  if (params?.search) qs.set("search", params.search);
  if (params?.category) qs.set("category", params.category);
  if (params?.cuisine) qs.set("cuisine", params.cuisine);
  if (params?.dietary_type) qs.set("dietary_type", params.dietary_type);
  if (params?.source) qs.set("source", params.source);
  if (params?.high_protein) qs.set("high_protein", params.high_protein);
  if (params?.low_calorie) qs.set("low_calorie", params.low_calorie);
  if (params?.favorites) qs.set("favorites", params.favorites);
  if (params?.sort) qs.set("sort", params.sort);
  if (params?.page) qs.set("page", params.page);
  if (params?.page_size) qs.set("page_size", params.page_size);
  const res = await get(`/foods/?${qs.toString()}`, init);
  if (!res.ok) throw new Error(res.data?.message || "Failed to load foods");
  const payload = res.data as {
    results: any[];
    count: number;
    next: string | null;
    previous: string | null;
  };
  return {
    results: payload.results.map(mapBackendFood),
    count: payload.count,
    next: payload.next,
    previous: payload.previous,
  };
}

export async function getFoodApi(identifier: string): Promise<Food> {
  const res = await get(`/foods/${encodeURIComponent(identifier)}/`);
  if (!res.ok) throw new Error(res.data?.message || "Food not found");
  return mapBackendFood(res.data);
}

export interface UpdateFoodBody {
  name?: string;
  brand?: string | null;
  category?: string;
  cuisine?: string;
  dietary_type?: "" | "vegetarian" | "vegan" | "non_vegetarian";
  description?: string;
  best_enjoyed?: string;
  default_serving_size?: number;
  default_serving_unit?: string;
  gram_equivalent?: number | null;
  ml_equivalent?: number | null;
  nutrition?: Partial<FoodNutritionProfile>;
}

export async function updateFoodApi(
  identifier: string,
  body: UpdateFoodBody,
): Promise<Food> {
  const res = await patch(
    `/foods/${encodeURIComponent(identifier)}/edit/`,
    body,
  );
  if (!res.ok) throw new Error(res.data?.message || "Failed to update food");
  return mapBackendFood(res.data);
}

export async function updateFoodImageApi(
  identifier: string,
  source: File | string,
): Promise<{ image: string }> {
  const form = new FormData();
  if (source instanceof File) form.append("image", source);
  else form.append("image_url", source);
  const res = await post(
    `/foods/${encodeURIComponent(identifier)}/image/`,
    form,
  );
  if (!res.ok) throw new Error(res.data?.message || "Failed to update image");
  return res.data as { image: string };
}

export async function removeFoodImageApi(
  identifier: string,
): Promise<{ image: string }> {
  const res = await del(`/foods/${encodeURIComponent(identifier)}/image/`);
  if (!res.ok) throw new Error(res.data?.message || "Failed to remove image");
  return res.data as { image: string };
}

export interface ListCategoryResponse {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export async function listCategoriesApi(): Promise<ListCategoryResponse[]> {
  const res = await get("/foods/categories/");
  if (!res.ok)
    throw new Error(res.data?.message || "Failed to load categories");
  return res.data as ListCategoryResponse[];
}

export interface MealHistoryResponse {
  date: string;
  meals: MealEntry[];
  daily_totals: {
    calories: number | null;
    protein_g: number | null;
    carbs_g: number | null;
    fat_g: number | null;
    has_missing_values: boolean;
    missing_fields: string[];
  };
}

export async function getMealHistoryApi(
  date: string,
): Promise<MealHistoryResponse> {
  const res = await get(`/meals/daily/?date=${encodeURIComponent(date)}`);
  if (!res.ok)
    throw new Error(res.data?.message || "Failed to load meal history");
  return res.data as MealHistoryResponse;
}

export async function listMealsApi(params?: {
  page?: string;
  page_size?: string;
}): Promise<PaginatedResponse<BackendMealRecord>> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", params.page);
  if (params?.page_size) qs.set("page_size", params.page_size);
  const res = await get(`/meals/?${qs.toString()}`);
  if (!res.ok) throw new Error(res.data?.message || "Failed to load meals");
  const payload = res.data as {
    results: BackendMealRecord[];
    count: number;
    next: string | null;
    previous: string | null;
  };
  return {
    results: payload.results,
    count: payload.count,
    next: payload.next,
    previous: payload.previous,
  };
}

export interface CreateMealBody {
  meal_date: string;
  meal_type: MealType;
  recorded_time?: string | null;
  notes?: string;
  items: {
    food_id: string;
    quantity: number;
    serving_unit: string;
  }[];
}

export async function createMealApi(body: CreateMealBody): Promise<MealEntry> {
  const res = await post("/meals/", body);
  if (!res.ok) throw new Error(res.data?.message || "Failed to create meal");
  return res.data as MealEntry;
}

export interface UpdateMealBody {
  meal_date?: string;
  meal_type?: MealType;
  recorded_time?: string | null;
  notes?: string;
  items?: {
    id?: string;
    food_id: string;
    quantity: number;
    serving_unit: string;
  }[];
}

export async function updateMealApi(
  mealId: string,
  body: UpdateMealBody,
): Promise<MealEntry> {
  const res = await patch(`/meals/${encodeURIComponent(mealId)}/`, body);
  if (!res.ok) throw new Error(res.data?.message || "Failed to update meal");
  return res.data as MealEntry;
}

export async function setFoodFavoriteApi(
  identifier: string,
  favorite: boolean,
): Promise<{ is_favorite: boolean }> {
  const res = favorite
    ? await request(
        `${API_BASE_URL}/foods/${encodeURIComponent(identifier)}/favorite/`,
        { method: "PUT" },
      )
    : await del(`/foods/${encodeURIComponent(identifier)}/favorite/`);
  if (!res.ok)
    throw new Error(res.data?.message || "Failed to update favorite");
  return res.data as { is_favorite: boolean };
}

export async function getFoodFavoriteApi(
  identifier: string,
): Promise<{ is_favorite: boolean }> {
  const res = await request(
    `${API_BASE_URL}/foods/${encodeURIComponent(identifier)}/favorite/`,
    { method: "GET", cache: "no-store" },
  );
  if (!res.ok)
    throw new Error(res.data?.message || "Failed to load favorite state");
  return res.data as { is_favorite: boolean };
}

export async function duplicateMealApi(
  mealId: string,
  mealDate?: string,
): Promise<BackendMealRecord> {
  const res = await post(
    `/meals/${encodeURIComponent(mealId)}/duplicate/`,
    mealDate ? { meal_date: mealDate } : {},
  );
  if (!res.ok) throw new Error(res.data?.message || "Failed to duplicate meal");
  return res.data as BackendMealRecord;
}

export async function copyDayMealsApi(
  sourceDate: string,
  targetDate: string,
): Promise<{ copied_meals: number }> {
  const res = await post("/meals/copy-day/", {
    source_date: sourceDate,
    target_date: targetDate,
  });
  if (!res.ok) throw new Error(res.data?.message || "Failed to copy day meals");
  return res.data as { copied_meals: number };
}

export async function deleteMealApi(mealId: string): Promise<void> {
  const res = await del(`/meals/${encodeURIComponent(mealId)}/`);
  if (!res.ok) throw new Error(res.data?.message || "Failed to delete meal");
}

export async function addMealItemApi(
  mealId: string,
  body: { food_id: string; quantity: number; serving_unit: string },
): Promise<MealEntry> {
  const res = await post(`/meals/${encodeURIComponent(mealId)}/items/`, body);
  if (!res.ok) throw new Error(res.data?.message || "Failed to add meal item");
  return res.data as MealEntry;
}

export async function updateMealItemApi(
  mealId: string,
  itemId: string,
  body: { food_id?: string; quantity?: number; serving_unit?: string },
): Promise<MealEntry> {
  const res = await patch(
    `/meals/${encodeURIComponent(mealId)}/items/${encodeURIComponent(itemId)}/`,
    body,
  );
  if (!res.ok)
    throw new Error(res.data?.message || "Failed to update meal item");
  return res.data as MealEntry;
}

export async function deleteMealItemApi(
  mealId: string,
  itemId: string,
): Promise<MealEntry> {
  const res = await del(
    `/meals/${encodeURIComponent(mealId)}/items/${encodeURIComponent(itemId)}/`,
  );
  if (!res.ok)
    throw new Error(res.data?.message || "Failed to remove meal item");
  return res.data as MealEntry;
}

type ProfileResponse = {
  id?: string;
  height_cm?: number | null;
  weight_kg?: number | null;
  age?: number | null;
  activity_level?: string;
  date_of_birth?: string | null;
  location?: string;
  bio?: string;
  target_weight_kg?: number | null;
  dietary_preferences?: string[];
  allergies?: string[];
  avatar_url?: string | null;
};

function mapProfileResponse(data: ProfileResponse): UserProfile {
  return {
    id: data.id ?? "",
    name: "",
    email: "",
    height: data.height_cm ?? 0,
    weight: data.weight_kg ?? 0,
    age: data.age ?? 0,
    activityLevel: (data.activity_level ??
      "sedentary") as UserProfile["activityLevel"],
    dateOfBirth: data.date_of_birth ?? undefined,
    location: data.location ?? "",
    bio: data.bio ?? "",
    targetWeight: data.target_weight_kg ?? 0,
    dietaryPreferences: data.dietary_preferences ?? [],
    allergies: data.allergies ?? [],
    avatar_url: data.avatar_url ?? undefined,
  };
}

export async function getProfileApi(): Promise<UserProfile> {
  const res = await get("/profile/");
  if (!res.ok) throw new Error(res.data?.message || "Failed to load profile");
  return mapProfileResponse(res.data as ProfileResponse);
}

export async function updateProfileApi(
  body: Partial<UserProfile>,
): Promise<UserProfile> {
  const res = await patch("/profile/", {
    height_cm: body.height,
    weight_kg: body.weight,
    age: body.age,
    activity_level: body.activityLevel,
    date_of_birth: body.dateOfBirth,
    location: body.location,
    bio: body.bio,
    target_weight_kg: body.targetWeight,
    dietary_preferences: body.dietaryPreferences,
    allergies: body.allergies,
  });
  if (!res.ok) throw new Error(res.data?.message || "Failed to update profile");
  return mapProfileResponse(res.data as ProfileResponse);
}

export async function removeProfileImageApi(): Promise<UserProfile> {
  const res = await del("/profile/image/");
  if (!res.ok) throw new Error(res.data?.message || "Failed to remove avatar");
  return mapProfileResponse(res.data as ProfileResponse);
}

export async function updateProfileImageApi(
  body: FormData | { image_url: string },
): Promise<UserProfile> {
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;
  const res = await patch("/profile/image/", body, {
    headers: isFormData ? {} : { "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(res.data?.message || "Failed to update avatar");
  return mapProfileResponse(res.data as ProfileResponse);
}

export async function getGoalsApi(): Promise<NutritionGoals> {
  const res = await get("/goals/");
  if (!res.ok) throw new Error(res.data?.message || "Failed to load goals");
  const data = res.data as {
    daily_calories: number | null;
    protein_g: number | null;
    carbs_g: number | null;
    fat_g: number | null;
  };
  return {
    id: "",
    userId: "",
    calories: data.daily_calories ?? 0,
    protein: data.protein_g ?? 0,
    carbs: data.carbs_g ?? 0,
    fat: data.fat_g ?? 0,
  };
}

export async function updateGoalsApi(
  body: Partial<NutritionGoals>,
): Promise<NutritionGoals> {
  const res = await patch("/goals/", {
    daily_calories: body.calories,
    protein_g: body.protein,
    carbs_g: body.carbs,
    fat_g: body.fat,
  });
  if (!res.ok) throw new Error(res.data?.message || "Failed to update goals");
  const data = res.data as {
    daily_calories: number | null;
    protein_g: number | null;
    carbs_g: number | null;
    fat_g: number | null;
  };
  return {
    id: "",
    userId: "",
    calories: data.daily_calories ?? 0,
    protein: data.protein_g ?? 0,
    carbs: data.carbs_g ?? 0,
    fat: data.fat_g ?? 0,
  };
}

export interface DailySummaryResponse {
  date: string;
  meal_count: number;
  item_count: number;
  consumed: {
    calories: number | null;
    protein_g: number | null;
    carbs_g: number | null;
    fat_g: number | null;
    has_missing_values: boolean;
    missing_fields: string[];
  };
  targets: {
    daily_calories: number | null;
    protein_g: number | null;
    carbs_g: number | null;
    fat_g: number | null;
  } | null;
  remaining: {
    calories: number | null;
    protein_g: number | null;
    carbs_g: number | null;
    fat_g: number | null;
  } | null;
  exceeded: {
    calories: number | null;
    protein_g: number | null;
    carbs_g: number | null;
    fat_g: number | null;
  } | null;
  bmi: {
    value: number;
    category: string;
    height_cm: number;
    weight_kg: number;
    unit: string;
  } | null;
}

export async function getDailySummaryApi(
  date: string,
): Promise<DailySummaryResponse> {
  const res = await get(
    `/dashboard/daily-summary/?date=${encodeURIComponent(date)}`,
  );
  if (!res.ok)
    throw new Error(res.data?.message || "Failed to load daily summary");
  if (!res.data?.consumed || typeof res.data.consumed !== "object") {
    throw new Error(
      "The server returned a daily summary without consumed nutrition.",
    );
  }
  return res.data as DailySummaryResponse;
}

export interface SeedResponse {
  created: number;
  message: string;
  created_counts: {
    categories: number;
    foods: number;
    meals: number;
    meal_items: number;
    metrics: number;
  };
  days: number;
  from_date: string;
  through_date: string;
  foods: number;
}

export async function seedDevelopmentDataApi(): Promise<SeedResponse> {
  const res = await post("/dev/seed/", {});
  if (!res.ok) throw new Error(res.data?.message || "Seed failed");
  return res.data as SeedResponse;
}

export interface HealthMetricEntry {
  id: string;
  type: "weight" | "water" | "activity";
  value: number;
  unit: string;
  date: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export async function listMetricsApi(params?: {
  type?: string;
  date?: string;
  page?: string;
  page_size?: string;
}): Promise<PaginatedResponse<HealthMetricEntry>> {
  const qs = new URLSearchParams();
  if (params?.type) qs.set("type", params.type);
  if (params?.date) qs.set("date", params.date);
  if (params?.page) qs.set("page", params.page);
  if (params?.page_size) qs.set("page_size", params.page_size);
  const res = await get(`/metrics/?${qs.toString()}`);
  if (!res.ok) throw new Error(res.data?.message || "Failed to load metrics");
  const payload = res.data as {
    results: HealthMetricEntry[];
    count: number;
    next: string | null;
    previous: string | null;
  };
  return {
    results: payload.results,
    count: payload.count,
    next: payload.next,
    previous: payload.previous,
  };
}

export async function createMetricApi(body: {
  type: string;
  value: number;
  unit: string;
  date: string;
  notes?: string;
}): Promise<HealthMetricEntry> {
  const res = await post("/metrics/", body);
  if (!res.ok) throw new Error(res.data?.message || "Failed to record metric");
  return res.data as HealthMetricEntry;
}

export async function updateMetricApi(
  id: string,
  body: { value?: number; unit?: string; date?: string; notes?: string },
): Promise<HealthMetricEntry> {
  const res = await patch(`/metrics/${encodeURIComponent(id)}/`, body);
  if (!res.ok) throw new Error(res.data?.message || "Failed to update metric");
  return res.data as HealthMetricEntry;
}

export async function deleteMetricApi(id: string): Promise<void> {
  const res = await del(`/metrics/${encodeURIComponent(id)}/`);
  if (!res.ok) throw new Error(res.data?.message || "Failed to delete metric");
}
