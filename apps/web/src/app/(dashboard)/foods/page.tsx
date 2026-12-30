"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Plus,
  Filter,
  Heart,
  Clock,
  ArrowRight,
  ExternalLink,
  Pencil,
  View,
  Image as ImageIcon,
} from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Food } from "@/types/index";
import { listCategoriesApi, listFoodsApi, setFoodFavoriteApi } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";
import { ContextPhoto } from "@/components/ui/ContextPhoto";

const CATEGORY_ALL = "All";
const DEFAULT_PAGE_SIZE = 100;

function foodIcon(name: string, category: string | null | undefined): string {
  const n = (name || "").toLowerCase();
  const c = (category || "").toLowerCase();
  const fruit = ["apple", "banana", "avocado", "strawberry", "fruit", "berry"];
  const protein = [
    "chicken",
    "salmon",
    "egg",
    "almond",
    "protein",
    "beef",
    "fish",
    "meat",
  ];
  const grain = ["rice", "oat", "quinoa", "grain", "bread", "pasta"];
  const dairy = ["yogurt", "milk", "cheese", "dairy"];
  const vegetable = ["broccoli", "spinach", "vegetable", "carrot", "kale"];
  for (const key of fruit) {
    if (n.includes(key) || c.includes(key)) return "🍎";
  }
  for (const key of protein) {
    if (n.includes(key) || c.includes(key)) return "🍗";
  }
  for (const key of grain) {
    if (n.includes(key) || c.includes(key)) return "🍚";
  }
  for (const key of dairy) {
    if (n.includes(key) || c.includes(key)) return "🥛";
  }
  for (const key of vegetable) {
    if (n.includes(key) || c.includes(key)) return "🥦";
  }
  return "🍽";
}

interface FoodCardPopupProps {
  food: Food;
  open: boolean;
  onClose: () => void;
  onToggleFavorite: () => void;
  onEditImage: () => void;
  isFavorite: boolean;
  loading: boolean;
  popupRef: React.RefObject<HTMLDivElement | null>;
}

