"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import MealDialog from "@/components/dashboard/MealDialog";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MealEntry, MealType, Food } from "@/types/index";
import {
  createMealApi,
  deleteMealItemApi,
  listFoodsApi,
  listMealsApi,
  updateMealItemApi,
} from "@/lib/api";

const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

const MEAL_CONFIG: Record<MealType, { label: string; icon: string }> = {
  breakfast: { label: "Breakfast", icon: "☀" },
  lunch: { label: "Lunch", icon: "◈" },
  dinner: { label: "Dinner", icon: "☽" },
  snack: { label: "Snack", icon: "●" },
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

function mapAllMeals(data: any[]): {
  entries: MealEntry[];
  mealIdByItemId: Map<string, string>;
} {
  const entries: MealEntry[] = [];
  const mealIdByItemId = new Map<string, string>();

  for (const meal of data) {
    const mealId = meal.id;
    const mealType = (meal.meal_type || "breakfast") as MealType;
    const date = meal.meal_date;
    const items = meal.items || [];
    for (const item of items) {
      const itemId = item.id;
      mealIdByItemId.set(itemId, mealId);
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
      });
    }
  }
  return { entries, mealIdByItemId };
}

export default function MealHistory() {
  const [entries, setEntries] = useState<MealEntry[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [mealIdByItemId, setMealIdByItemId] = useState<Map<string, string>>(
    new Map(),
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MealEntry | null>(null);
  const [previewEntry, setPreviewEntry] = useState<MealEntry | null>(null);
const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const PAGE_SIZE = 50;

  const fetchMealsPage = useCallback(async (targetPage: number, append: boolean) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError("");
    try {
      const [mealsResponse, foodList] = await Promise.all([
        listMealsApi({ page: String(targetPage), page_size: String(PAGE_SIZE) }),
        listFoodsApi({ page_size: String(PAGE_SIZE) }),
      ]);
      const { entries: mapped, mealIdByItemId } = mapAllMeals(
        mealsResponse.results,
      );
      setEntries((prev) => (append ? [...prev, ...mapped] : mapped));
      setMealIdByItemId(mealIdByItemId);
      setFoods(foodList.results);
      setHasMore(!!mealsResponse.next);
      setPage(targetPage);
    } catch (err) {
      setError((err as Error).message || "Failed to load meal history.");
      setEntries([]);
      setFoods([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  const refetch = useCallback(() => fetchMealsPage(1, false), [fetchMealsPage]);

  const loadMore = useCallback(() => {
    fetchMealsPage(page + 1, true);
  }, [fetchMealsPage, page]);

  useEffect(() => {
    fetchMealsPage(1, false);
  }, [fetchMealsPage]);

  const grouped = useMemo(() => {
    return entries.reduce<Record<string, Record<MealType, MealEntry[]>>>(
      (acc, entry) => {
        if (!acc[entry.date]) {
          acc[entry.date] = { breakfast: [], lunch: [], dinner: [], snack: [] };
        }
        acc[entry.date][entry.mealType].push(entry);
        return acc;
      },
      {},
    );
  }, [entries]);

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const totalCalories = entries.reduce((sum, e) => sum + e.calories, 0);

  const openAddDialog = () => {
    setEditingEntry(null);
    setPreviewEntry(null);
    setDialogOpen(true);
  };

  const handleEdit = (entry: MealEntry) => {
    setEditingEntry(entry);
    setDialogOpen(true);
  };

  const handlePreview = (entry: MealEntry) => {
    setPreviewEntry(entry);
    setDialogOpen(true);
  };

  const handleSave = async (entryData: Omit<MealEntry, "id">) => {
    const body = {
      food_id: entryData.foodId,
      quantity: entryData.quantity,
      serving_unit: String(entryData.servingSize),
    };

    try {
      if (editingEntry) {
        const mealId = mealIdByItemId.get(editingEntry.id);
        if (!mealId) {
          throw new Error("Unable to update: meal reference missing.");
        }
        await updateMealItemApi(mealId, editingEntry.id, body);
      } else {
        await createMealApi({
          meal_date: entryData.date,
          meal_type: entryData.mealType,
          items: [body],
        });
      }
      await refetch();
    } catch (err) {
      throw new Error((err as Error).message || "Failed to save meal.");
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !window.confirm("Remove this item from the meal? This cannot be undone.")
    ) {
      return;
    }
    const mealId = mealIdByItemId.get(id);
    if (!mealId) {
      setError("Unable to delete: meal reference missing.");
      return;
    }
    try {
      await deleteMealItemApi(mealId, id);
      await refetch();
    } catch (err) {
      setError((err as Error).message || "Failed to remove meal item.");
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      actions={
        <Button
          onClick={openAddDialog}
          className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-medium text-text-inverse hover:bg-brand-blue-dark"
        >
          <Plus size={15} className="mr-1.5" />
          Log a meal
        </Button>
      }
    >
      {error && (
        <div className="mb-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
          {error}
        </div>
      )}
      <Link
        href="/nutrition"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-blue hover:underline mb-4"
      >
        <ChevronLeft size={14} /> Back to today
      </Link>

      <section className="rounded-xl border border-border bg-card shadow-sm">
        <div className="p-6">
          <div className="flex items-baseline justify-between mb-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold tracking-tight text-text-deep">
                Meal History
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                All logged meals organized by day
              </p>
            </div>
            <Badge className="rounded-full bg-brand-blue-soft text-brand-blue-dark px-3 py-1 text-xs font-semibold">
              {totalCalories.toLocaleString()} kcal total
            </Badge>
          </div>

          <div className="divide-y divide-border-soft">
            {sortedDates.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                <h3 className="font-serif text-xl font-semibold text-text-deep">
                  No meal history yet
                </h3>
                <p className="mt-2 max-w-xs text-sm text-text-muted">
                  Start logging meals to see your history here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sortedDates.map((date) => {
                  const meals = grouped[date];
                  const dateEntries = MEAL_TYPES.flatMap((type) => meals[type]);
                  const dateTotal = dateEntries.reduce(
                    (sum, entry) => sum + entry.calories,
                    0,
                  );
                  const formattedDate = new Date(
                    `${date}T00:00:00`,
                  ).toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  });

                  return (
                    <div key={date} className="overflow-hidden">
                      <div className="flex items-center justify-between gap-3 bg-section px-5 py-3">
                        <div>
                          <h4 className="text-sm font-semibold text-text-deep" suppressHydrationWarning>
                            {formattedDate}
                          </h4>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {dateEntries.length} food entries
                          </p>
                        </div>
                        <Badge className="bg-brand-blue-soft text-brand-blue-dark px-3 py-1 text-xs font-semibold">
                          {dateTotal.toLocaleString()} kcal
                        </Badge>
                      </div>
                      <div className="px-4 sm:px-5">
                        {MEAL_TYPES.map((mealType) => {
                          const mealEntries = meals[mealType];
                          if (!mealEntries.length) return null;
                          const config = MEAL_CONFIG[mealType];
                          const mealTotal = mealEntries.reduce(
                            (sum, entry) => sum + entry.calories,
                            0,
                          );
                          return (
                            <div
                              key={mealType}
                              className="border-b border-border-soft py-3 last:border-0"
                            >
                              <div className="mb-2 flex items-center gap-2">
                                <span
                                  className="flex size-8 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue-dark text-sm"
                                >
                                  {config.icon}
                                </span>
                                <div>
                                  <h5 className="text-sm font-semibold text-text-deep">
                                    {config.label}
                                  </h5>
                                </div>
                                <div className="ml-auto text-xs font-semibold text-text-muted">
                                  {mealTotal} kcal
                                </div>
                              </div>
                              <div className="ml-2 space-y-1 sm:ml-10">
                                {mealEntries.map((entry) => {
                                  return (
                                    <div
                                      key={entry.id}
                                      className="group flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-section"
                                    >
                                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue-dark">
                                        <Plus size={16} />
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium text-text-deep">
                                          {entry.foodName}
                                        </p>
                                        <p className="text-xs text-text-muted">
                                          {entry.quantity} {entry.servingUnit}
                                        </p>
                                      </div>
                                      <div className="shrink-0 text-right">
                                        <p className="text-sm font-semibold text-text-deep">
                                          {entry.calories} kcal
                                        </p>
                                      </div>
                                      <div className="flex items-center gap-0.5">
                                        <button
                                          type="button"
                                          onClick={() => handlePreview(entry)}
                                          aria-label="Preview meal entry"
                                          className="rounded-md p-2 text-text-light transition-colors hover:bg-brand-blue/10 hover:text-brand-blue"
                                        >
                                          <span>👁</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleEdit(entry)}
                                          aria-label="Edit food entry"
                                          className="rounded-md p-2 text-text-light transition-colors hover:bg-brand-blue/10 hover:text-brand-blue"
                                        >
                                          <span>✏</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDelete(entry.id)}
                                          aria-label="Delete food entry"
                                          className="rounded-md p-2 text-text-light transition-colors hover:bg-error-soft hover:text-error"
                                        >
                                          <span>🗑</span>
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {hasMore && (
        <div className="mt-6 flex justify-center">
          <Button
            type="button"
            variant="outline"
            disabled={loadingMore}
            onClick={loadMore}
            className="rounded-lg border border-border bg-input px-4 py-2 text-sm font-medium text-text-deep transition-colors hover:bg-section disabled:opacity-50 disabled:pointer-events-none"
          >
            {loadingMore ? "Loading..." : "Load more"}
          </Button>
        </div>
      )}

      <MealDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setEditingEntry(null);
            setPreviewEntry(null);
          }
        }}
        foods={foods}
        onSave={handleSave}
        editingEntry={editingEntry}
        viewEntry={previewEntry}
      />
    </PageContainer>
  );
}
