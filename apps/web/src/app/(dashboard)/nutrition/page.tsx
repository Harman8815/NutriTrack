"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PageContainer from "@/components/layout/PageContainer";
import MealLog from "@/components/dashboard/MealLog";
import { Skeleton } from "@/components/ui/skeleton";
import { Food, MealEntry, MealType } from "@/types/index";
import {
  addMealItemApi,
  copyDayMealsApi,
  createMealApi,
  duplicateMealApi,
  deleteMealItemApi,
  getMealHistoryApi,
  listFoodsApi,
  updateMealItemApi,
} from "@/lib/api";

const TODAY = new Date().toISOString().slice(0, 10);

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

function mapMealHistory(data: any): {
  entries: MealEntry[];
  mealIdByItemId: Map<string, string>;
} {
  const entries: MealEntry[] = [];
  const mealIdByItemId = new Map<string, string>();

  const meals = data.meals || [];
  for (const meal of meals) {
    const mealId = meal.id;
    const mealType = meal.meal_type as MealType;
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

export default function Nutrition() {
  const [entries, setEntries] = useState<MealEntry[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [mealIdByItemId, setMealIdByItemId] = useState<Map<string, string>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copyTargetDate, setCopyTargetDate] = useState(TODAY);
  const searchParams = useSearchParams();
  const selectedDate = searchParams.get("date") || TODAY;

  const refetch = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [history, foodList] = await Promise.all([
        getMealHistoryApi(selectedDate),
        listFoodsApi({ page_size: "100" }),
      ]);
      const { entries: mapped, mealIdByItemId } = mapMealHistory(history);
      setEntries(mapped);
      setMealIdByItemId(mealIdByItemId);
      setFoods(foodList.results);
    } catch (err: any) {
      setError(err.message || "Failed to load meals.");
      setEntries([]);
      setFoods([]);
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

      // Find an existing meal for this date + type to append to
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
      } catch (err: any) {
        setError(err.message || "Failed to log meal.");
      }
    },
    [entries, mealIdByItemId, refetch, selectedDate],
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
      } catch (err: any) {
        setError(err.message || "Failed to update meal.");
      }
    },
    [mealIdByItemId, refetch],
  );

  const handleDeleteEntry = useCallback(
    async (id: string) => {
      const mealId = mealIdByItemId.get(id);
      if (!mealId) {
        setError("Unable to delete: meal reference missing.");
        return;
      }
      if (
        !window.confirm(
          "Remove this item from the meal? This cannot be undone.",
        )
      ) {
        return;
      }
      try {
        await deleteMealItemApi(mealId, id);
        await refetch();
      } catch (err: any) {
        setError(err.message || "Failed to remove meal item.");
      }
    },
    [mealIdByItemId, refetch],
  );

  const handleDuplicateEntry = useCallback(
    async (itemId: string) => {
      const mealId = mealIdByItemId.get(itemId);
      if (!mealId) {
        setError("Unable to duplicate: meal reference missing.");
        return;
      }
      try {
        await duplicateMealApi(mealId, copyTargetDate);
        await refetch();
      } catch (err: any) {
        setError(err.message || "Failed to duplicate meal.");
      }
    },
    [copyTargetDate, mealIdByItemId, refetch],
  );

  const handleCopyDay = useCallback(async () => {
    if (!copyTargetDate) {
      setError("Choose a target date before copying meals.");
      return;
    }
    try {
      await copyDayMealsApi(TODAY, copyTargetDate);
      await refetch();
    } catch (err: any) {
      setError(err.message || "Failed to copy today's meals.");
    }
  }, [copyTargetDate, refetch]);

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {error && (
        <div className="mb-4 rounded-lg border border-[#C46A4A]/35 bg-[#F9EDE8] px-4 py-3 text-sm text-[#8F3F24]">
          {error}
        </div>
      )}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-lg font-semibold text-[#1C1F1D]">Daily Meal Log</h1>
      </div>
      <MealLog
        entries={entries}
        foods={foods}
        onAddEntry={handleAddEntry}
        onUpdateEntry={handleUpdateEntry}
        onDeleteEntry={handleDeleteEntry}
        onDuplicateEntry={handleDuplicateEntry}
        onCopyDay={handleCopyDay}
        copyTargetDate={copyTargetDate}
        onCopyTargetDateChange={setCopyTargetDate}
      />
    </PageContainer>
  );
}
