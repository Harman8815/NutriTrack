"use client";

import { useState, useMemo } from "react";
import PageContainer from "@/components/layout/PageContainer";
import MealDialog from "@/components/dashboard/MealDialog";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { MealEntry, MealType, Food } from "@/types/index";

const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

const MOCK_FOODS: Food[] = [
  { id: "f1", name: "Apple", servingSize: 182, servingUnit: "g", calories: 95, protein: 0.5, carbs: 25, fat: 0.3, category: "Fruit", icon: "🍎" },
  { id: "f2", name: "Banana", servingSize: 118, servingUnit: "g", calories: 105, protein: 1.3, carbs: 27, fat: 0.4, category: "Fruit", icon: "🍌" },
  { id: "f3", name: "Chicken Breast", servingSize: 100, servingUnit: "g", calories: 165, protein: 31, carbs: 0, fat: 3.6, category: "Protein", icon: "🍗" },
  { id: "f4", name: "Brown Rice", servingSize: 195, servingUnit: "g", calories: 216, protein: 5, carbs: 45, fat: 1.8, category: "Grain", icon: "🍚" },
  { id: "f5", name: "Avocado", servingSize: 150, servingUnit: "g", calories: 240, protein: 3, carbs: 13, fat: 22, category: "Fruit", icon: "🥑" },
  { id: "f6", name: "Greek Yogurt", servingSize: 170, servingUnit: "g", calories: 100, protein: 17, carbs: 6, fat: 0.7, category: "Dairy", icon: "🥛" },
  { id: "f7", name: "Almonds", servingSize: 28, servingUnit: "g", calories: 164, protein: 6, carbs: 6, fat: 14, category: "Nuts", icon: "🌰" },
  { id: "f8", name: "Salmon", servingSize: 100, servingUnit: "g", calories: 208, protein: 22, carbs: 0, fat: 12, category: "Protein", icon: "🐟" },
];

const today = "2026-12-14";
const yesterday = "2026-12-13";
const dayBefore = "2026-12-12";

const MOCK_ENTRIES: MealEntry[] = [
  { id: "m1", foodId: "f3", foodName: "Chicken Breast", quantity: 1, servingSize: 100, servingUnit: "g", mealType: "lunch", date: today, time: "12:30 PM", calories: 165, price: 4.5, priceTag: "Premium" },
  { id: "m2", foodId: "f4", foodName: "Brown Rice", quantity: 1, servingSize: 195, servingUnit: "g", mealType: "lunch", date: today, time: "12:30 PM", calories: 216, price: 2.0, priceTag: "Budget" },
  { id: "m3", foodId: "f1", foodName: "Apple", quantity: 1, servingSize: 182, servingUnit: "g", mealType: "snack", date: today, time: "3:15 PM", calories: 95, price: 1.25, priceTag: "Standard" },
  { id: "m4", foodId: "f2", foodName: "Banana", quantity: 1, servingSize: 118, servingUnit: "g", mealType: "breakfast", date: yesterday, time: "8:00 AM", calories: 105, price: 0.75, priceTag: "Budget" },
  { id: "m5", foodId: "f6", foodName: "Greek Yogurt", quantity: 1, servingSize: 170, servingUnit: "g", mealType: "breakfast", date: yesterday, time: "8:00 AM", calories: 100, price: 2.5, priceTag: "Standard" },
  { id: "m6", foodId: "f8", foodName: "Salmon", quantity: 1, servingSize: 100, servingUnit: "g", mealType: "dinner", date: yesterday, time: "7:00 PM", calories: 208, price: 6.0, priceTag: "Premium" },
  { id: "m7", foodId: "f3", foodName: "Chicken Breast", quantity: 1, servingSize: 100, servingUnit: "g", mealType: "dinner", date: dayBefore, time: "7:30 PM", calories: 165, price: 4.5, priceTag: "Premium" },
  { id: "m8", foodId: "f4", foodName: "Brown Rice", quantity: 1, servingSize: 195, servingUnit: "g", mealType: "dinner", date: dayBefore, time: "7:30 PM", calories: 216, price: 2.0, priceTag: "Budget" },
];

