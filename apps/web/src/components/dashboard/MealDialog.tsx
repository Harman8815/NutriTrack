"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Dialog from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MealEntry, MealType, Food } from "@/types/index";

const MEAL_TYPES: { value: MealType; label: string; icon: string }[] = [
  { value: "breakfast", label: "Breakfast", icon: "☀" },
  { value: "lunch", label: "Lunch", icon: "◈" },
  { value: "dinner", label: "Dinner", icon: "☽" },
  { value: "snack", label: "Snack", icon: "●" },
];

export default function MealDialog({
  open,
  onOpenChange,
  foods,
  onSave,
  editingEntry,
  viewEntry,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  foods: Food[];
  onSave: (entry: Omit<MealEntry, "id">) => Promise<void>;
  editingEntry?: MealEntry | null;
  viewEntry?: MealEntry | null;
}) {
  const initialFood = useCallback(() => {
    if (editingEntry) return foods.find((f) => f.id === editingEntry.foodId) ?? null;
    if (viewEntry) return foods.find((f) => f.id === viewEntry.foodId) ?? null;
    return null;
  }, [foods, editingEntry, viewEntry]);

  const [selectedFood, setSelectedFood] = useState<Food | null>(initialFood());
  const [quantity, setQuantity] = useState<number>(() => {
    if (editingEntry) return Math.round(editingEntry.quantity);
    if (viewEntry) return Math.round(viewEntry.quantity);
    return 1;
  });
  const [servingSize, setServingSize] = useState<string>(() => {
    if (editingEntry) return String(editingEntry.servingSize);
    if (viewEntry) return String(viewEntry.servingSize);
    return "";
  });
  const [mealType, setMealType] = useState<MealType>(() => {
    if (editingEntry) return editingEntry.mealType;
    if (viewEntry) return viewEntry.mealType;
    return "breakfast";
  });
  const [date, setDate] = useState<string>(() => {
    if (editingEntry) return editingEntry.date;
    if (viewEntry) return viewEntry.date;
    return "";
  });
  const [saveError, setSaveError] = useState("");

  const isEditMode = !!editingEntry;
  const isViewMode = !!viewEntry && !isEditMode;

  useEffect(() => {
    if (!open) {
      setSaveError("");
      setSelectedFood(initialFood());
      setQuantity(() => {
        if (editingEntry) return Math.round(editingEntry.quantity);
        if (viewEntry) return Math.round(viewEntry.quantity);
        return 1;
      });
      setServingSize(() => {
        if (editingEntry) return String(editingEntry?.servingSize);
        if (viewEntry) return String(viewEntry?.servingSize);
        return "";
      });
      setMealType(() => {
        if (editingEntry) return editingEntry.mealType;
        if (viewEntry) return viewEntry.mealType;
        return "breakfast";
      });
      setDate(() => {
        if (editingEntry) return editingEntry.date;
        if (viewEntry) return viewEntry.date;
        return "";
      });
    }
  }, [open, editingEntry, viewEntry, initialFood]);

  const incrementQuantity = () => setQuantity((q) => q + 1);
  const decrementQuantity = () => setQuantity((q) => Math.max(1, q - 1));

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaveError("");

    if (!selectedFood) {
      setSaveError("Please select a food.");
      return;
    }
    if (!servingSize || parseFloat(servingSize) <= 0) {
      setSaveError("Please enter a valid serving size.");
      return;
    }

    const serving = parseFloat(servingSize);
    const calories = Math.round(
      (selectedFood.calories / selectedFood.servingSize) * serving * quantity,
    );

    try {
      await onSave({
        foodId: selectedFood.id,
        foodName: selectedFood.name,
        quantity,
        servingSize: serving,
        servingUnit: selectedFood.servingUnit,
        mealType,
        date: date || new Date().toISOString().split("T")[0],
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        calories,
      });
      onOpenChange(false);
    } catch (err: any) {
      setSaveError(err.message || "Failed to save meal. Please try again.");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        isViewMode ? "Meal Details" : isEditMode ? "Edit Meal" : "Log New Meal"
      }
    >
      <div className="space-y-5">
        {saveError && (
          <div className="rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
            {saveError}
          </div>
        )}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-deep">
            Food
          </label>
          {isViewMode ? (
            <p className="text-sm text-text-deep">
              {selectedFood?.name ?? "Food item"}
            </p>
          ) : (
            <select
              value={selectedFood?.id ?? ""}
              onChange={(e) => {
                const food = foods.find((f) => f.id === e.target.value);
                setSelectedFood(food ?? null);
                if (food) setServingSize(String(food.servingSize));
                setSaveError("");
              }}
              className="w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-text-deep outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
            >
              <option value="" disabled>
                Select a food
              </option>
              {foods.map((food) => (
                <option key={food.id} value={food.id}>
                  {food.name} ({food.servingSize} {food.servingUnit})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-deep">
            Quantity
          </label>
          {isViewMode ? (
            <p className="text-sm text-text-deep">
              {quantity} whole units
            </p>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={decrementQuantity}
                aria-label="Decrease quantity"
                type="button"
              >
                −
              </Button>
              <input
                type="number"
                readOnly
                value={quantity}
                min="1"
                step="1"
                className="w-16 rounded-xl border border-border bg-input px-2 py-2 text-sm text-center tabular-nums outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={incrementQuantity}
                aria-label="Increase quantity"
                type="button"
              >
                +
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-deep">
            Serving Size ({selectedFood?.servingUnit ?? "g"})
          </label>
          {isViewMode ? (
            <p className="text-sm text-text-deep">
              {servingSize} {selectedFood?.servingUnit ?? "g"}
            </p>
          ) : (
            <input
              type="number"
              value={servingSize}
              onChange={(e) => {
                setServingSize(e.target.value);
                setSaveError("");
              }}
              min="0.1"
              step="0.1"
              className="w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-text-deep outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
            />
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-deep">
            Meal Type
          </label>
          {isViewMode ? (
            <p className="text-sm text-text-deep">
              {MEAL_TYPES.find((mt) => mt.value === mealType)?.label ?? mealType}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {MEAL_TYPES.map((mt) => (
                <button
                  key={mt.value}
                  onClick={() => {
                    setMealType(mt.value);
                    setSaveError("");
                  }}
                  type="button"
                  className={`flex flex-col items-center gap-1 px-3 py-3 rounded-xl border text-xs font-medium transition-colors ${
                    mealType === mt.value
                      ? "border-brand-blue bg-brand-blue-soft text-brand-blue-dark"
                      : "border-border bg-input text-text-muted hover:bg-section hover:text-text-deep"
                  }`}
                >
                  <span>{mt.icon}</span>
                  <span>{mt.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-text-deep">
            Date
          </label>
          {isViewMode ? (
            <p className="text-sm text-text-deep">{date}</p>
          ) : (
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setSaveError("");
              }}
              className="w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-text-deep outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
            />
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setSaveError("");
            }}
            type="button"
          >
            Cancel
          </Button>
          {!isViewMode && (
            <Button
              onClick={handleSave}
              type="button"
              disabled={!selectedFood || !servingSize}
            >
              {isEditMode ? (
                "Save Changes"
              ) : (
                <>
                  <Plus size={18} className="mr-1.5" />
                  Log Meal
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
