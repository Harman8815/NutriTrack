"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelectedDate } from "@/components/providers/SelectedDateProvider";
import Image from "next/image";
import {
  CalendarDays,
  Flame,
  Leaf,
  Plus,
  Trash2,
  Utensils,
  Pencil,
  Copy,
  Clock,
} from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";
import {
  addMealItemApi,
  createMealApi,
  deleteMealItemApi,
  duplicateMealApi,
  getGoalsApi,
  getMealHistoryApi,
  listFoodsApi,
  updateMealItemApi,
} from "@/lib/api";
import { formatNumber, round2 } from "@/lib/utils";
import type { Food, MealEntry, MealType } from "@/types/index";
import MealDialog from "@/components/dashboard/MealDialog";
import { ContextPhoto } from "@/components/ui/ContextPhoto";

const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

interface LoggedMealEntry extends MealEntry {
  image: string;
  category: string;
}

const MEAL_CONFIG: Record<
  MealType,
  { label: string; icon: string; band: string; text: string; color: string }
> = {
  breakfast: {
    label: "Breakfast",
    icon: "☀",
    band: "bg-amber-50 border-amber-200/50 text-amber-900",
    text: "text-amber-800",
    color: "text-amber-600",
  },
  lunch: {
    label: "Lunch",
    icon: "◈",
    band: "bg-emerald-50 border-emerald-200/50 text-emerald-900",
    text: "text-emerald-800",
    color: "text-emerald-600",
  },
  dinner: {
    label: "Dinner",
    icon: "☽",
    band: "bg-indigo-50 border-indigo-200/50 text-indigo-900",
    text: "text-indigo-800",
    color: "text-indigo-600",
  },
  snack: {
    label: "Snacks",
    icon: "●",
    band: "bg-rose-50 border-rose-200/50 text-rose-900",
    text: "text-rose-800",
    color: "text-rose-600",
  },
};

function formatTime(raw: string | null | undefined): string {
  if (!raw) return "";
  try {
    const d = new Date(`1970-01-01T${raw}`);
    if (isNaN(d.getTime())) return raw;
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return raw;
  }
}

function mapMealHistory(data: any, foods: Food[]) {
  const entries: LoggedMealEntry[] = [];
  const mealIdByItemId = new Map<string, string>();
  const foodById = new Map<string, Food>(foods.map((f) => [f.id, f]));
  const meals = data.meals || [];
  for (const meal of meals) {
    const mealId = meal.id;
    const mealType = meal.meal_type as MealType;
    const date = meal.meal_date;
    const items = meal.items || [];
    for (const item of items) {
      const itemId = item.id;
      mealIdByItemId.set(itemId, mealId);
      const food = foodById.get(item.food_id);
      entries.push({
        id: itemId,
        foodId: item.food_id,
        foodName: item.food_name,
        quantity: Number(item.quantity ?? 1),
        servingSize: Number(item.quantity ?? 1),
        servingUnit: item.serving_unit,
        mealType,
        date,
        time: formatTime(meal.recorded_time),
        calories: Number((item.nutrition && item.nutrition.calories) ?? 0),
        image: food?.image ?? "",
        category: food?.category ?? "",
      });
    }
  }
  return { entries, mealIdByItemId };
}

function macrosFor(food: Food | null | undefined, quantity: number) {
  if (!food) return { protein: 0, carbs: 0, fat: 0 };
  const base = food.nutritionPerServing;
  const ratio = quantity / Math.max(food.servingSize, 1);
  return {
    protein: round2((base?.protein_g ?? 0) * ratio),
    carbs: round2((base?.carbs_g ?? 0) * ratio),
    fat: round2((base?.fat_g ?? 0) * ratio),
  };
}