export default function MealHistory() {
  const [entries, setEntries] = useState<MealEntry[]>(MOCK_ENTRIES);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MealEntry | null>(null);
  const [previewEntry, setPreviewEntry] = useState<MealEntry | null>(null);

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

  const handleSave = (entryData: Omit<MealEntry, "id">) => {
    if (editingEntry) {
      setEntries((prev) =>
        prev.map((e) => (e.id === editingEntry.id ? { ...e, ...entryData } : e)),
      );
    } else {
      setEntries((prev) => [...prev, { ...entryData, id: `m${Date.now()}` }]);
    }
    setEditingEntry(null);
    setPreviewEntry(null);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <PageContainer
      actions={
        <Button
          onClick={openAddDialog}
          className="rounded-full bg-[#D4D65C] text-[#193C2D] hover:bg-[#e0e477]"
        >
          <Plus size={16} className="mr-1" />
          Log a meal
        </Button>
      }
    >
      <Link
        href="/nutrition"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#194B38] hover:underline mb-4"
      >
        <ChevronLeft size={14} /> Back to today
      </Link>

      <section className="rounded-2xl border border-[#E9E7DD] bg-card p-6">
        <div className="flex items-baseline justify-between mb-6">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#193C2D]">
              Meal History
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              All logged meals organized by day
            </p>
          </div>
          <span className="rounded-full bg-[#E7F1E6] px-3 py-1 text-xs font-semibold text-[#24583E]">
            {totalCalories.toLocaleString()} kcal total
          </span>
        </div>

        <div className="divide-y divide-[#EFEEE8]">
          {sortedDates.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <h3 className="font-serif text-xl font-semibold text-[#193C2D]">
                No meal history yet
              </h3>
              <p className="mt-2 max-w-xs text-sm text-gray-500">
                Start logging meals to see your history here.
              </p>
            </div>
          ) : (
            sortedDates.map((date) => {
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
                <div key={date}>
                  <div className="flex items-center justify-between gap-3 bg-[#F8F8F3] px-5 py-3">
                    <div>
                      <h4 className="text-sm font-semibold text-[#263B2F]">
                        {formattedDate}
                      </h4>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {dateEntries.length} food entries
                      </p>
                    </div>
                    <span className="rounded-full bg-[#E7F1E6] px-3 py-1 text-xs font-semibold text-[#24583E]">
                      {dateTotal.toLocaleString()} kcal
                    </span>
                  </div>
                  <div className="px-4 sm:px-5">
                    {MEAL_TYPES.map((mealType) => {
                      const mealEntries = meals[mealType];
                      if (!mealEntries.length) return null;
                      const config = {
                        breakfast: { label: "Breakfast", icon: "☀", color: "bg-amber-50 text-amber-700" },
                        lunch: { label: "Lunch", icon: "◈", color: "bg-emerald-50 text-emerald-800" },
                        dinner: { label: "Dinner", icon: "☾", color: "bg-indigo-50 text-indigo-700" },
                        snack: { label: "Snacks", icon: "●", color: "bg-lime-50 text-lime-800" },
                      }[mealType];
                      const mealTotal = mealEntries.reduce(
                        (sum, entry) => sum + entry.calories,
                        0,
                      );
                      return (
                        <div
                          key={mealType}
                          className="border-b border-[#F0EFE9] py-3 last:border-0"
                        >
                          <div className="mb-2 flex items-center gap-2">
                            <span className={`flex size-8 items-center justify-center rounded-lg text-sm ${config.color}`}>
                              {config.icon}
                            </span>
                            <div>
                              <h5 className="text-sm font-semibold text-[#263B2F]">
                                {config.label}
                              </h5>
                            </div>
                            <div className="ml-auto text-xs font-semibold text-[#315C43]">
                              {mealTotal} kcal
                            </div>
                          </div>
                          <div className="ml-2 space-y-1 sm:ml-10">
                            {mealEntries.map((entry) => {
                              const food = MOCK_FOODS.find((f) => f.id === entry.foodId);
                              return (
                                <div
                                  key={entry.id}
                                  className="group flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-[#F8F8F3]"
                                >
                                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F1E8] text-[#527054]">
                                    <Plus size={16} />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-[#27382E]">
                                      {entry.foodName}
                                    </p>
                                    <p className="text-xs text-gray-400">
                                      {entry.quantity} g serving
                                    </p>
                                  </div>
                                  <div className="shrink-0 text-right">
                                    <p className="text-sm font-semibold text-[#263B2F]">
                                      {entry.calories} kcal
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-0.5">
                                    <button
                                      type="button"
                                      onClick={() => handlePreview(entry)}
                                      aria-label="Preview meal entry"
                                      className="rounded-md p-2 text-gray-400 transition-colors hover:bg-[#E9F0E7] hover:text-[#24583E]"
                                    >
                                      <span>👁</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleEdit(entry)}
                                      aria-label="Edit food entry"
                                      className="rounded-md p-2 text-gray-400 transition-colors hover:bg-[#E9F0E7] hover:text-[#24583E]"
                                    >
                                      <span>✏</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(entry.id)}
                                      aria-label="Delete food entry"
                                      className="rounded-md p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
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
            })
          )}
        </div>
      </section>

      <MealDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setEditingEntry(null);
            setPreviewEntry(null);
          }
        }}
        foods={MOCK_FOODS}
        onSave={handleSave}
        editingEntry={editingEntry}
        viewEntry={previewEntry}
      />
    </PageContainer>
  );
}
