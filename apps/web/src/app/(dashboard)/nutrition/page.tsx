
"use client";

import { useState, useCallback } from "react";
import { Plus } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import MealLog from "@/components/dashboard/MealLog";
import { Button } from "@/components/ui/button";
import { Food, MealEntry, MealType } from "@/types/index";

const MOCK_FOODS: Food[] = [
  {
    id: "f1",
    name: "Apple",
    servingSize: 182,
    servingUnit: "g",
    calories: 95,
    protein: 0.5,
    carbs: 25,
    fat: 0.3,
    category: "Fruit",
    icon: "🍎",
  },
  {
    id: "f2",
    name: "Banana",
    servingSize: 118,
    servingUnit: "g",
    calories: 105,
    protein: 1.3,
    carbs: 27,
    fat: 0.4,
    category: "Fruit",
    icon: "🍌",
  },
  {
    id: "f3",
    name: "Chicken Breast",
    servingSize: 100,
    servingUnit: "g",
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    category: "Protein",
    icon: "🍗",
  },
  {
    id: "f4",
    name: "Brown Rice",
    servingSize: 195,
    servingUnit: "g",
    calories: 216,
    protein: 5,
    carbs: 45,
    fat: 1.8,
    category: "Grain",
    icon: "🍚",
  },
  {
    id: "f5",
    name: "Avocado",
    servingSize: 150,
    servingUnit: "g",
    calories: 240,
    protein: 3,
    carbs: 13,
    fat: 22,
    category: "Fruit",
    icon: "🥑",
  },
  {
    id: "f6",
    name: "Greek Yogurt",
    servingSize: 170,
    servingUnit: "g",
    calories: 100,
    protein: 17,
    carbs: 6,
    fat: 0.7,
    category: "Dairy",
    icon: "🥛",
  },
  {
    id: "f7",
    name: "Almonds",
    servingSize: 28,
    servingUnit: "g",
    calories: 164,
    protein: 6,
    carbs: 6,
    fat: 14,
    category: "Nuts",
    icon: "🌰",
  },
  {
    id: "f8",
    name: "Salmon",
    servingSize: 100,
    servingUnit: "g",
    calories: 208,
    protein: 22,
    carbs: 0,
    fat: 12,
    category: "Protein",
    icon: "🐟",
  },
];

const today = new Date().toISOString().split("T")[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

const MOCK_ENTRIES: MealEntry[] = [
  {
    id: "m1",
    foodId: "f3",
    foodName: "Chicken Breast",
    quantity: 1,
    servingSize: 100,
    servingUnit: "g",
    mealType: "lunch",
    date: today,
    time: "12:30 PM",
    calories: 165,
    price: 4.50,
    priceTag: "Premium",
  },
  {
    id: "m2",
    foodId: "f4",
    foodName: "Brown Rice",
    quantity: 1,
    servingSize: 195,
    servingUnit: "g",
    mealType: "lunch",
    date: today,
    time: "12:30 PM",
    calories: 216,
    price: 2.00,
    priceTag: "Budget",
  },
  {
    id: "m3",
    foodId: "f1",
    foodName: "Apple",
    quantity: 1,
    servingSize: 182,
    servingUnit: "g",
    mealType: "snack",
    date: today,
    time: "3:15 PM",
    calories: 95,
    price: 1.25,
    priceTag: "Standard",
  },
  {
    id: "m4",
    foodId: "f2",
    foodName: "Banana",
    quantity: 1,
    servingSize: 118,
    servingUnit: "g",
    mealType: "breakfast",
    date: yesterday,
    time: "8:00 AM",
    calories: 105,
    price: 0.75,
    priceTag: "Budget",
  },
  {
    id: "m5",
    foodId: "f6",
    foodName: "Greek Yogurt",
    quantity: 1,
    servingSize: 170,
    servingUnit: "g",
    mealType: "breakfast",
    date: yesterday,
    time: "8:00 AM",
    calories: 100,
    price: 2.50,
    priceTag: "Standard",
  },
  {
    id: "m6",
    foodId: "f8",
    foodName: "Salmon",
    quantity: 1,
    servingSize: 100,
    servingUnit: "g",
    mealType: "dinner",
    date: yesterday,
    time: "7:00 PM",
    calories: 208,
    price: 6.00,
    priceTag: "Premium",
  },
];

export default function Nutrition() {
  const [entries, setEntries] = useState<MealEntry[]>(MOCK_ENTRIES);

  const handleAddEntry = useCallback(
    (entryData: Omit<MealEntry, "id">) => {
      const newEntry: MealEntry = {
        ...entryData,
        id: `m${Date.now()}`,
      };
      setEntries((prev) => [...prev, newEntry]);
    },
    [],
  );

  const handleUpdateEntry = useCallback(
    (id: string, updates: Partial<Omit<MealEntry, "id">>) => {
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...updates } : e)),
      );
    },
    [],
  );

  const handleDeleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return (
    <PageContainer
      title="Daily Meal Consumption"
      description="Track and manage your daily food intake across meals."
    >
      <MealLog
        entries={entries}
        foods={MOCK_FOODS}
        onAddEntry={handleAddEntry}
        onUpdateEntry={handleUpdateEntry}
        onDeleteEntry={handleDeleteEntry}
      />
    </PageContainer>
  );
}
