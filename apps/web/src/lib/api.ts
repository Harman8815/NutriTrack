import type {
  Food,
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

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setTokens(access: string, refresh: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function isAuthenticated(): boolean {
  return getAccessToken() !== null;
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
    const data = await res.json();
    const access = (data.data as { access?: string })?.access;
    if (access) {
      localStorage.setItem(TOKEN_KEY, access);
    }
    return access ?? null;
  } catch {
    return null;
  }
}

async function request(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<{ ok: boolean; status: number; data: any }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  const token = getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(input, { ...init, headers });

  let data: any = null;
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }

  if (res.status === 401 && token) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers.Authorization = `Bearer ${refreshed}`;
      const retry = await fetch(input, { ...init, headers });
      let retryData: any = null;
      const retryContentType = retry.headers.get("content-type") || "";
      if (retryContentType.includes("application/json")) {
        try {
          retryData = await retry.json();
        } catch {
          retryData = null;
        }
      }
      return { ok: retry.ok, status: retry.status, data: retryData };
    }
    clearTokens();
    return { ok: false, status: 401, data };
  }

  return { ok: res.ok, status: res.status, data };
}

function get<T = any>(path: string, init?: RequestInit) {
  return request(`${API_BASE_URL}${path}`, { ...init, method: "GET" });
}

function post<T = any>(path: string, body: any, init?: RequestInit) {
  return request(`${API_BASE_URL}${path}`, {
    ...init,
    method: "POST",
    body: JSON.stringify(body),
  });
}

function patch<T = any>(path: string, body: any, init?: RequestInit) {
  return request(`${API_BASE_URL}${path}`, {
    ...init,
    method: "PATCH",
    body: JSON.stringify(body),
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
  const nutrition = food.nutrition_summary || food.nutrition || {};
  return {
    id: food.id,
    name: food.name,
    servingSize: Number(food.default_serving_size ?? 100),
    servingUnit: food.default_serving_unit ?? "g",
    calories: Number(nutrition.calories ?? 0),
    protein: Number(nutrition.protein_g ?? 0),
    carbs: Number(nutrition.carbs_g ?? 0),
    fat: Number(nutrition.fat_g ?? 0),
    category: food.category?.name ?? "Other",
    icon: foodIcon(food.name, food.category?.name),
    description: food.description ?? "",
  };
}

export interface AuthResponse {
  user: User;
  tokens: { access: string; refresh: string };
}

export async function loginApi(
  emailOrUsername: string,
  password: string,
): Promise<AuthResponse> {
  const res = await post("/auth/login/", {
    email: emailOrUsername,
    password,
  });
  if (!res.ok) throw new Error(res.data?.message || "Login failed");
  const { user, tokens } = res.data;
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
  if (!res.ok) throw new Error(res.data?.message || "Registration failed");
  const { user, tokens } = res.data;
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
  if (!res.ok) throw new Error(res.data?.message || "Failed to load user");
  const data = res.data.user as {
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

export async function updateCurrentUserApi(body: {
  first_name?: string;
  last_name?: string;
  email?: string;
}): Promise<User> {
  const res = await patch("/auth/me/", body);
  if (!res.ok) throw new Error(res.data?.message || "Failed to update user");
  const data = res.data.user as {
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
  results: Food[];
  count: number;
  next: string | null;
  previous: string | null;
}

export async function listFoodsApi(params?: {
  search?: string;
  category?: string;
  page?: string;
  page_size?: string;
}): Promise<ListFoodResponse> {
  const qs = new URLSearchParams();
  if (params?.search) qs.set("search", params.search);
  if (params?.category) qs.set("category", params.category);
  if (params?.page) qs.set("page", params.page);
  if (params?.page_size) qs.set("page_size", params.page_size);
  const res = await get(`/foods/?${qs.toString()}`);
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

export async function getFoodApi(id: string): Promise<Food> {
  const res = await get(`/foods/${encodeURIComponent(id)}/`);
  if (!res.ok) throw new Error(res.data?.message || "Food not found");
  return mapBackendFood(res.data);
}

export interface ListCategoryResponse {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export async function listCategoriesApi(): Promise<ListCategoryResponse[]> {
  const res = await get("/foods/categories/");
  if (!res.ok) throw new Error(res.data?.message || "Failed to load categories");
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

export async function getMealHistoryApi(date: string): Promise<MealHistoryResponse> {
  const res = await get(`/meals/daily/?date=${encodeURIComponent(date)}`);
  if (!res.ok) throw new Error(res.data?.message || "Failed to load meal history");
  return res.data as MealHistoryResponse;
}

export async function listMealsApi(): Promise<any[]> {
  const res = await get("/meals/");
  if (!res.ok) throw new Error(res.data?.message || "Failed to load meals");
  return res.data as any[];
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

export async function deleteMealApi(mealId: string): Promise<void> {
  const res = await del(`/meals/${encodeURIComponent(mealId)}/`);
  if (!res.ok) throw new Error(res.data?.message || "Failed to delete meal");
}

export async function addMealItemApi(
  mealId: string,
  body: { food_id: string; quantity: number; serving_unit: string },
): Promise<MealEntry> {
  const res = await post(
    `/meals/${encodeURIComponent(mealId)}/items/`,
    body,
  );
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

export async function getProfileApi(): Promise<UserProfile> {
  const res = await get("/profile/");
  if (!res.ok) throw new Error(res.data?.message || "Failed to load profile");
  const data = res.data as {
    id: string;
    height_cm?: number | null;
    weight_kg?: number | null;
    age?: number | null;
    activity_level?: string;
  };
  return {
    id: data.id,
    name: "",
    email: "",
    height: data.height_cm ?? 0,
    weight: data.weight_kg ?? 0,
    age: data.age ?? 0,
    activityLevel: (data.activity_level ?? "sedentary") as UserProfile["activityLevel"],
  };
}

export async function updateProfileApi(body: Partial<UserProfile>): Promise<UserProfile> {
  const res = await patch("/profile/", {
    height_cm: body.height,
    weight_kg: body.weight,
    age: body.age,
    activity_level: body.activityLevel,
  });
  if (!res.ok) throw new Error(res.data?.message || "Failed to update profile");
  const data = res.data as {
    id: string;
    height_cm?: number | null;
    weight_kg?: number | null;
    age?: number | null;
    activity_level?: string;
  };
  return {
    id: data.id,
    name: "",
    email: "",
    height: data.height_cm ?? 0,
    weight: data.weight_kg ?? 0,
    age: data.age ?? 0,
    activityLevel: (data.activity_level ?? "sedentary") as UserProfile["activityLevel"],
  };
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

export async function updateGoalsApi(body: Partial<NutritionGoals>): Promise<NutritionGoals> {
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

export async function getDailySummaryApi(date: string): Promise<DailySummaryResponse> {
  const res = await get(`/dashboard/daily-summary/?date=${encodeURIComponent(date)}`);
  if (!res.ok) throw new Error(res.data?.message || "Failed to load daily summary");
  return res.data as DailySummaryResponse;
}

export interface SeedResponse {
  created: number;
  message: string;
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
}): Promise<HealthMetricEntry[]> {
  const qs = new URLSearchParams();
  if (params?.type) qs.set("type", params.type);
  if (params?.date) qs.set("date", params.date);
  const res = await get(`/metrics/?${qs.toString()}`);
  if (!res.ok) throw new Error(res.data?.message || "Failed to load metrics");
  return res.data as HealthMetricEntry[];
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
