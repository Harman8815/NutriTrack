"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import Dialog from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MealEntry, MealType, Food, PRICE_TAGS } from "@/types/index";

interface MealDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  foods: Food[];
  onSave: (entry: Omit<MealEntry, "id">) => void;
  editingEntry?: MealEntry | null;
  viewEntry?: MealEntry | null;
}

const MEAL_TYPES: { value: MealType; label: string; icon: string }[] = [
  { value: "breakfast", label: "Breakfast", icon: "🌅" },
  { value: "lunch", label: "Lunch", icon: "☀️" },
  { value: "dinner", label: "Dinner", icon: "🌙" },
  { value: "snack", label: "Snack", icon: "🍎" },
];

export default function MealDialog({
  open,
  onOpenChange,
  foods,
  onSave,
  editingEntry,
  viewEntry,
}: MealDialogProps) {
  const [selectedFood, setSelectedFood] = useState<Food | null>(
    editingEntry
      ? (foods.find((f) => f.id === editingEntry.foodId) ?? null)
      : viewEntry
        ? (foods.find((f) => f.id === viewEntry.foodId) ?? null)
        : null,
  );
  const [quantity, setQuantity] = useState<number>(
    editingEntry
      ? Math.round(editingEntry.quantity)
      : viewEntry
        ? Math.round(viewEntry.quantity)
        : 1,
  );
  const [servingSize, setServingSize] = useState<string>(
    editingEntry
      ? String(editingEntry.servingSize)
      : viewEntry
        ? String(viewEntry.servingSize)
        : "",
  );
  const [mealType, setMealType] = useState<MealType>(
    editingEntry
      ? editingEntry.mealType
      : viewEntry
        ? viewEntry.mealType
        : "breakfast",
  );
  const [date, setDate] = useState<string>(
    editingEntry ? editingEntry.date : viewEntry ? viewEntry.date : "",
  );
  const [priceTag, setPriceTag] = useState<string | undefined>(
    editingEntry?.priceTag ?? viewEntry?.priceTag,
  );
  const [customPrice, setCustomPrice] = useState<string | undefined>(
    editingEntry?.price
      ? String(editingEntry.price)
      : viewEntry?.price
        ? String(viewEntry.price)
        : undefined,
  );

  const isEditMode = !!editingEntry;
  const isViewMode = !!viewEntry && !isEditMode;

  const incrementQuantity = () => setQuantity((q) => q + 1);
  const decrementQuantity = () => setQuantity((q) => Math.max(1, q - 1));

  const handleSave = () => {
    if (!selectedFood || !servingSize) return;

    const serving = parseFloat(servingSize);
    const price = customPrice ? parseFloat(customPrice) : undefined;
    const calories = Math.round(
      (selectedFood.calories / selectedFood.servingSize) * serving * quantity,
    );

    onSave({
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
      price,
      priceTag,
    });

    onOpenChange(false);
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
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Food</label>
          {isViewMode ? (
            <p className="text-sm text-gray-900">
              {selectedFood?.name ?? "Food item"}
            </p>
          ) : (
            <select
              value={selectedFood?.id ?? ""}
              onChange={(e) => {
                const food = foods.find((f) => f.id === e.target.value);
                setSelectedFood(food ?? null);
                if (food) setServingSize(String(food.servingSize));
              }}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
            >
              <option value="" disabled>
                Select a food
              </option>
              {foods.map((food) => (
                <option key={food.id} value={food.id}>
                  {food.name} ({food.servingSize}
                  {food.servingUnit})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Quantity</label>
          {isViewMode ? (
            <p className="text-sm text-gray-900">{quantity} whole units</p>
          ) : (
            <div className="flex items-center gap-2 w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={decrementQuantity}
                className="w-10 justify-center"
              >
                −
              </Button>
              <input
                type="number"
                readOnly
                value={quantity}
                min="1"
                step="1"
                className="w-16 rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm text-center focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={incrementQuantity}
                className="w-10 justify-center"
              >
                +
              </Button>
              <span className="ml-auto text-xs text-gray-500">whole units</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Serving Size ({selectedFood?.servingUnit ?? "g"})
          </label>
          {isViewMode ? (
            <p className="text-sm text-gray-900">
              {servingSize} {selectedFood?.servingUnit ?? "g"}
            </p>
          ) : (
            <input
              type="number"
              value={servingSize}
              onChange={(e) => setServingSize(e.target.value)}
              min="0.1"
              step="0.1"
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
            />
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Meal Type</label>
          {isViewMode ? (
            <p className="text-sm text-gray-900">
              {MEAL_TYPES.find((mt) => mt.value === mealType)?.label ??
                mealType}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {MEAL_TYPES.map((mt) => (
                <button
                  key={mt.value}
                  onClick={() => setMealType(mt.value)}
                  className={cn(
                    "flex flex-col items-center gap-1 px-3 py-3 rounded-lg border text-sm transition-colors",
                    mealType === mt.value
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50",
                  )}
                >
                  <span>{mt.icon}</span>
                  <span>{mt.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Price Tag</label>
          {isViewMode ? (
            <p className="text-sm text-gray-900">{priceTag ?? "—"}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {PRICE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setPriceTag(tag);
                    setCustomPrice(undefined);
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-lg border text-sm transition-colors",
                    priceTag === tag
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50",
                  )}
                >
                  {tag}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setPriceTag("Custom");
                  setCustomPrice("");
                }}
                className={cn(
                  "px-3 py-1.5 rounded-lg border text-sm transition-colors",
                  priceTag === "Custom"
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50",
                )}
              >
                Custom
              </button>
            </div>
          )}
          {priceTag === "Custom" && !isViewMode && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500">
                Custom Price
              </label>
              <input
                type="number"
                value={customPrice ?? ""}
                onChange={(e) => setCustomPrice(e.target.value || undefined)}
                min="0"
                step="0.01"
                placeholder="0.00"
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Date</label>
          {isViewMode ? (
            <p className="text-sm text-gray-900">{date}</p>
          ) : (
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
            />
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {!isViewMode && (
            <Button
              onClick={handleSave}
              disabled={!selectedFood || !servingSize}
            >
              {isEditMode ? (
                "Save Changes"
              ) : (
                <>
                  <Plus size={18} className="mr-2" />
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