function FoodCardPopup({
  food,
  open,
  onClose,
  onToggleFavorite,
  onEditImage,
  isFavorite,
  loading,
  popupRef,
}: FoodCardPopupProps) {
  return (
    <div
      ref={popupRef}
      role="menu"
      aria-label="Food actions"
      className="fixed z-[60] rounded-xl border border-border bg-card p-2 shadow-lg outline-none"
      style={{ display: open ? "block" : "none" }}
    >
      <div className="flex flex-col gap-1">
        <Link
          href={`/foods/${food.fullname}`}
          onClick={onClose}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-deep transition-colors hover:bg-section"
        >
          <View size={16} /> View details
        </Link>
        <button
          type="button"
          onClick={() => {
            onClose();
            onEditImage();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-text-deep transition-colors hover:bg-section"
        >
          <ImageIcon size={16} className="shrink-0" />
          Edit image
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-text-deep transition-colors hover:bg-section"
        >
          <Pencil size={16} className="shrink-0" />
          Edit food
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onToggleFavorite}
          aria-pressed={isFavorite}
          className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors disabled:opacity-60 disabled:pointer-events-none ${
            isFavorite
              ? "text-chart-rose bg-chart-rose-soft hover:bg-chart-rose/20"
              : "text-text-deep hover:bg-section hover:text-brand-blue-dark"
          }`}
        >
          <Heart size={16} fill={isFavorite ? "currentColor" : "none"} />
          {isFavorite ? "Remove from favorites" : "Save to favorites"}
        </button>
      </div>
    </div>
  );
}

interface FoodCardProps {
  food: Food;
  onToggleFavorite: (food: Food) => Promise<void>;
}

function FoodCard({ food, onToggleFavorite }: FoodCardProps) {
  const [popupOpen, setPopupOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(food.isFavorite ?? false);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [editingImage, setEditingImage] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  const handleToggleFavorite = async () => {
    setToggleLoading(true);
    try {
      await onToggleFavorite(food);
      setIsFavorite((prev) => !prev);
    } finally {
      setToggleLoading(false);
    }
  };

  const handleEditImage = () => {
    setEditingImage(true);
  };

  const macroLines = [
    { label: "P", value: food.protein, unit: "g", color: "text-brand-blue", dot: "bg-brand-blue" },
    { label: "C", value: food.carbs, unit: "g", color: "text-chart-cyan", dot: "bg-chart-cyan" },
    { label: "F", value: food.fat, unit: "g", color: "text-chart-purple", dot: "bg-chart-purple" },
  ];

  const positionPopup = () => {
    const cardEl = cardRef.current;
    const popupEl = popupRef.current;
    if (!cardEl || !popupEl) return;
    const rect = cardEl.getBoundingClientRect();
    const top = rect.bottom + 8;
    let left = rect.left;
    if (left + 220 > window.innerWidth) left = window.innerWidth - 220 - 12;
    if (left < 8) left = 8;
    popupEl.style.top = `${top}px`;
    popupEl.style.left = `${Math.max(8, left)}px`;
    popupEl.style.minWidth = `${rect.width}px`;
  };

  return (
    <>
      <div
        ref={cardRef}
        className="elevate food-card group cursor-pointer"
        onMouseEnter={() => {
          setPopupOpen(true);
          positionPopup();
        }}
        onMouseLeave={() => setPopupOpen(false)}
        onFocus={() => {
          setPopupOpen(true);
          positionPopup();
        }}
        onBlur={() => setPopupOpen(false)}
      >
        <div className="food-card__media relative">
          {food.image ? (
            <Image
              src={food.image}
              alt={food.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 240px"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-brand-blue-soft text-brand-blue">
              <span className="text-4xl" aria-hidden>
                {foodIcon(food.name, food.category)}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent/10 to-black/20" />
          <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/50 px-1.5 text-[9px] font-semibold text-white">
              <Clock size={9} />
            </span>
            <span className="text-xs font-medium text-white">
              {food.servingSize} {food.servingUnit}
            </span>
          </div>
          <div className="absolute top-2 right-2 z-10">
            <button
              type="button"
              aria-pressed={isFavorite}
              aria-label={
                isFavorite ? "Remove from favorites" : "Add to favorites"
              }
              onClick={(e) => {
                e.stopPropagation();
                handleToggleFavorite();
              }}
              disabled={toggleLoading}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-card transition-colors disabled:opacity-60 ${
                isFavorite
                  ? "border-chart-rose text-chart-rose bg-chart-rose-soft"
                  : "border-border text-text-muted hover:bg-section hover:text-text-deep"
              }`}
            >
              <Heart size={15} fill={isFavorite ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="text-sm font-semibold text-text-deep truncate">
              {food.name}
            </h3>
            <Badge
              className="shrink-0"
              variant={food.category ? "default" : "secondary"}
            >
              {food.category || "Other"}
            </Badge>
          </div>
          <p className="text-[11px] text-text-muted truncate">
            {food.brand ? `${food.brand} · ` : ""}{food.cuisine || ""}
          </p>
          <div className="mt-3 flex gap-1">
            {macroLines.map((m) => (
              <span
                key={m.label}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${m.color} ${m.dot}-soft`}
              >
                <span className="h-1.5 w-1.5 rounded-full" aria-hidden />
                {m.label} {m.value}{m.unit.replace("g", "")}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="text-right">
              <p className="tabular-nums text-lg font-bold text-text-deep">
                {food.calories} kcal
              </p>
            </div>
            <Link
              href={`/foods/${food.fullname}`}
              className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-section hover:text-brand-blue-dark"
              aria-label="View details"
            >
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
      <FoodCardPopup
        food={food}
        open={popupOpen}
        onClose={() => setPopupOpen(false)}
        onToggleFavorite={handleToggleFavorite}
        onEditImage={handleEditImage}
        isFavorite={isFavorite}
        loading={toggleLoading}
        popupRef={popupRef}
      />
      {editingImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 z-[99] bg-black/40 backdrop-blur-sm"
            onClick={() => setEditingImage(false)}
          />
          <div className="relative z-[100] w-full max-w-md mx-4 rounded-xl border border-border bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold tracking-tight text-text-deep">
              Edit image
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Replace the photo for {food.name}.
            </p>
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-text-deep block mb-1">
                  Image URL
                </span>
                <input
                  type="url"
                  placeholder="https://example.com/food.jpg"
                  className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-text-deep outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingImage(false)}
                className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-text-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue-dark"
              >
                Save image
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const FoodCardMemo = memo(FoodCard);

export default function FoodsPage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [categories, setCategories] = useState<string[]>([CATEGORY_ALL]);
  const [query, setQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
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

  const filtersRef = useRef({
    selectedCategory,
    dietaryType,
    highProtein,
    lowCalorie,
    favoritesOnly,
    sort,
  });

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    filtersRef.current = {
      selectedCategory,
      dietaryType,
      highProtein,
      lowCalorie,
      favoritesOnly,
      sort,
    };
  }, [selectedCategory, dietaryType, highProtein, lowCalorie, favoritesOnly, sort]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(count / pageSize)),
    [count, pageSize],
  );

  const loadFoods = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError("");
    try {
      const category =
        filtersRef.current.selectedCategory === CATEGORY_ALL
          ? undefined
          : filtersRef.current.selectedCategory;
      const data = await listFoodsApi(
        {
          search: searchQuery || undefined,
          category,
          dietary_type:
            filtersRef.current.dietaryType === "all"
              ? undefined
              : filtersRef.current.dietaryType,
          high_protein: filtersRef.current.highProtein ? "1" : undefined,
          low_calorie: filtersRef.current.lowCalorie ? "1" : undefined,
          favorites: filtersRef.current.favoritesOnly ? "1" : undefined,
          sort: filtersRef.current.sort,
          page: String(page),
          page_size: String(pageSize),
        },
        { signal: controller.signal },
      );
      setFoods(data.results);
      setCount(data.count);
      setHasPrevious(!!data.previous);
      setHasNext(!!data.next);
    } catch (err: any) {
      if (err.name === "AbortError") return;
      setError(err.message || "Failed to load foods. Please try again.");
      setFoods([]);
      setCount(0);
      setHasPrevious(false);
      setHasNext(false);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setLoading(false);
    }
  }, [page, searchQuery, pageSize]);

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
  }, [loadCategories]);

  useEffect(() => {
    setPage(1);
  }, [
    searchQuery,
    selectedCategory,
    dietaryType,
    highProtein,
    lowCalorie,
    favoritesOnly,
    sort,
  ]);

  useEffect(() => {
    loadFoods();
  }, [loadFoods]);

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  const handleSearchChange = useCallback(
    (value: string) => {
      setQuery(value);
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        setSearchQuery(value);
        setPage(1);
      }, 300);
    },
    [],
  );

  const toggleFavorite = useCallback(
    async (food: Food) => {
      await setFoodFavoriteApi(food.fullname, !food.isFavorite);
      setFoods((current) =>
        current.map((f) =>
          f.fullname === food.fullname
            ? { ...f, isFavorite: !f.isFavorite }
            : f,
        ),
      );
      if (filtersRef.current.favoritesOnly) {
        setCount((c) => Math.max(0, c - 1));
      }
    },
    [],
  );

  const from = Math.min((page - 1) * pageSize + 1, count);
  const to = Math.min(page * pageSize, count);

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <Skeleton key={i} className="h-80 w-full rounded-xl" />
            ))}
          </div>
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
        <section className="relative isolate overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm mb-4">
          <ContextPhoto
            src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1200&auto=format&fit=crop&q=80"
            alt="Fresh vegetables arranged for a meal"
            className="absolute inset-y-0 right-0 z-0 h-full w-[38%] object-cover object-center opacity-40"
          />
          <div className="pointer-events-none absolute -right-4 -top-4 z-[2] h-32 w-32 rounded-full bg-chart-teal/10 blur-[60px]" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-[11px] font-medium text-text-muted tracking-tight uppercase">
                Food Database
              </p>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-text-deep sm:text-4xl">
                Explore Foods
              </h2>
              <p className="mt-1 max-w-md text-sm text-text-muted">
                Find detailed nutrition info and save your favorites.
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
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search foods by name..."
                  className="w-full rounded-lg border border-border bg-input pl-10 pr-3 py-2 text-sm text-text-deep placeholder:text-text-light outline-none transition-colors focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20"
                />
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Pagination controls — directly below the banner */}
      {count > 0 && (
        <Reveal delayMs={80}>
          <div className="mt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-xs text-text-muted">
              Showing {from}-{to} of {count}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!hasPrevious || page === 1}
                onClick={() => setPage(page - 1)}
                aria-label="Previous page"
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors disabled:opacity-50 disabled:pointer-events-none ${
                  !hasPrevious || page === 1
                    ? "border border-border bg-section text-text-muted"
                    : "bg-brand-blue text-text-inverse hover:bg-brand-blue-dark"
                }`}
              >
                <ArrowRight size={16} className="-ml-0.5 rotate-180" />
              </button>
              <span className="text-xs font-medium text-text-deep">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={!hasNext}
                onClick={() => setPage(page + 1)}
                aria-label="Next page"
                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors disabled:opacity-50 disabled:pointer-events-none ${
                  !hasNext
                    ? "border border-border bg-section text-text-muted"
                    : "bg-brand-blue text-text-inverse hover:bg-brand-blue-dark"
                }`}
              >
                <ArrowRight size={16} className="ml-0.5" />
              </button>
            </div>
          </div>
        </Reveal>
      )}

      {/* Filters */}
      <Reveal delayMs={120}>
        <div className="mt-6 flex items-center gap-3">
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
          <div className="mt-4 rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="space-y-2">
                <p className="text-[10px] font-semibold text-text-muted tracking-tight uppercase">
                  Category
                </p>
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
                <p className="text-[10px] font-semibold text-text-muted tracking-tight uppercase">
                  Dietary Type
                </p>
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
                <p className="text-[10px] font-semibold text-text-muted tracking-tight uppercase">
                  Sort By
                </p>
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
                  onClick={() => setHighProtein((v) => !v)}
                  className={`w-full rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    highProtein ? "border-brand-blue bg-brand-blue-soft text-brand-blue-dark" : "border-border bg-input text-text-muted hover:bg-section"
                  }`}
                >
                  High protein
                </button>
                <button
                  type="button"
                  onClick={() => setLowCalorie((v) => !v)}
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

      {/* Food card grid */}
      <Reveal delayMs={140}>
        <div className="mt-6 grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
          {foods.length === 0 ? (
            <EmptyState
              icon={<ExternalLink size={20} />}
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
            <>
              {foods.map((food) => (
                <FoodCardMemo
                  key={food.id}
                  food={food}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </>
          )}
        </div>
      </Reveal>
    </PageContainer>
  );
}
