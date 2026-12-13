
"use client";

import { useState } from "react";
import { Search, Filter } from "lucide-react";
import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { Food } from "@/types/index";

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
  {
    id: "f9",
    name: "Broccoli",
    servingSize: 91,
    servingUnit: "g",
    calories: 31,
    protein: 2.5,
    carbs: 6,
    fat: 0.3,
    category: "Vegetable",
    icon: "🥦",
  },
  {
    id: "f10",
    name: "Eggs",
    servingSize: 50,
    servingUnit: "g",
    calories: 72,
    protein: 6,
    carbs: 0.4,
    fat: 5,
    category: "Protein",
    icon: "🥚",
  },
];

const CATEGORIES = [
  "All",
  "Fruit",
  "Vegetable",
  "Protein",
  "Grain",
  "Dairy",
  "Nuts",
];

export default function FoodsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredFoods = MOCK_FOODS.filter(
    (food) =>
      food.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (selectedCategory === "All" || food.category === selectedCategory),
  );

  return (
    <PageContainer
      title="Food Database"
      description="Browse available food entries and their nutritional information."
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-2 w-full lg:w-auto max-w-md">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search foods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm pl-9 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setSelectedCategory("All")}>
            All
          </Button>
          {CATEGORIES.slice(1).map((cat) => (
            <Button
              key={cat}
              variant={
                selectedCategory === cat ? "default" : "outline"
              }
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredFoods.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-16 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 text-center">
            <Filter size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900">No foods found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search or filter.
            </p>
          </div>
        ) : (
          <>
            {filteredFoods.map((food) => (
              <Link
                key={food.id}
                href={`/foods/${food.id}`}
                className="group block rounded-xl border border-gray-100 bg-white hover:border-emerald-200 hover:shadow-md transition-all"
              >
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{food.icon}</span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      {food.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors">
                    {food.name}
                  </h3>
                  <div className="mt-3 space-y-1 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Serving Size</span>
                      <span className="font-medium">
                        {food.servingSize} {food.servingUnit}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Calories</span>
                      <span className="font-medium">
                        {food.calories} kcal
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <Button size="sm" variant="outline">
                      Preview
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </>
        )}
      </div>
    </PageContainer>
  );
}