export default function NutritionPage() {
  const { selectedDate } = useSelectedDate();
  const [entries, setEntries] = useState<LoggedMealEntry[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [mealIdByItemId, setMealIdByItemId] = useState<Map<string, string>>(
    new Map(),
  );
  const [goals, setGoals] = useState<{ calories: number; protein: number; carbs: number; fat: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const initialLoad = useRef(true);
  const [error, setError] = useState("");
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setToastOpen(true);
  }, []);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MealEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mealFilter, setMealFilter] = useState<MealType | "all">("all");

  const refetch = useCallback(async () => {
    const isInitial = initialLoad.current;
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      const [history, foodList, goalsData] = await Promise.all([
        getMealHistoryApi(selectedDate),
        listFoodsApi({ page_size: "100" }),
        getGoalsApi(),
      ]);
      const { entries: mapped, mealIdByItemId } = mapMealHistory(
        history,
        foodList.results,
      );
      setEntries(mapped);
      setMealIdByItemId(mealIdByItemId);
      setFoods(foodList.results);
      setGoals({
        calories: goalsData.calories || 0,
        protein: goalsData.protein || 0,
        carbs: goalsData.carbs || 0,
        fat: goalsData.fat || 0,
      });
    } catch (err: any) {
      setError(err.message || "Failed to load meals.");
      setEntries([]);
      setFoods([]);
      setGoals(null);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const handleAddEntry = useCallback(
    async (entryData: Omit<MealEntry, "id">) => {
      const date = entryData.date || selectedDate;
      const mealType = entryData.mealType;
      const body = {
        food_id: entryData.foodId,
        quantity: entryData.quantity,
        serving_unit: String(entryData.servingSize),
      };
      let mealId: string | null = null;
      for (const entry of entries) {
        if (entry.date === date && entry.mealType === mealType) {
          mealId = mealIdByItemId.get(entry.id) ?? null;
          break;
        }
      }
      try {
        if (mealId) {
          await addMealItemApi(mealId, body);
        } else {
          await createMealApi({
            meal_date: date,
            meal_type: mealType,
            items: [body],
          });
        }
        await refetch();
        showToast("Meal logged.");
      } catch (err: any) {
        setError(err.message || "Failed to log meal.");
        throw err;
      }
    },
    [entries, mealIdByItemId, refetch, selectedDate, showToast],
  );

  const handleUpdateEntry = useCallback(
    async (id: string, updates: Partial<Omit<MealEntry, "id">>) => {
      const mealId = mealIdByItemId.get(id);
      if (!mealId) {
        setError("Unable to update: meal reference missing.");
        return;
      }
      try {
        await updateMealItemApi(mealId, id, {
          food_id: updates.foodId ?? "",
          quantity: updates.quantity ?? 0,
          serving_unit: String(updates.servingSize ?? ""),
        });
        await refetch();
        showToast("Meal entry updated.");
      } catch (err: any) {
        setError(err.message || "Failed to update meal.");
        throw err;
      }
    },
    [mealIdByItemId, refetch, showToast],
  );

  const handleSaveEntry = useCallback(
    async (entry: Omit<MealEntry, "id">) => {
      if (editingEntry) {
        await handleUpdateEntry(editingEntry.id, {
          foodId: entry.foodId,
          quantity: entry.quantity,
          servingSize: entry.servingSize,
        });
      } else {
        await handleAddEntry(entry);
      }
    },
    [editingEntry, handleAddEntry, handleUpdateEntry],
  );

  const handleDeleteEntry = async (id: string) => {
    const mealId = mealIdByItemId.get(id);
    if (!mealId) {
      setError("Unable to delete: meal reference missing.");
      return;
    }
    try {
      await deleteMealItemApi(mealId, id);
      await refetch();
      showToast("Meal entry removed.");
    } catch (err: any) {
      setError(err.message || "Failed to remove meal item.");
    }
  };

  const handleDuplicateEntry = useCallback(
    async (itemId: string) => {
      const mealId = mealIdByItemId.get(itemId);
      if (!mealId) return;
      try {
        await duplicateMealApi(mealId, selectedDate);
        await refetch();
        showToast("Meal duplicated.");
      } catch (err: any) {
        setError(err.message || "Failed to duplicate meal.");
      }
    },
    [mealIdByItemId, refetch, selectedDate, showToast],
  );

  const todayEntries = entries.filter((e) => e.date === selectedDate);
  const grouped = useMemo(() => {
    return MEAL_TYPES.reduce<Record<MealType, LoggedMealEntry[]>>(
      (acc, type) => {
        acc[type] = todayEntries.filter((e) => e.mealType === type);
        return acc;
      },
      { breakfast: [], lunch: [], dinner: [], snack: [] },
    );
  }, [todayEntries]);

  const totalCalories = useMemo(
    () => todayEntries.reduce((sum, e) => sum + e.calories, 0),
    [todayEntries],
  );

  const foodsById = useMemo(() => {
    return new Map<string, Food>(foods.map((f) => [f.id, f]));
  }, [foods]);

  const totalMacros = useMemo(() => {
    return todayEntries.reduce(
      (acc, entry) => {
        const food = foodsById.get(entry.foodId);
        const m = macrosFor(food, entry.quantity);
        acc.protein += m.protein;
        acc.carbs += m.carbs;
        acc.fat += m.fat;
        return acc;
      },
      { protein: 0, carbs: 0, fat: 0 },
    );
  }, [todayEntries, foodsById]);

  const progressPct = (consumed: number, goal: number) => {
    if (!goal || goal <= 0) return 0;
    return Math.min(100, Math.round((consumed / goal) * 100));
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
          <div className="grid gap-4 md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-56 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {error && (
        <div className="mb-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
          {error}
        </div>
      )}

      {/* Hero — image-driven meal journal */}
      <Reveal>
        <section className="relative isolate overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <ContextPhoto
            src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1600&auto=format&fit=crop&q=85"
            alt="Fresh healthy meal"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 -z-[5] bg-gradient-to-r from-card via-card/90 to-card/60" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-6 sm:p-8">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-chart-teal tracking-tight uppercase">
                <Leaf size={14} /> Your nutrition journal
              </div>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-text-deep sm:text-4xl">
                Daily Meal Log
              </h2>
              <p className="mt-1 max-w-md text-sm text-text-muted">
                Every meal matters. Track what you eat and build healthier
                everyday habits.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={() => {
                  setEditingEntry(null);
                  setDialogOpen(true);
                }}
                className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-medium text-text-inverse hover:bg-brand-blue-dark"
              >
                <Plus size={15} className="mr-1.5" /> Add a meal
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="flex items-center gap-1.5 rounded-lg border border-brand-blue/10 bg-brand-blue-soft/50 px-3 py-1.5 text-xs font-semibold text-brand-blue-dark">
                <Flame size={14} />
                <span>{totalCalories.toLocaleString()} kcal today</span>
              </Badge>
              <Badge
                className="rounded-lg border border-border bg-input px-3 py-1.5 text-xs font-medium text-text-muted"
              >
                {todayEntries.length} entries
              </Badge>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Search + filter toolbar */}
      <Reveal delayMs={80}>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <CalendarDays
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search meals..."
              className="w-full rounded-lg border border-border bg-input pl-10 pr-3 py-2 text-sm text-text-deep placeholder:text-text-light outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
            />
          </div>
          <div className="flex gap-1">
            {MEAL_TYPES.map((type) => {
              const active = mealFilter === type;
              const config = MEAL_CONFIG[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    setMealFilter(mealFilter === type ? "all" : type)
                  }
                  aria-pressed={active}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${active
                    ? `${config.band} ${config.text}`
                    : "border border-border bg-input text-text-muted hover:bg-section"
                    }`}
                >
                  <span aria-hidden>{config.icon}</span>{" "}
                  {config.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMealFilter("all")}
              aria-pressed={mealFilter === "all"}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${mealFilter === "all"
                ? "bg-brand-blue text-text-inverse"
                : "border border-border bg-input text-text-muted hover:bg-section"
                }`}
            >
              All meals
            </button>
          </div>
        </div>
      </Reveal>

      {/* Daily summary — 4-column grid with progress */}
      <Reveal delayMs={120}>
        <section className="mt-5 grid gap-3 md:grid-cols-4">
          {[
            {
              label: "Calories",
              value: totalCalories.toLocaleString(),
              unit: "kcal",
              icon: <Flame size={15} className="text-chart-orange" />,
              consumed: totalCalories,
              goal: goals?.calories || 0,
              color: "chart-orange",
            },
            {
              label: "Protein",
              value: formatNumber(totalMacros.protein),
              unit: "g",
              icon: <Leaf size={15} className="text-brand-blue" />,
              consumed: totalMacros.protein,
              goal: goals?.protein || 0,
              color: "chart-teal",
            },
            {
              label: "Carbs",
              value: formatNumber(totalMacros.carbs),
              unit: "g",
              icon: <Leaf size={15} className="text-chart-cyan" />,
              consumed: totalMacros.carbs,
              goal: goals?.carbs || 0,
              color: "chart-cyan",
            },
            {
              label: "Fat",
              value: formatNumber(totalMacros.fat),
              unit: "g",
              icon: <Utensils size={15} className="text-chart-purple" />,
              consumed: totalMacros.fat,
              goal: goals?.fat || 0,
              color: "chart-purple",
            },
          ].map((item) => {
            const pct = progressPct(item.consumed, item.goal);
            return (
              <div
                key={item.label}
                className="rounded-xl border border-border bg-card p-4 elevate"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-[11px] font-medium text-text-muted tracking-tight uppercase">
                      {item.label}
                    </p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <p className="tabular-nums text-3xl font-bold tracking-tight text-text-deep">
                        {item.value}
                      </p>
                      <p className="text-xs font-medium text-text-muted">
                        {item.unit}
                      </p>
                    </div>
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-section">
                    {item.icon}
                  </div>
                </div>
                {item.goal > 0 ? (
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-section">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${
                        item.color === "chart-orange"
                          ? "bg-chart-orange"
                          : item.color === "chart-teal"
                            ? "bg-chart-teal"
                            : item.color === "chart-cyan"
                              ? "bg-chart-cyan"
                              : "bg-chart-purple"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </section>
      </Reveal>

      {/* Meal sections */}
      <Reveal delayMs={160}>
        <div className="mt-5 space-y-5">
          {MEAL_TYPES.map((type) => {
            const config = MEAL_CONFIG[type];
            const mealEntries = grouped[type];
            const visible = mealEntries.filter((e) => {
              if (mealFilter !== "all" && e.mealType !== mealFilter) return false;
              if (searchQuery) {
                return e.foodName.toLowerCase().includes(searchQuery.toLowerCase());
              }
              return true;
            });
            const visibleTotal = visible.reduce((s, e) => s + e.calories, 0);

            return (
              <section
                key={type}
                className="meal-band overflow-hidden"
              >
                <div className="meal-band__header">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${config.band} ${config.text}`}>
                      <span aria-hidden>{config.icon}</span>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-text-deep">
                        {config.label}
                      </h3>
                      <p className="text-[11px] text-text-muted">
                        {visible.length} items · {visibleTotal} kcal
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingEntry(null);
                      setDialogOpen(true);
                    }}
                  >
                    <Plus size={14} className="mr-1" /> Add food
                  </Button>
                </div>
                {visible.length === 0 ? (
                  <div className="py-8 rounded-lg border border-dashed border-border-soft bg-section flex flex-col items-center justify-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-blue-soft text-brand-blue">
                      <Plus size={11} />
                    </div>
                    <p className="text-xs font-medium text-text-deep">
                      No {config.label.toLowerCase()} logged yet
                    </p>
                    <p className="mt-0.5 text-[10px] text-text-muted">
                      Tap &quot;Add food&quot; to log your first {config.label.toLowerCase()}.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 p-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
                    {visible.map((entry) => {
                      const food = foodsById.get(entry.foodId);
                      const m = macrosFor(food, entry.quantity);
                      return (
                        <div
                          key={entry.id}
                          className="elevate food-card group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-border-soft bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                        >
                          <div className="food-card__media relative">
                            {entry.image ? (
                              <Image
                                src={entry.image}
                                alt={entry.foodName}
                                fill
                                className="object-cover"
                                sizes="(max-width: 768px) 100vw, 320px"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center bg-brand-blue-soft text-brand-blue">
                                <span className="text-3xl" aria-hidden>
                                  {food?.icon ?? "🍽"}
                                </span>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent/10 to-black/20" />
                            <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/50 px-2 text-[10px] font-semibold text-white">
                                <Clock size={10} />
                              </span>
                              <span className="text-xs font-medium text-white">
                                {entry.time}
                              </span>
                            </div>
                          </div>
                          <div className="p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-text-deep">
                                  {entry.foodName}
                                </p>
                                <p className="mt-0.5 text-[11px] text-text-muted">
                                  {entry.quantity} {entry.servingUnit}{entry.category ? ` · ${entry.category}` : ''}
                                </p>
                                <div className="mt-2 flex gap-1">
                                  {[
                                    { label: "P", value: m.protein, color: "text-brand-blue", dot: "bg-brand-blue" },
                                    { label: "C", value: m.carbs, color: "text-chart-cyan", dot: "bg-chart-cyan" },
                                    { label: "F", value: m.fat, color: "text-chart-purple", dot: "bg-chart-purple" },
                                  ].map((macro) => (
                                    <span
                                      key={macro.label}
                                      className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${macro.color} ${macro.dot}-soft`}
                                    >
                                      <span
                                        className="h-1.5 w-1.5 rounded-full"
                                        aria-hidden
                                      />
                                      {macro.label} {formatNumber(macro.value)}g
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="tabular-nums text-lg font-bold text-text-deep">
                                  {entry.calories} kcal
                                </p>
                              </div>
                            </div>
                            <div className="mt-auto flex items-center justify-between gap-2 border-t border-border-soft pt-3">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Edit food entry"
                                onClick={() => {
                                  setEditingEntry(entry);
                                  setDialogOpen(true);
                                }}
                                className="hover:bg-brand-blue-soft hover:text-brand-blue-dark"
                              >
                                <Pencil size={13} />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Duplicate entry"
                                onClick={() => handleDuplicateEntry(entry.id)}
                                className="hover:bg-section hover:text-text-deep"
                              >
                                <Copy size={13} />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Delete food entry"
                                onClick={() => handleDeleteEntry(entry.id)}
                                className="hover:bg-error-soft hover:text-error"
                              >
                                <Trash2 size={13} />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </Reveal>

      <Toast
        open={toastOpen}
        message={toastMessage || "Meal entry updated."}
        onClose={() => setToastOpen(false)}
      />
      {dialogOpen && (
        <MealDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          foods={foods}
          onSave={handleSaveEntry}
          editingEntry={editingEntry}
        />
      )}
    </PageContainer>
  );
}
