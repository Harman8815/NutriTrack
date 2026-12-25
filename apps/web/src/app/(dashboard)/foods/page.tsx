"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  ArrowUpRight,
  UtensilsCrossed,
  Heart,
} from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Food } from "@/types/index";
import { listCategoriesApi, listFoodsApi, setFoodFavoriteApi } from "@/lib/api";

const CATEGORY_ALL = "All";
const DEFAULT_PAGE_SIZE = 20;

export default function FoodsPage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [categories, setCategories] = useState<string[]>([CATEGORY_ALL]);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<string>(CATEGORY_ALL);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [count, setCount] = useState(0);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [hasNext, setHasNext] = useState(false);
  const [dietaryType, setDietaryType] = useState("all");
  const [sort, setSort] = useState("name");
  const [highProtein, setHighProtein] = useState(false);
  const [lowCalorie, setLowCalorie] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(count / pageSize)),
    [count, pageSize],
  );

  const loadFoods = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const category =
        selectedCategory === CATEGORY_ALL ? undefined : selectedCategory;
      const data = await listFoodsApi({
        search: query || undefined,
        category,
        dietary_type: dietaryType === "all" ? undefined : dietaryType,
        high_protein: highProtein ? "1" : undefined,
        low_calorie: lowCalorie ? "1" : undefined,
        favorites: favoritesOnly ? "1" : undefined,
        sort,
        page: String(page),
        page_size: String(pageSize),
      });
      setFoods(data.results);
      setCount(data.count);
      setHasPrevious(!!data.previous);
      setHasNext(!!data.next);
    } catch (err: any) {
      setError(err.message || "Failed to load foods. Please try again.");
      setFoods([]);
      setCount(0);
      setHasPrevious(false);
      setHasNext(false);
    } finally {
      setLoading(false);
    }
  }, [
    query,
    selectedCategory,
    dietaryType,
    highProtein,
    lowCalorie,
    favoritesOnly,
    sort,
    page,
    pageSize,
  ]);

  const loadCategories = useCallback(async () => {
    try {
      const data = await listCategoriesApi();
      setCategories([CATEGORY_ALL, ...data.map((c) => c.name)]);
    } catch {
      setCategories([CATEGORY_ALL]);
    }
  }, []);

  useEffect(() => {
    loadCategories();
    loadFoods();
  }, [loadCategories, loadFoods]);

  useEffect(() => {
    setPage(1);
  }, [query]);
  useEffect(() => {
    setPage(1);
  }, [
    selectedCategory,
    dietaryType,
    highProtein,
    lowCalorie,
    favoritesOnly,
    sort,
  ]);

  const resetPagination = () => setPage(1);

  const toggleFavorite = async (foodId: string, favorite: boolean) => {
    await setFoodFavoriteApi(foodId, favorite);
    await loadFoods();
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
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
              {error && <p className="mb-2 text-xs text-[#C46A4A]">{error}</p>}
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

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((category) => {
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
              <select
                value={dietaryType}
                onChange={(event) => setDietaryType(event.target.value)}
                className="rounded-lg border border-[#E5E1D8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#636B66]"
                aria-label="Dietary type"
              >
                <option value="all">All diets</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="non_vegetarian">Non-vegetarian</option>
              </select>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="rounded-lg border border-[#E5E1D8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#636B66]"
                aria-label="Sort foods"
              >
                <option value="name">Name</option>
                <option value="calories_desc">Calories high to low</option>
                <option value="protein_desc">Protein high to low</option>
                <option value="recent">Recently added</option>
              </select>
              <button
                type="button"
                onClick={() => setHighProtein((value) => !value)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${highProtein ? "bg-[#1B4332] text-white" : "bg-[#F4F1EA] text-[#636B66]"}`}
              >
                High protein
              </button>
              <button
                type="button"
                onClick={() => setLowCalorie((value) => !value)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${lowCalorie ? "bg-[#1B4332] text-white" : "bg-[#F4F1EA] text-[#636B66]"}`}
              >
                Low calorie
              </button>
              <button
                type="button"
                onClick={() => setFavoritesOnly((value) => !value)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${favoritesOnly ? "bg-[#1B4332] text-white" : "bg-[#F4F1EA] text-[#636B66]"}`}
              >
                <Heart size={12} /> Favorites
              </button>
            </div>
          </div>
        </Card>

        {/* Food List */}
        {foods.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed size={20} />}
            title="No matching foods found"
            description="Try adjusting your search query or selecting a different category."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory(CATEGORY_ALL);
                  setDietaryType("all");
                  setSort("name");
                  setHighProtein(false);
                  setLowCalorie(false);
                  setFavoritesOnly(false);
                  setPage(1);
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
                    <th className="px-3 py-3 text-center">Favorite</th>
                    <th className="px-5 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F1EA]">
                  {foods.map((food) => (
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
                      <td className="px-3 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            toggleFavorite(food.id, !food.isFavorite)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8C948E] transition-colors hover:bg-[#F4F1EA] hover:text-[#A34F46]"
                          aria-label={
                            food.isFavorite
                              ? "Remove from favorites"
                              : "Add to favorites"
                          }
                        >
                          <Heart
                            size={16}
                            fill={food.isFavorite ? "currentColor" : "none"}
                          />
                        </button>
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

        {count > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            count={count}
            pageSize={pageSize}
            hasPrevious={hasPrevious}
            hasNext={hasNext}
            onChange={setPage}
          />
        )}
      </div>
    </PageContainer>
  );
}
