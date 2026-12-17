"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Plus, ArrowUpRight, UtensilsCrossed } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Food } from "@/types/index";

const FOODS_DATA: Food[] = [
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
    carbs: 12,
    fat: 22,
    category: "Healthy Fat",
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
    name: "Salmon Fillet",
    servingSize: 150,
    servingUnit: "g",
    calories: 312,
    protein: 34,
    carbs: 0,
    fat: 19,
    category: "Protein",
    icon: "🐟",
  },
  {
    id: "f8",
    name: "Steel-Cut Oats",
    servingSize: 80,
    servingUnit: "g",
    calories: 300,
    protein: 10,
    carbs: 54,
    fat: 5,
    category: "Grain",
    icon: "🥣",
  },
];

const CATEGORIES = ["All", "Protein", "Fruit", "Grain", "Dairy", "Healthy Fat"];

export default function FoodsPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredFoods = useMemo(() => {
    return FOODS_DATA.filter((food) => {
      const matchesCategory =
        selectedCategory === "All" || food.category === selectedCategory;
      const matchesQuery = food.name
        .toLowerCase()
        .includes(query.trim().toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [query, selectedCategory]);

  return (
    <PageContainer
      title="Food Database"
      description="Search nutritional profiles, serving sizes, and macronutrient breakdowns."
      actions={
        <Link
          href="/nutrition"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#143326]"
        >
          <Plus size={16} />
          Log Food
        </Link>
      }
    >
      <div className="space-y-5">
        {/* Search & Category Filters */}
        <Card className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C948E]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search foods by name..."
                className="w-full rounded-lg border border-[#E5E1D8] bg-[#FAF8F5] py-2 pl-9 pr-3 text-sm text-[#1C1F1D] outline-none transition-colors placeholder:text-[#8C948E] focus:border-[#1B4332] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#1B4332] text-white"
                        : "bg-[#F4F1EA] text-[#636B66] hover:bg-[#EAE6DD] hover:text-[#1C1F1D]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Food List */}
        {filteredFoods.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed size={20} />}
            title="No matching foods found"
            description="Try adjusting your search query or selecting a different category."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("All");
                }}
                className="rounded-lg border border-[#E5E1D8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1C1F1D] hover:bg-[#F4F1EA]"
              >
                Reset filters
              </button>
            }
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E5E1D8] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#636B66]">
                  <tr>
                    <th className="px-5 py-3">Food</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Serving</th>
                    <th className="px-4 py-3 text-right">Calories</th>
                    <th className="px-4 py-3 text-right">Protein</th>
                    <th className="px-4 py-3 text-right">Carbs</th>
                    <th className="px-4 py-3 text-right">Fat</th>
                    <th className="px-5 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F1EA]">
                  {filteredFoods.map((food) => (
                    <tr
                      key={food.id}
                      className="transition-colors hover:bg-[#FAF8F5]"
                    >
                      <td className="px-5 py-3.5 font-medium text-[#1C1F1D]">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4F1EA] text-base">
                            {food.icon}
                          </span>
                          <span>{food.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-md bg-[#E8F0EB] px-2 py-0.5 text-xs font-medium text-[#1B4332]">
                          {food.category}
                        </span>
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-[#636B66]">
                        {food.servingSize} {food.servingUnit}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-[#1C1F1D]">
                        {food.calories} kcal
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right text-[#636B66]">
                        {food.protein}g
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right text-[#636B66]">
                        {food.carbs}g
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right text-[#636B66]">
                        {food.fat}g
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/foods/${food.id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline"
                        >
                          View <ArrowUpRight size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </PageContainer>
  );
}
