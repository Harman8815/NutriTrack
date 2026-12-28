"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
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
  ArrowRight,
} from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { Field } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  addMealItemApi,
  copyDayMealsApi,
  createMealApi,
  deleteMealItemApi,
  duplicateMealApi,
  getMealHistoryApi,
  listFoodsApi,
  updateMealItemApi,
} from "@/lib/api";
import { MealEntry, MealType, Food } from "@/types/index";
import MealDialog from "@/components/dashboard/MealDialog";
import { Reveal } from "@/components/ui/reveal";
import { ContextPhoto } from "@/components/ui/ContextPhoto";
const TODAY = new Date().toISOString().slice(0, 10);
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
export default function NutritionPage() {
  const [entries, setEntries] = useState<MealEntry[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [mealIdByItemId, setMealIdByItemId] = useState<Map<string, string>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setToastOpen(true);
  }, []);
  const [copyTargetDate, setCopyTargetDate] = useState(TODAY);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MealEntry | null>(null);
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
        await duplicateMealApi(mealId, copyTargetDate);
        await refetch();
        showToast("Meal duplicated.");
      } catch (err: any) {
        setError(err.message || "Failed to duplicate meal.");
      }
    },
    [copyTargetDate, mealIdByItemId, refetch, showToast],
  );
  const handleCopyDay = useCallback(async () => {
    if (!copyTargetDate) {
      setError("Choose a target date before copying meals.");
      return;
    }
    try {
      await copyDayMealsApi(selectedDate, copyTargetDate);
      await refetch();
      showToast("Meals copied to target date.");
    } catch (err: any) {
      setError(err.message || "Failed to copy today's meals.");
    }
  }, [copyTargetDate, selectedDate, refetch, showToast]);
  const totalCalories = useMemo(
    () => entries.reduce((sum, entry) => sum + entry.calories, 0),
    [entries],
  );
  const daysTracked = useMemo(() => {
    const dates = new Set(entries.map((e) => e.date));
    return dates.size;
  }, [entries]);
  const todayEntries = entries.filter((e) => e.date === selectedDate);
  const todayCalories = todayEntries.reduce((s, e) => s + e.calories, 0);
  const grouped = useMemo(() => {
    return MEAL_TYPES.reduce<Record<MealType, MealEntry[]>>(
      (acc, type) => {
        acc[type] = todayEntries.filter((e) => e.mealType === type);
        return acc;
      },
      { breakfast: [], lunch: [], dinner: [], snack: [] },
    );
  }, [todayEntries]);
  if (loading) {
    return (
      <PageContainer>
        {" "}
        <div className="space-y-4">
          {" "}
          <Skeleton className="h-8 w-40" /> <Skeleton className="h-64 w-full" />{" "}
          <Skeleton className="h-40 w-full" />{" "}
        </div>{" "}
      </PageContainer>
    );
  }
  return (
    <PageContainer>
      {" "}
      {error && (
        <div className="mb-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
          {" "}
          {error}{" "}
        </div>
      )}{" "}
      {/* Hero — image-driven meal journal */}{" "}
      <Reveal>
        {" "}
        <section className="relative isolate overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm">
          {" "}
          <Image
            src="/images/hero-bowl.jpg"
            alt="Fresh healthy meal"
            fill
            sizes="100vw"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-30"
          />{" "}
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center gap-6">
            {" "}
            <div className="flex flex-col gap-2">
              {" "}
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-tight text-chart-teal">
                {" "}
                <Leaf size={14} /> Your nutrition journal{" "}
              </div>{" "}
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-text-deep">
                {" "}
                Daily Meal Log{" "}
              </h2>{" "}
              <p className="mt-1 max-w-md text-sm text-text-muted">
                {" "}
                Every meal matters. Track what you eat and build healthier
                everyday habits.{" "}
              </p>{" "}
            </div>{" "}
            <div className="flex flex-wrap items-center gap-3">
              {" "}
              <div className="flex flex-wrap items-center gap-2">
                {" "}
                <Button
                  onClick={() => {
                    setEditingEntry(null);
                    setDialogOpen(true);
                  }}
                  className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-medium text-text-inverse hover:bg-brand-blue-dark"
                >
                  {" "}
                  <Plus size={15} className="mr-1.5" /> Add a meal{" "}
                </Button>{" "}
                <input
                  type="date"
                  value={copyTargetDate}
                  onChange={(e) => setCopyTargetDate(e.target.value)}
                  aria-label="Copy day target date"
                  className="h-9 rounded-lg border border-border bg-input px-3 text-xs text-text-deep outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                />{" "}
                <Button
                  type="button"
                  onClick={handleCopyDay}
                  className="rounded-lg border border-border bg-input text-text-deep hover:bg-section"
                >
                  {" "}
                  <Copy size={15} className="mr-1" /> Copy day{" "}
                </Button>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center justify-end gap-3">
              {" "}
              <Badge>{todayCalories} kcal</Badge>{" "}
              <Badge variant="secondary">
                {todayEntries.length} entries
              </Badge>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
      </Reveal>{" "}
      <Link
        href="/foods"
        className="group grid overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md sm:grid-cols-[180px_minmax(0,1fr)]"
      >
        {" "}
        <div className="relative min-h-28 overflow-hidden bg-section sm:min-h-32">
          {" "}
          <ContextPhoto
            src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700&auto=format&fit=crop&q=80"
            alt="Fresh vegetables ready to prepare"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />{" "}
        </div>{" "}
        <div className="flex items-center justify-between gap-4 p-4 sm:px-5">
          {" "}
          <div>
            {" "}
            <p className="text-sm font-semibold text-text-deep">
              {" "}
              Find your next ingredient{" "}
            </p>{" "}
            <p className="mt-1 text-xs leading-5 text-text-muted">
              {" "}
              Browse foods and compare their nutrition details.{" "}
            </p>{" "}
          </div>{" "}
          <ArrowRight
            size={17}
            className="shrink-0 text-brand-blue transition-transform group-hover:translate-x-1"
          />{" "}
        </div>{" "}
      </Link>{" "}
      {/* Statistics row */}{" "}
      <Reveal delayMs={100}>
        {" "}
        <div className="grid gap-4 md:grid-cols-4">
          {" "}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <span className="text-[11px] font-medium text-text-muted">
                {" "}
                Total Calories{" "}
              </span>{" "}
              <div className="flex h-7 w-7 items-center justify-center rounded-lg chart-orange-soft text-chart-orange">
                {" "}
                <Flame size={14} />{" "}
              </div>{" "}
            </div>{" "}
            <p className="mt-2 tabular-nums text-3xl font-bold tracking-tight text-text-deep">
              {" "}
              {totalCalories.toLocaleString()}{" "}
            </p>{" "}
            <p className="mt-1 text-[11px] text-text-muted">
              {" "}
              {daysTracked} days tracked{" "}
            </p>{" "}
          </div>{" "}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <span className="text-[11px] font-medium text-text-muted">
                {" "}
                Food Entries{" "}
              </span>{" "}
              <div className="flex h-7 w-7 items-center justify-center rounded-lg chart-teal-soft text-chart-teal">
                {" "}
                <Utensils size={14} />{" "}
              </div>{" "}
            </div>{" "}
            <p className="mt-2 tabular-nums text-3xl font-bold tracking-tight text-text-deep">
              {" "}
              {entries.length}{" "}
            </p>{" "}
            <p className="mt-1 text-[11px] text-text-muted">
              logged today
            </p>{" "}
          </div>{" "}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <span className="text-[11px] font-medium text-text-muted">
                {" "}
                Days Tracked{" "}
              </span>{" "}
              <div className="flex h-7 w-7 items-center justify-center rounded-lg chart-purple-soft text-chart-purple">
                {" "}
                <CalendarDays size={14} />{" "}
              </div>{" "}
            </div>{" "}
            <p className="mt-2 tabular-nums text-3xl font-bold tracking-tight text-text-deep">
              {" "}
              {daysTracked}{" "}
            </p>{" "}
            <p className="mt-1 text-[11px] text-text-muted">
              consistent days
            </p>{" "}
          </div>{" "}
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <span className="text-[11px] font-medium text-text-muted">
                {" "}
                Daily Average{" "}
              </span>{" "}
              <div className="flex h-7 w-7 items-center justify-center rounded-lg chart-cyan-soft text-chart-cyan">
                {" "}
                <Clock size={14} />{" "}
              </div>{" "}
            </div>{" "}
            <p className="mt-2 tabular-nums text-3xl font-bold tracking-tight text-text-deep">
              {" "}
              {daysTracked ? Math.round(totalCalories / daysTracked) : 0}{" "}
            </p>{" "}
            <p className="mt-1 text-[11px] text-text-muted">kcal / day</p>{" "}
          </div>{" "}
        </div>{" "}
      </Reveal>{" "}
      {/* Meal sections */}{" "}
      <Reveal delayMs={150}>
        {" "}
        <div className="space-y-6">
          {" "}
          {MEAL_TYPES.map((type) => {
            const mealEntries = grouped[type];
            const config = MEAL_CONFIG[type];
            const mealTotal = mealEntries.reduce((s, e) => s + e.calories, 0);
            return (
              <div
                key={type}
                className="rounded-xl border border-border bg-card p-4 shadow-sm"
              >
                {" "}
                <div className="flex items-center justify-between gap-3 mb-3">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg chart-teal-soft text-chart-teal">
                      {" "}
                      {config.icon}{" "}
                    </span>{" "}
                    <div>
                      {" "}
                      <h3 className="text-sm font-semibold text-text-deep">
                        {" "}
                        {config.label}{" "}
                      </h3>{" "}
                      <p className="text-[11px] text-text-muted">
                        {" "}
                        {mealEntries.length} items · {mealTotal} kcal{" "}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingEntry(null);
                      setDialogOpen(true);
                    }}
                  >
                    {" "}
                    <Plus size={14} className="mr-1" /> Add food{" "}
                  </Button>{" "}
                </div>{" "}
                {mealEntries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 rounded-lg border border-dashed border-border-soft bg-section">
                    {" "}
                    <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-blue-soft text-brand-blue">
                      {" "}
                      <Plus size={10} />{" "}
                    </div>{" "}
                    <p className="text-xs text-text-muted">
                      {" "}
                      No {config.label.toLowerCase()} logged yet{" "}
                    </p>{" "}
                  </div>
                ) : (
                  <div className="divide-y divide-border-soft">
                    {" "}
                    {mealEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        {" "}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {" "}
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue">
                            {" "}
                            <Utensils size={14} />{" "}
                          </div>{" "}
                          <div className="min-w-0 flex-1">
                            {" "}
                            <p className="truncate text-sm font-medium text-text-deep">
                              {" "}
                              {entry.foodName}{" "}
                            </p>{" "}
                            <p className="text-[11px] text-text-muted">
                              {" "}
                              {entry.quantity} g{" "}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="tabular-nums text-sm font-semibold text-text-deep">
                          {" "}
                          {entry.calories} kcal{" "}
                        </div>{" "}
                        <div className="flex items-center gap-1">
                          {" "}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Edit food entry"
                            onClick={() => {
                              setEditingEntry(entry);
                              setDialogOpen(true);
                            }}
                          >
                            {" "}
                            <Pencil size={13} />{" "}
                          </Button>{" "}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Delete food entry"
                            onClick={() => handleDeleteEntry(entry.id)}
                            className="hover:bg-error-soft hover:text-error"
                          >
                            {" "}
                            <Trash2 size={13} />{" "}
                          </Button>{" "}
                        </div>{" "}
                      </div>
                    ))}{" "}
                  </div>
                )}{" "}
              </div>
            );
          })}{" "}
        </div>{" "}
      </Reveal>{" "}
      <Toast
        open={toastOpen}
        message={toastMessage || "Meal entry updated."}
        onClose={() => setToastOpen(false)}
      />{" "}
      {dialogOpen && (
        <MealDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          foods={foods}
          editingEntry={editingEntry}
          onSave={handleSaveEntry}
        />
      )}{" "}
    </PageContainer>
  );
}
