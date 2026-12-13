
"use client";

import { useState } from "react";
import { Trash2, Edit2, Clock, Plus } from "lucide-react";
import { MealEntry, MealType, Food } from "@/types/index";
import MealDialog from "./MealDialog";
import MealEntryItem from "./MealEntryItem";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

const MEAL_TYPE_ICONS: Record<MealType, React.ElementType> = {
  breakfast: Clock,
  lunch: Clock,
  dinner: Clock,
  snack: Clock,
};

interface MealLogProps {
  entries: MealEntry[];
  foods: Food[];
  onAddEntry: (entry: Omit<MealEntry, "id">) => void;
  onUpdateEntry: (id: string, entry: Partial<Omit<MealEntry, "id">>) => void;
  onDeleteEntry: (id: string) => void;
}

export default function MealLog({
  entries,
  foods,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}: MealLogProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MealEntry | null>(null);

  // Group entries by date, then by meal type
  const grouped = entries.reduce<Record<string, Record<MealType, MealEntry[]>>>(
    (acc, entry) => {
      if (!acc[entry.date]) {
        acc[entry.date] = { breakfast: [], lunch: [], dinner: [], snack: [] };
      }
      acc[entry.date][entry.mealType].push(entry);
      return acc;
    },
    {},
  );

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const handleEdit = (entry: MealEntry) => {
    setEditingEntry(entry);
    setDialogOpen(true);
  };

  const handleSave = (entryData: Omit<MealEntry, "id">) => {
    if (editingEntry) {
      onUpdateEntry(editingEntry.id, entryData);
      setEditingEntry(null);
    } else {
      onAddEntry(entryData);
    }
    setDialogOpen(false);
  };

  const totalCalories = entries.reduce((sum, e) => sum + e.calories, 0);

  return (
    <div className="space-y-6">
      {/* Header with total and add button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Meal Logbook</h2>
          <p className="text-sm text-gray-500">
            Track your daily food consumption
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900">
            {totalCalories} kcal total
          </span>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus size={18} className="mr-2" />
            Add Meal
          </Button>
        </div>
      </div>

      {sortedDates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 text-center">
          <Clock size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900">No meals logged yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Start tracking your meals by adding your first entry.
          </p>
          <Button
            onClick={() => setDialogOpen(true)}
            className="mt-4"
          >
            <Plus size={18} className="mr-2" />
            Log Your First Meal
          </Button>
        </div>
      ) : (
        <>
          {sortedDates.map((date) => {
            const meals = grouped[date];
            const dateEntries = Object.values(meals).flat();
            const dateTotal = dateEntries.reduce((sum, e) => sum + e.calories, 0);

            const formattedDate = new Date(date).toLocaleDateString(undefined, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            });

            return (
              <div key={date} className="rounded-xl border border-gray-100 bg-white overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50 bg-gray-50">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700">
                      {formattedDate}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {dateTotal} kcal • {dateEntries.length} entr{(dateEntries.length === 1 ? "y" : "ies")}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                    {dateTotal} kcal
                  </span>
                </div>

                <div className="divide-y divide-gray-50">
                  {["breakfast", "lunch", "dinner", "snack"].map((mealType) => {
                    const mealEntries = meals[mealType as MealType];
                    if (mealEntries.length === 0) return null;

                    const mealTotal = mealEntries.reduce((sum, e) => sum + e.calories, 0);

                    return (
                      <div key={mealType} className="px-6 py-4">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                            {MEAL_TYPE_LABELS[mealType as MealType]}
                          </span>
                          <span className="ml-auto text-xs font-medium text-gray-600">
                            {mealTotal} kcal
                          </span>
                        </div>
                        <div className="space-y-2">
                          {mealEntries.map((entry) => (
                            <MealEntryItem
                              key={entry.id}
                              entry={entry}
                              onEdit={handleEdit}
                              onDelete={onDeleteEntry}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </>
      )}

      <MealDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        foods={foods}
        onSave={handleSave}
        editingEntry={editingEntry}
      />
    </div>
  );
}
