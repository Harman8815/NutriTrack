"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  ArrowUpRight,
  UtensilsCrossed,
  Heart,
  Filter,
  Clock,
} from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { ContextPhoto } from "@/components/ui/ContextPhoto";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Food } from "@/types/index";
import { listCategoriesApi, listFoodsApi, setFoodFavoriteApi } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";

const CATEGORY_ALL = "All";
const DEFAULT_PAGE_SIZE = 20;

export default function FoodsPage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [categories, setCategories] = useState<string[]>([CATEGORY_ALL]);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>(CATEGORY_ALL);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(DEFAULT_PAGE_SIZE);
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
  const [filtersOpen, setFiltersOpen] = useState(false);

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

  const toggleFavorite = async (identifier: string, favorite: boolean) => {
    await setFoodFavoriteApi(identifier, favorite);
    await loadFoods();
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {error && (
        <div className="mb-4 rounded-xl border border-error-soft bg-error-soft px-4 py-3 text-sm text-text-deep">
          {error}
        </div>
      )}

      {/* Hero + search */}
      <Reveal>
        <section className="relative isolate overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm mb-6">
          <ContextPhoto
            src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000&auto=format&fit=crop&q=80"
            alt="Fresh vegetables arranged for a meal"
            className="absolute inset-y-0 right-0 z-0 h-full w-[38%] object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-[52%] bg-gradient-to-r from-card via-card/70 to-transparent" />
          <div
            className="pointer-events-none absolute -right-4 -top-4 z-[2] h-32 w-32 rounded-full bg-chart-teal/10 blur-[60px]"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-[11px] font-medium text-text-muted tracking-tight uppercase">
                Food Catalog
              </p>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-text-deep sm:text-4xl">
                Explore Foods
              </h2>
              <p className="mt-1 max-w-md text-sm text-text-muted">
                Find detailed nutrition info for thousands of foods.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/nutrition"
                className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-3 py-2 text-xs font-medium text-text-inverse hover:bg-brand-blue-dark"
              >
                <Plus size={14} className="mr-1" />
                Log Food
              </Link>
              <div className="relative flex-1 max-w-sm">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search foods by name..."
                  className="w-full rounded-lg border border-border bg-input pl-10 pr-3 py-2 text-sm text-text-deep placeholder:text-text-light outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                />
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Filters */}
      <Reveal delayMs={80}>
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className="flex items-center gap-2 rounded-lg border border-border bg-input px-3 py-2 text-xs font-medium text-text-deep transition-colors hover:bg-section"
          >
            <Filter size={14} className="mr-1" />
            Filters
            <span className={`ml-1 h-1.5 w-1.5 rounded-full ${filtersOpen ? "bg-brand-blue" : "bg-border-soft"}`} />
          </button>
          <div className="hidden md:block flex items-center gap-2 border-l border-border pl-2">
            <span className="text-[10px] font-medium text-text-muted uppercase">
              {selectedCategory}
            </span>
            {dietaryType !== "all" && (
              <span className="rounded-full bg-section px-1.5 py-0.5 text-[10px] text-text-muted">
                {dietaryType}
              </span>
            )}
            {highProtein && <span className="text-chart-teal">High Protein</span>}
            {lowCalorie && <span className="text-chart-orange">Low Calorie</span>}
            {favoritesOnly && <span className="text-chart-purple">Favorites</span>}
          </div>
        </div>

        {filtersOpen && (
          <div className="mb-6 rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="space-y-2">
                <p className="text-[10px] font-semibold text-text-muted tracking-tight uppercase">Category</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-brand-blue bg-brand-blue-soft text-brand-blue-dark"
                            : "border-border bg-input text-text-muted hover:bg-section"
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-semibold text-text-muted tracking-tight uppercase">Dietary Type</p>
                <select
                  value={dietaryType}
                  onChange={(e) => setDietaryType(e.target.value)}
                  className="w-full rounded-lg border border-border bg-input px-3 py-2 text-xs font-medium text-text-deep outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                >
                  <option value="all">All diets</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="non_vegetarian">Non-vegetarian</option>
                </select>
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-semibold text-text-muted tracking-tight uppercase">Sort By</p>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full rounded-lg border border-border bg-input px-3 py-2 text-xs font-medium text-text-deep outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                >
                  <option value="name">Name</option>
                  <option value="calories_desc">Calories high to low</option>
                  <option value="protein_desc">Protein high to low</option>
                  <option value="recent">Recently added</option>
                </select>
              </div>
              <div className="space-y-2 flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setHighProtein((v) => !v);
                  }}
                  className={`w-full rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    highProtein ? "border-brand-blue bg-brand-blue-soft text-brand-blue-dark" : "border-border bg-input text-text-muted hover:bg-section"
                  }`}
                >
                  High protein
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLowCalorie((v) => !v);
                  }}
                  className={`w-full rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    lowCalorie ? "border-chart-orange bg-chart-orange-soft text-chart-orange-dark" : "border-border bg-input text-text-muted hover:bg-section"
                  }`}
                >
                  Low calorie
                </button>
                <button
                  type="button"
                  onClick={() => setFavoritesOnly((v) => !v)}
                  className="inline-flex items-center gap-1.5 w-full rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                >
                  <Heart size={12} />
                  Favorites
                </button>
              </div>
            </div>
          </div>
        )}
      </Reveal>

      {/* Food list */}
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
              className="rounded-lg border border-border bg-input px-3.5 py-1.5 text-xs font-medium text-text-deep hover:bg-section"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <Reveal delayMs={100}>
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border-soft bg-section text-[10px] font-semibold tracking-tight text-text-muted uppercase">
                  <tr>
                    <th className="px-4 py-3">Food</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3 text-right">Calories</th>
                    <th className="px-3 py-3 text-right">Protein</th>
                    <th className="px-3 py-3 text-right">Carbs</th>
                    <th className="px-3 py-3 text-right">Fat</th>
                    <th className="px-3 py-3 text-center">Favorite</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft">
                  {foods.map((food) => (
                    <tr key={food.id} className="transition-colors hover:bg-section">
                      <td className="px-4 py-3.5 font-medium text-text-deep">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-blue-soft text-brand-blue text-base"
                          >
                            {food.icon}
                          </span>
                          <span>{food.name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className="inline-flex rounded-md border border-border-soft bg-input px-2 py-0.5 text-[10px] font-medium text-text-deep"
                        >
                          {food.category}
                        </span>
                      </td>
                      <td className="tabular-nums px-3 py-3.5 text-right text-text-muted">
                        {food.servingSize} {food.servingUnit}
                      </td>
                      <td className="tabular-nums px-3 py-3.5 text-right font-semibold text-text-deep">
                        {food.calories} kcal
                      </td>
                      <td className="tabular-nums px-3 py-3.5 text-right text-text-muted">
                        {food.protein}g
                      </td>
                      <td className="tabular-nums px-3 py-3.5 text-right text-text-muted">
                        {food.carbs}g
                      </td>
                      <td className="tabular-nums px-3 py-3.5 text-right text-text-muted">
                        {food.fat}g
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(food.fullname, !food.isFavorite)}
                          aria-label={food.isFavorite ? "Remove from favorites" : "Add to favorites"}
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                            food.isFavorite
                              ? "bg-chart-rose text-text-inverse"
                              : "bg-input text-text-muted hover:bg-section hover:text-text-deep"
                          }`}
                        >
                          <Heart
                            size={13}
                            fill={food.isFavorite ? "currentColor" : "none"}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/foods/${food.fullname}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-brand-blue hover:underline"
                        >
                          View <ArrowUpRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      )}

      {count > 0 && (
        <div className="border-t border-border-soft pt-4">
          <Pagination
            page={page}
            totalPages={totalPages}
            count={count}
            pageSize={pageSize}
            hasPrevious={hasPrevious}
            hasNext={hasNext}
            onChange={setPage}
          />
        </div>
      )}
    </PageContainer>
  );
}
