"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  Flame,
  Heart,
  ImagePlus,
  Info,
  Leaf,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Utensils,
  X,
} from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import {
  createMealApi,
  getFoodFavoriteApi,
  isAuthenticated,
  listCategoriesApi,
  removeFoodImageApi,
  setFoodFavoriteApi,
  updateFoodApi,
  updateFoodImageApi,
} from "@/lib/api";
import {
  getMacroEnergyShares,
  scaleNutritionForGrams,
} from "@/lib/food-nutrition";
import {
  buildFoodUpdatePayload,
  type FoodEditorField,
} from "@/lib/food-editor";
import type { Food, FoodNutritionValues } from "@/types/index";

interface FoodDetailClientProps {
  initialFood: Food;
}

type EditorSection = "identity" | "serving" | "macros" | "micros" | "about";
type NutritionKey = keyof FoodNutritionValues;
type FieldDefinition = FoodEditorField;

type NutritionView = "serving" | "100g" | "custom";

const NUTRIENTS: { key: NutritionKey; label: string; unit: string }[] = [
  { key: "calories", label: "Calories", unit: "kcal" },
  { key: "protein_g", label: "Protein", unit: "g" },
  { key: "carbs_g", label: "Carbohydrates", unit: "g" },
  { key: "fat_g", label: "Fat", unit: "g" },
  { key: "fiber_g", label: "Fiber", unit: "g" },
  { key: "sugar_g", label: "Sugar", unit: "g" },
  { key: "saturated_fat_g", label: "Saturated fat", unit: "g" },
  { key: "sodium_mg", label: "Sodium", unit: "mg" },
  { key: "potassium_mg", label: "Potassium", unit: "mg" },
  { key: "cholesterol_mg", label: "Cholesterol", unit: "mg" },
  { key: "calcium_mg", label: "Calcium", unit: "mg" },
  { key: "iron_mg", label: "Iron", unit: "mg" },
  { key: "magnesium_mg", label: "Magnesium", unit: "mg" },
  { key: "phosphorus_mg", label: "Phosphorus", unit: "mg" },
  { key: "zinc_mg", label: "Zinc", unit: "mg" },
  { key: "selenium_mcg", label: "Selenium", unit: "mcg" },
  { key: "vitamin_a_mcg", label: "Vitamin A", unit: "mcg" },
  { key: "vitamin_c_mg", label: "Vitamin C", unit: "mg" },
  { key: "vitamin_d_mcg", label: "Vitamin D", unit: "mcg" },
  { key: "vitamin_e_mg", label: "Vitamin E", unit: "mg" },
  { key: "vitamin_k_mcg", label: "Vitamin K", unit: "mcg" },
  { key: "thiamin_mg", label: "Thiamin (B1)", unit: "mg" },
  { key: "riboflavin_mg", label: "Riboflavin (B2)", unit: "mg" },
  { key: "niacin_mg", label: "Niacin (B3)", unit: "mg" },
  { key: "vitamin_b6_mg", label: "Vitamin B6", unit: "mg" },
  { key: "folate_mcg", label: "Folate", unit: "mcg" },
  { key: "vitamin_b12_mcg", label: "Vitamin B12", unit: "mcg" },
];

const MICRONUTRIENTS = [
  "vitamin_e_mg",
  "magnesium_mg",
  "calcium_mg",
  "potassium_mg",
  "iron_mg",
  "zinc_mg",
  "vitamin_c_mg",
  "vitamin_d_mcg",
  "folate_mcg",
] as const satisfies readonly NutritionKey[];

const EDIT_FIELDS: Record<EditorSection, FieldDefinition[]> = {
  identity: [
    { key: "name", label: "Food name" },
    { key: "brand", label: "Brand" },
    { key: "category", label: "Category", type: "select" },
    { key: "cuisine", label: "Cuisine" },
    {
      key: "dietary_type",
      label: "Dietary type",
      type: "select",
      options: [
        { label: "Unspecified", value: "" },
        { label: "Vegetarian", value: "vegetarian" },
        { label: "Vegan", value: "vegan" },
        { label: "Non-vegetarian", value: "non_vegetarian" },
      ],
    },
  ],
  serving: [
    {
      key: "default_serving_size",
      label: "Default serving size",
      type: "number",
      step: "0.01",
    },
    { key: "default_serving_unit", label: "Serving unit", type: "select" },
    {
      key: "gram_equivalent",
      label: "Serving weight",
      type: "number",
      step: "0.01",
      unit: "g",
      nullable: true,
    },
    {
      key: "ml_equivalent",
      label: "Serving volume",
      type: "number",
      step: "0.01",
      unit: "ml",
      nullable: true,
    },
    {
      key: "nutrition.serving_quantity",
      label: "Nutrition basis quantity",
      type: "number",
      step: "0.01",
    },
    {
      key: "nutrition.serving_unit",
      label: "Nutrition basis unit",
      type: "select",
    },
  ],
  macros: [
    {
      key: "nutrition.calories",
      label: "Calories",
      type: "number",
      step: "0.01",
      unit: "kcal",
      nullable: true,
    },
    {
      key: "nutrition.protein_g",
      label: "Protein",
      type: "number",
      step: "0.01",
      unit: "g",
      nullable: true,
    },
    {
      key: "nutrition.carbs_g",
      label: "Carbohydrates",
      type: "number",
      step: "0.01",
      unit: "g",
      nullable: true,
    },
    {
      key: "nutrition.fat_g",
      label: "Fat",
      type: "number",
      step: "0.01",
      unit: "g",
      nullable: true,
    },
  ],
  micros: NUTRIENTS.filter(
    (item) => !["calories", "protein_g", "carbs_g", "fat_g"].includes(item.key),
  ).map((item) => ({
    key: `nutrition.${item.key}`,
    label: item.label,
    type: "number",
    step: "0.01",
    unit: item.unit,
    nullable: true,
  })),
  about: [
    { key: "description", label: "About this food", type: "textarea" },
    { key: "best_enjoyed", label: "Best enjoyed", type: "textarea" },
  ],
};

const SECTION_TITLES: Record<EditorSection, string> = {
  identity: "Food details",
  serving: "Serving information",
  macros: "Macronutrients",
  micros: "Micronutrients",
  about: "Food notes",
};

function localDateValue(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatValue(value: number | null | undefined, unit: string): string {
  if (value == null || !Number.isFinite(value)) return "Unavailable";
  const formatted = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 2,
  }).format(value);
  return unit ? `${formatted} ${unit}` : formatted;
}

function fieldValue(food: Food, key: string): string {
  if (key.startsWith("nutrition.")) {
    const nutritionKey = key.slice("nutrition.".length) as keyof NonNullable<
      Food["nutrition"]
    >;
    const value = food.nutrition?.[nutritionKey];
    return value == null ? "" : String(value);
  }
  if (key === "category") return food.categorySlug ?? "";
  if (key === "brand") return food.brand ?? "";
  if (key === "default_serving_size") return String(food.servingSize);
  if (key === "default_serving_unit") return food.servingUnit;
  if (key === "dietary_type") return food.dietaryType ?? "";
  if (key === "best_enjoyed") return food.bestEnjoyed ?? "";
  if (key === "cuisine") return food.cuisine ?? "";
  if (key === "gram_equivalent" || key === "ml_equivalent") {
    const value =
      key === "gram_equivalent" ? food.gramEquivalent : food.mlEquivalent;
    return value == null ? "" : String(value);
  }
  const value = (food as unknown as Record<string, unknown>)[key];
  return value == null ? "" : String(value);
}

function EditAction({
  onClick,
  label,
}: {
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Edit ${label}`}
      title={`Edit ${label}`}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-text-muted transition bg-section hover:text-brand-blue-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-dark"
    >
      <Pencil size={15} />
    </button>
  );
}

export default function FoodDetailClient({
  initialFood,
}: FoodDetailClientProps) {
  const router = useRouter();
  const [food, setFood] = useState(initialFood);
  const [foodImageFailed, setFoodImageFailed] = useState(false);
  const [categories, setCategories] = useState<
    { id: string; name: string; slug: string }[]
  >([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [editor, setEditor] = useState<EditorSection | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [activeView, setActiveView] = useState<NutritionView>("serving");
  const [customGrams, setCustomGrams] = useState("28");
  const [imageDialog, setImageDialog] = useState(false);
  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [imageDimensionsError, setImageDimensionsError] = useState("");
  const [imageSaving, setImageSaving] = useState(false);
  const [mealDialog, setMealDialog] = useState(false);
  const [mealDate, setMealDate] = useState(localDateValue);
  const [mealType, setMealType] = useState<
    "breakfast" | "lunch" | "dinner" | "snack"
  >("lunch");
  const [mealQuantity, setMealQuantity] = useState("1");
  const [mealSaving, setMealSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setFoodImageFailed(false);
  }, [food.image]);

  useEffect(() => {
    const signedIn = isAuthenticated();
    setAuthenticated(signedIn);
    if (signedIn) {
      getFoodFavoriteApi(initialFood.fullname)
        .then((result) => setFavorite(result.is_favorite))
        .catch(() => undefined);
    }
    listCategoriesApi()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, [initialFood.fullname]);

  useEffect(() => {
    if (imageFile) {
      const objectUrl = URL.createObjectURL(imageFile);
      setImagePreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setImagePreview(imageUrl.trim());
  }, [imageFile, imageUrl]);

  const perServing = useMemo(() => {
    if (food.nutritionPerServing) return food.nutritionPerServing;
    if (
      food.nutrition &&
      food.nutrition.serving_unit === food.servingUnit &&
      food.nutrition.serving_quantity === food.servingSize
    ) {
      return food.nutrition;
    }
    return null;
  }, [food]);

  const selectedNutrition = useMemo(() => {
    if (activeView === "100g") return food.nutritionPer100g ?? null;
    if (activeView === "custom") {
      return scaleNutritionForGrams(food.nutritionPer100g, Number(customGrams));
    }
    return perServing;
  }, [activeView, customGrams, food.nutritionPer100g, perServing]);

  const macros = useMemo(
    () => getMacroEnergyShares(selectedNutrition),
    [selectedNutrition],
  );
  const donutStyle = useMemo(() => {
    if (macros.some((macro) => macro.percentage == null)) return undefined;
    let cursor = 0;
    const colors = ["bg-brand-blue", "bg-brand-blue", "bg-chart-orange"];
    const segments = macros.map((macro, index) => {
      const start = cursor;
      cursor += macro.percentage ?? 0;
      return `${colors[index]} ${start}% ${cursor}%`;
    });
    return { background: `conic-gradient(${segments.join(", ")})` };
  }, [macros]);

  function openEditor(section: EditorSection) {
    setError("");
    setNotice("");
    setFormValues(
      Object.fromEntries(
        EDIT_FIELDS[section].map((field) => [
          field.key,
          fieldValue(food, field.key),
        ]),
      ),
    );
    setEditor(section);
  }

  async function saveSection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    setSaving(true);
    setError("");
    const result = buildFoodUpdatePayload(EDIT_FIELDS[editor], formValues);
    if (result.error || !result.payload) {
      setSaving(false);
      setError(result.error || "Review the food values and try again.");
      return;
    }

    try {
      const updated = await updateFoodApi(food.fullname, result.payload);
      setFood(updated);
      setEditor(null);
      setNotice("Food details saved.");
      if (updated.fullname !== food.fullname)
        router.replace(`/foods/${encodeURIComponent(updated.fullname)}`);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not save food details.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleFavorite() {
    if (!authenticated) {
      setError("Sign in to save foods to your favorites.");
      return;
    }
    setFavoriteBusy(true);
    setError("");
    try {
      const result = await setFoodFavoriteApi(food.fullname, !favorite);
      setFavorite(result.is_favorite);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Could not update favorite.",
      );
    } finally {
      setFavoriteBusy(false);
    }
  }

  function openImageEditor() {
    setImageMode("upload");
    setImageFile(null);
    setImageUrl("");
    setImageDimensionsError("");
    setError("");
    setImageDialog(true);
  }

  async function saveImage() {
    if (!imageFile && !imageUrl.trim()) {
      setError("Choose an image file or enter an image URL.");
      return;
    }
    if (imageFile && imageDimensionsError) {
      setError(imageDimensionsError);
      return;
    }
    if (!authenticated) {
      setError("Sign in to update food images.");
      return;
    }
    setImageSaving(true);
    setError("");
    try {
      const result = await updateFoodImageApi(
        food.fullname,
        imageFile ?? imageUrl.trim(),
      );
      setFood((current) => ({ ...current, image: result.image }));
      setImageDialog(false);
      setNotice("Food image updated.");
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Could not save this image.",
      );
    } finally {
      setImageSaving(false);
    }
  }

  async function removeImage() {
    if (!authenticated) {
      setError("Sign in to update food images.");
      return;
    }
    setImageSaving(true);
    setError("");
    try {
      await removeFoodImageApi(food.fullname);
      setFood((current) => ({ ...current, image: "" }));
      setImageDialog(false);
      setNotice("Food image removed.");
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not remove this image.",
      );
    } finally {
      setImageSaving(false);
    }
  }

  async function addToMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const quantity = Number(mealQuantity);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError("Enter a serving quantity greater than zero.");
      return;
    }
    if (!authenticated) {
      setError("Sign in to add foods to your meal log.");
      return;
    }
    setMealSaving(true);
    setError("");
    try {
      const now = new Date();
      const recordedTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      await createMealApi({
        meal_date: mealDate,
        meal_type: mealType,
        recorded_time: recordedTime,
        notes: "",
        items: [{ food_id: food.id, quantity, serving_unit: food.servingUnit }],
      });
      setMealDialog(false);
      setNotice("Added to your meal log.");
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Could not add this food.",
      );
    } finally {
      setMealSaving(false);
    }
  }

  const servingLabel = `${food.servingSize} ${food.servingUnit}`;
  const selectedAmountLabel =
    activeView === "100g"
      ? "Per 100 g"
      : activeView === "custom"
        ? `${customGrams || "0"} g custom serving`
        : `Per ${servingLabel}`;
  const servings = perServing;
  const servingsEnergy = servings?.calories;
  const tags = [food.cuisine, food.dietaryType?.replaceAll("_", " ")]
    .filter(Boolean)
    .map((tag) => tag!.replace(/\b\w/g, (letter) => letter.toUpperCase()));

  return (
    <PageContainer>
      <div className="space-y-4 pb-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-text-muted"
        >
          <Link href="/dashboard" className="transition hover:text-brand-blue-dark">
            Dashboard
          </Link>
          <span aria-hidden="true">›</span>
          <Link href="/foods" className="transition hover:text-brand-blue-dark">
            Food Database
          </Link>
          <span aria-hidden="true">›</span>
          <span className="font-semibold text-text-deep">{food.name}</span>
        </nav>

        {(notice || error) && (
          <div
            className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${error ? "border-error bg-error-soft text-error" : "border-border bg-section text-brand-blue-dark"}`}
            role={error ? "alert" : "status"}
          >
            <span>{error || notice}</span>
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => {
                setError("");
                setNotice("");
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        <section className="grid gap-3 xl:grid-cols-[minmax(250px,0.9fr)_minmax(380px,1.35fr)_minmax(300px,1.15fr)]">
          <div className="group relative min-h-[260px] overflow-hidden rounded-xl border border-border bg-[radial-gradient(ellipse_at_25%_30%,var(--brand-blue-soft)_0%,var(--bg-section)_44%,var(--bg-card)_100%)] shadow-sm sm:min-h-[320px] xl:min-h-[280px]">
            {food.image && !foodImageFailed ? (
              <Image
                src={food.image}
                alt={food.name}
                fill
                unoptimized
                sizes="(max-width: 1280px) 100vw, 30vw"
                className="object-cover"
                onError={() => setFoodImageFailed(true)}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden text-center">
                <div className="absolute -right-10 -top-12 h-48 w-48 rounded-full border-[26px] border-brand-blue/25" />
                <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full border-[30px] border-brand-blue-dark/10" />
                <span
                  className="relative text-8xl drop-shadow-sm"
                  aria-hidden="true"
                >
                  {food.icon}
                </span>
                <span className="relative mt-3 max-w-[80%] text-sm font-medium text-text-muted">
                  Add a food photo
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-lg border border-white/25 bg-brand-navy/75 px-3 py-2 text-white shadow-sm backdrop-blur">
              <p className="tabular-nums text-sm font-semibold">
                {formatValue(servingsEnergy, "kcal")}
              </p>
              <p className="text-[10px] text-white/75">per {servingLabel}</p>
            </div>
            {authenticated && (
              <button
                type="button"
                onClick={openImageEditor}
                className="absolute bottom-3 left-3 inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-brand-blue-dark shadow-sm backdrop-blur transition hover:bg-section"
              >
                <ImagePlus size={16} />{" "}
                {food.image ? "Edit image" : "Add image"}
              </button>
            )}
            <button
              type="button"
              onClick={toggleFavorite}
              disabled={favoriteBusy}
              aria-label={
                favorite ? "Remove from favorites" : "Add to favorites"
              }
              title={favorite ? "Remove from favorites" : "Add to favorites"}
              className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-brand-blue-dark shadow-sm backdrop-blur transition hover:scale-105 disabled:opacity-60"
            >
              <Heart size={19} fill={favorite ? "currentColor" : "none"} />
            </button>
          </div>

          <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-brand-blue-soft px-3 py-1 font-semibold text-brand-blue">
                    {food.category || "Uncategorized"}
                  </span>
                  {food.source && (
                    <span className="rounded-full bg-section px-3 py-1 font-medium capitalize text-text-muted">
                      {food.source}
                    </span>
                  )}
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-brand-blue-soft text-text-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <h1 className="font-editorial text-3xl font-semibold leading-tight text-text-deep sm:text-[2.15rem]">
                  {food.name}
                </h1>
              </div>
              {authenticated && (
                <EditAction
                  label="food details"
                  onClick={() => openEditor("identity")}
                />
              )}
            </div>
            <p className="mt-3 min-h-[44px] text-sm leading-6 text-text-muted">
              {food.description || "Description unavailable."}
            </p>
            <button
              type="button"
              onClick={() => openEditor("about")}
              className="mt-1 text-xs font-semibold text-brand-blue hover:underline"
            >
              Edit description
            </button>
            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-border-soft pt-4 sm:grid-cols-4">
              {[
                {
                  label: "Serving",
                  value: servingLabel,
                  icon: <Utensils size={16} className="text-brand-blue" />,
                },
                {
                  label: "Calories",
                  value: formatValue(servingsEnergy, "kcal"),
                  icon: <Flame size={16} className="text-chart-orange" />,
                },
                {
                  label: "Protein",
                  value: formatValue(servings?.protein_g, "g"),
                  icon: <Leaf size={16} className="text-brand-blue" />,
                },
                {
                  label: "Carbs",
                  value: formatValue(servings?.carbs_g, "g"),
                  icon: <BookmarkCheck size={16} className="text-chart-purple" />,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="min-w-0 border-r border-border-soft px-2 last:border-0"
                >
                  <div className="mb-1 flex items-center gap-1.5">
                    {item.icon}
                    <span className="text-[11px] text-text-light">
                      {item.label}
                    </span>
                  </div>
                  <p className="truncate text-sm font-bold tabular-nums text-text-deep">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
            {authenticated && (
              <div className="mt-3 flex justify-end">
                <EditAction
                  label="serving information"
                  onClick={() => openEditor("serving")}
                />
              </div>
            )}
          </section>

          <section className="relative overflow-hidden rounded-xl border border-border bg-brand-blue-soft p-5 shadow-sm sm:p-6">
            <div className="pointer-events-none absolute -bottom-14 -right-8 h-40 w-40 rounded-full border-[24px] border-brand-blue/35" />
            <header className="relative flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-text-deep">
                Nutrition at a Glance
              </h2>
              {authenticated && (
                <EditAction
                  label="macronutrients"
                  onClick={() => openEditor("macros")}
                />
              )}
            </header>
            <div className="relative mt-5 flex flex-wrap items-center justify-center gap-5 sm:justify-between">
              <div
                className="relative grid h-36 w-36 shrink-0 place-items-center rounded-full p-[10px]"
                style={
                  donutStyle ?? {
                    background: "conic-gradient(var(--brand-blue-soft) 0deg 360deg)",
                  }
                }
                aria-label="Macro energy breakdown"
              >
                <div className="grid h-full w-full place-content-center rounded-full bg-brand-blue-soft text-center">
                  <span className="text-3xl font-bold tabular-nums text-text-deep">
                    {formatValue(servingsEnergy, "").replace(
                      "Unavailable",
                      "—",
                    )}
                  </span>
                  <span className="text-xs font-semibold text-text-muted">
                    kcal
                  </span>
                  <span className="mt-0.5 text-[10px] text-text-light">
                    per serving
                  </span>
                </div>
              </div>
              <div className="min-w-[150px] flex-1 space-y-3">
                {[
                  {
                    key: "protein_g",
                    label: "Protein",
                    color: "bg-brand-blue",
                    unit: "g",
                  },
                  {
                    key: "carbs_g",
                    label: "Carbs",
                    color: "bg-brand-blue",
                    unit: "g",
                  },
                  {
                    key: "fat_g",
                    label: "Fat",
                    color: "bg-chart-orange",
                    unit: "g",
                  },
                ].map((macro) => {
                  const value = selectedNutrition?.[macro.key as NutritionKey];
                  const share = macros.find(
                    (item) => item.key === macro.key,
                  )?.percentage;
                  return (
                    <div
                      className="flex items-center justify-between gap-2 text-sm"
                      key={macro.key}
                    >
                      <span className="flex items-center gap-2 text-text-muted">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${macro.color}`}
                        />
                        {macro.label}
                      </span>
                      <span className="text-right font-semibold tabular-nums text-text-deep">
                        {formatValue(value, macro.unit)}
                        {share == null ? (
                          ""
                        ) : (
                          <small className="ml-1 font-normal text-text-light">
                            ({share}%)
                          </small>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="relative mt-5 flex items-start gap-2 text-text-muted">
              <Leaf size={16} className="mt-0.5 shrink-0 text-brand-blue" />
              <span>
                Macro shares use 4/4/9 kcal per gram. Missing nutrient values
                are not estimated.
              </span>
            </div>
          </section>
        </section>

        <section className="grid gap-3 xl:grid-cols-[1.05fr_1.05fr_1.2fr]">
          <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
            <header className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-text-deep">
                Detailed Nutrition
              </h2>
              {authenticated && (
                <EditAction
                  label="nutrition values"
                  onClick={() => openEditor("macros")}
                />
              )}
            </header>
            <div
              className="mt-3 flex flex-wrap gap-1 rounded-lg bg-section p-1"
              role="tablist"
              aria-label="Nutrition amount"
            >
              {(
                [
                  ["serving", "Per Serving"],
                  ["100g", "Per 100 g"],
                  ["custom", "Custom"],
                ] as const
              ).map(([view, label]) => (
                <button
                  key={view}
                  type="button"
                  role="tab"
                  aria-selected={activeView === view}
                  onClick={() => setActiveView(view)}
                  className={`min-h-8 flex-1 rounded-md px-2 text-xs font-semibold transition ${activeView === view ? "bg-brand-blue text-white shadow-sm" : "text-text-muted hover:bg-section"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {activeView === "custom" && (
              <label className="mt-3 flex items-center gap-2 text-xs text-text-muted">
                Custom grams
                <input
                  type="number"
                  min="0.01"
                  step="0.1"
                  value={customGrams}
                  onChange={(event) => setCustomGrams(event.target.value)}
                  className="w-24 rounded-md bg-input"
                />
                <span>g</span>
              </label>
            )}
            <p className="mt-2 text-[11px] text-text-light">
              {selectedAmountLabel}
            </p>
            <div className="mt-2 divide-y divide-border-soft">
              {NUTRIENTS.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 py-2 text-sm"
                >
                  <span className="text-text-muted">{item.label}</span>
                  <span className="font-semibold tabular-nums text-text-deep">
                    {formatValue(selectedNutrition?.[item.key], item.unit)}
                  </span>
                </div>
              ))}
            </div>
            {activeView !== "serving" && !selectedNutrition && (
              <p className="mt-3 text-xs text-text-muted">
                This serving conversion is unavailable because a verified gram
                basis is missing.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
            <header className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-text-deep">
                  Macronutrient Breakdown
                </h2>
                <p className="mt-1 text-xs text-text-muted">
                  Energy contribution for {selectedAmountLabel.toLowerCase()}.
                </p>
              </div>
              {authenticated && (
                <EditAction
                  label="macronutrients"
                  onClick={() => openEditor("macros")}
                />
              )}
            </header>
            <div className="mt-6 flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
              <div
                className="relative grid h-40 w-40 shrink-0 place-items-center rounded-full p-[12px]"
                style={
                  donutStyle ?? {
                    background: "conic-gradient(var(--brand-blue-soft) 0deg 360deg)",
                  }
                }
              >
                <div className="grid h-full w-full place-content-center rounded-full bg-card">
                  <span className="text-2xl font-bold tabular-nums text-text-deep">
                    {formatValue(selectedNutrition?.calories, "").replace(
                      "Unavailable",
                      "—",
                    )}
                  </span>
                  <span className="text-xs font-semibold text-text-muted">
                    kcal
                  </span>
                </div>
              </div>
              <div className="w-full space-y-4">
                {[
                  { key: "fat_g", label: "Fat", color: "bg-chart-orange" },
                  { key: "protein_g", label: "Protein", color: "bg-brand-blue" },
                  { key: "carbs_g", label: "Carbs", color: "bg-brand-blue" },
                ].map((item) => {
                  const value = selectedNutrition?.[item.key as NutritionKey];
                  const share = macros.find(
                    (macro) => macro.key === item.key,
                  )?.percentage;
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="flex items-center gap-2 text-text-muted">
                        <span
                          className={`h-3 w-3 rounded-full ${item.color}`}
                        />
                        {item.label}
                      </span>
                      <span className="text-right font-semibold tabular-nums text-text-deep">
                        {formatValue(value, "g")}
                        <small className="block font-normal text-text-light">
                          {share == null
                            ? "Share unavailable"
                            : `${share}% of reported macros`}
                        </small>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
            <header className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-text-deep">
                  Key Micronutrients
                </h2>
                <p className="mt-1 text-xs text-text-muted">
                  Values per {servingLabel}; no daily-value estimates.
                </p>
              </div>
              {authenticated && (
                <EditAction
                  label="micronutrients"
                  onClick={() => openEditor("micros")}
                />
              )}
            </header>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {MICRONUTRIENTS.map((key, index) => {
                const nutrient = NUTRIENTS.find((item) => item.key === key)!;
                const colors = [
                  "bg-brand-blue text-white",
                  "bg-chart-purple text-white",
                  "bg-chart-cyan text-white",
                  "bg-brand-blue text-white",
                  "bg-chart-rose text-white",
                  "bg-chart-teal text-white",
                ];
                return (
                  <div
                    key={key}
                    className="min-h-[82px] rounded-lg border border-border-soft bg-section p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold ${colors[index % colors.length]}`}
                      >
                        {nutrient.label
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </span>
                      <span className="text-xs font-medium text-text-muted">
                        {nutrient.label}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-bold tabular-nums text-text-deep">
                      {formatValue(servings?.[key], nutrient.unit)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </section>

        <section className="grid items-stretch gap-3 lg:grid-cols-[1fr_1fr_auto]">
          <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <header className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-text-deep">
                <Info size={17} className="text-brand-blue" /> About This Food
              </h2>
              {authenticated && (
                <EditAction
                  label="food description"
                  onClick={() => openEditor("about")}
                />
              )}
            </header>
            <p className="mt-3 text-sm leading-6 text-text-muted">
              {food.description || "No description has been added."}
            </p>
          </section>
          <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <header className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-text-deep">
                <Utensils size={17} className="text-brand-blue" /> Best Enjoyed
              </h2>
              {authenticated && (
                <EditAction
                  label="serving suggestions"
                  onClick={() => openEditor("about")}
                />
              )}
            </header>
            <p className="mt-3 text-sm leading-6 text-text-muted">
              {food.bestEnjoyed || "Serving suggestions unavailable."}
            </p>
          </section>
          <button
            type="button"
            onClick={() => {
              setError("");
              setMealQuantity("1");
              setMealDate(localDateValue());
              setMealDialog(true);
            }}
            className="flex min-h-16 items-center justify-center gap-3 self-center rounded-xl bg-brand-blue px-7 py-4 text-base font-bold text-white shadow-[0_8px_24px_-12px_rgba(37,99,235,0.65)] transition hover:bg-brand-blue-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-dark focus-visible:ring-offset-2 lg:min-w-[220px]"
          >
            <Plus size={19} /> Add to Meal Log <ArrowRight size={17} />
          </button>
        </section>

        <div className="flex justify-start">
          <Link
            href="/foods"
            className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted transition hover:text-brand-blue-dark"
          >
            <ArrowLeft size={16} /> Food Database
          </Link>
        </div>
      </div>

      {editor && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving)
              setEditor(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="food-editor-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-2xl sm:p-7"
          >
            <header className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Edit food section
                </p>
                <h2
                  id="food-editor-title"
                  className="mt-1 text-xl font-bold text-text-deep"
                >
                  {SECTION_TITLES[editor]}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditor(null)}
                disabled={saving}
                aria-label="Close editor"
                className="rounded-md p-2 text-text-muted hover:bg-section"
              >
                <X size={18} />
              </button>
            </header>
            <form onSubmit={saveSection}>
              <div className="grid gap-4 sm:grid-cols-2">
                {EDIT_FIELDS[editor].map((field) => {
                  const controlClass =
                    "mt-1.5 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-text-deep outline-none focus:border-border-focus focus:ring-2 focus:ring-border-focus";
                  const options =
                    field.key === "category"
                      ? [
                          { label: "Uncategorized", value: "" },
                          ...categories.map((category) => ({
                            label: category.name,
                            value: category.slug,
                          })),
                        ]
                      : field.key === "default_serving_unit" ||
                          field.key === "nutrition.serving_unit"
                        ? [
                            ...new Set(
                              [
                                food.servingUnit,
                                food.nutrition?.serving_unit ?? "",
                                ...(food.supportedUnits ?? []),
                              ].filter(Boolean),
                            ),
                          ].map((unit) => ({ label: unit, value: unit }))
                        : (field.options ?? []);
                  return (
                    <label
                      key={field.key}
                      className={`block text-sm font-semibold text-text-deep ${field.type === "textarea" ? "sm:col-span-2" : ""}`}
                    >
                      {field.label}
                      {field.unit && (
                        <span className="ml-1 font-normal text-text-muted">
                          ({field.unit})
                        </span>
                      )}
                      {field.type === "textarea" ? (
                        <textarea
                          rows={3}
                          value={formValues[field.key] ?? ""}
                          onChange={(event) =>
                            setFormValues((values) => ({
                              ...values,
                              [field.key]: event.target.value,
                            }))
                          }
                          className={controlClass}
                        />
                      ) : field.type === "select" ? (
                        <select
                          value={formValues[field.key] ?? ""}
                          onChange={(event) =>
                            setFormValues((values) => ({
                              ...values,
                              [field.key]: event.target.value,
                            }))
                          }
                          className={controlClass}
                        >
                          {options.map((option) => (
                            <option
                              key={`${field.key}-${option.value}`}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type ?? "text"}
                          min={
                            field.type === "number"
                              ? field.nullable &&
                                field.key.startsWith("nutrition.") &&
                                !field.key.endsWith("serving_quantity")
                                ? "0"
                                : "0.01"
                              : undefined
                          }
                          step={field.step}
                          value={formValues[field.key] ?? ""}
                          onChange={(event) =>
                            setFormValues((values) => ({
                              ...values,
                              [field.key]: event.target.value,
                            }))
                          }
                          className={controlClass}
                        />
                      )}
                    </label>
                  );
                })}
              </div>
              {error && (
                <p className="mt-4 text-sm text-error" role="alert">
                  {error}
                </p>
              )}
              <footer className="mt-6 flex justify-end gap-2 border-border-soft pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setEditor(null)}
                  className="rounded-lg border border-border bg-card"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-blue-dark disabled:opacity-60"
                >
                  {saving ? (
                    "Saving…"
                  ) : (
                    <>
                      <Check size={16} /> Save changes
                    </>
                  )}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {imageDialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !imageSaving)
              setImageDialog(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="food-image-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-2xl sm:p-7"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Food photo
                </p>
                <h2
                  id="food-image-title"
                  className="mt-1 text-xl font-bold text-text-deep"
                >
                  Add or replace image
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setImageDialog(false)}
                aria-label="Close image editor"
                className="rounded-md p-2 text-text-muted hover:bg-section"
              >
                <X size={18} />
              </button>
            </header>
            <div className="mt-5 flex gap-1 rounded-lg bg-section p-1">
              <button
                type="button"
                onClick={() => {
                  setImageMode("upload");
                  setImageUrl("");
                  setImageFile(null);
                }}
                className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold ${imageMode === "upload" ? "bg-card text-brand-blue-dark shadow-sm" : "text-text-muted"}`}
              >
                <Upload size={15} className="mr-1.5 inline" />
                Upload file
              </button>
              <button
                type="button"
                onClick={() => {
                  setImageMode("url");
                  setImageFile(null);
                }}
                className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold ${imageMode === "url" ? "bg-card text-brand-blue-dark shadow-sm" : "text-text-muted"}`}
              >
                Paste image URL
              </button>
            </div>
            {imageMode === "upload" ? (
              <label className="mt-4 block rounded-lg border border-border bg-section p-4 text-sm text-text-muted">
                Choose a JPEG, PNG, or WebP image (max 5 MB; up to 2048 px per
                side).
                <input
                  key="image-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="mt-3 block w-full text-sm"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setImageDimensionsError("");
                    if (
                      file &&
                      (file.size > 5 * 1024 * 1024 ||
                        !["image/jpeg", "image/png", "image/webp"].includes(
                          file.type,
                        ))
                    ) {
                      setImageDimensionsError(
                        "Choose a supported image under 5 MB.",
                      );
                      setImageFile(null);
                      return;
                    }
                    setImageFile(file);
                  }}
                />
              </label>
            ) : (
              <label className="mt-4 block text-sm font-semibold text-text-deep">
                Public image URL
                <input
                  key="image-url-input"
                  type="url"
                  inputMode="url"
                  placeholder="https://example.com/food.jpg"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  className="mt-1.5 w-full rounded-lg bg-input"
                />
              </label>
            )}
            {(imagePreview || food.image) && (
              <div className="mt-4 overflow-hidden rounded-lg border border-border bg-section">
                <Image
                  src={imagePreview || food.image || ""}
                  alt="Preview of selected food"
                  width={720}
                  height={480}
                  unoptimized
                  className="max-h-64 w-full object-contain"
                  onLoad={(event) => {
                    const image = event.currentTarget;
                    if (image.naturalWidth > 2048 || image.naturalHeight > 2048)
                      setImageDimensionsError(
                        "Image dimensions must be 2048 px or smaller on each side.",
                      );
                    else setImageDimensionsError("");
                  }}
                  onError={() => {
                    if (imagePreview)
                      setImageDimensionsError(
                        "The preview could not load; verify this is a public image URL.",
                      );
                  }}
                />
              </div>
            )}
            {imageDimensionsError && (
              <p className="mt-2 text-sm text-error" role="alert">
                {imageDimensionsError}
              </p>
            )}
            {error && (
              <p className="mt-3 text-sm text-error" role="alert">
                {error}
              </p>
            )}
            <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-border-soft pt-4">
              <div>
                {food.image && (
                  <button
                    type="button"
                    disabled={imageSaving}
                    onClick={removeImage}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-error hover:bg-error-soft"
                  >
                    <Trash2 size={15} />
                    Remove image
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={imageSaving}
                  onClick={() => setImageDialog(false)}
                  className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-text-muted"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={imageSaving || Boolean(imageDimensionsError)}
                  onClick={saveImage}
                  className="rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {imageSaving ? "Saving…" : "Save image"}
                </button>
              </div>
            </footer>
          </section>
        </div>
      )}

      {mealDialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !mealSaving)
              setMealDialog(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="meal-dialog-title"
            className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-2xl sm:p-6"
          >
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Meal log
                </p>
                <h2
                  id="meal-dialog-title"
                  className="mt-1 text-xl font-bold text-text-deep"
                >
                  Add {food.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMealDialog(false)}
                aria-label="Close meal dialog"
                className="rounded-md p-2 text-text-muted hover:bg-section"
              >
                <X size={18} />
              </button>
            </header>
            <form className="mt-5 space-y-4" onSubmit={addToMeal}>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-semibold text-text-deep">
                  Date
                  <input
                    required
                    type="date"
                    value={mealDate}
                    onChange={(event) => setMealDate(event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm font-normal"
                  />
                </label>
                <label className="text-sm font-semibold text-text-deep">
                  Meal
                  <select
                    value={mealType}
                    onChange={(event) =>
                      setMealType(event.target.value as typeof mealType)
                    }
                    className="mt-1.5 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm font-normal"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </label>
              </div>
              <label className="block text-sm font-semibold text-text-deep">
                Quantity
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={mealQuantity}
                  onChange={(event) => setMealQuantity(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm font-normal"
                />
                <span className="mt-1 block text-xs font-normal text-text-muted">
                  Food quantity in {food.servingUnit}; default serving is{" "}
                  {servingLabel}.
                </span>
              </label>
              {error && (
                <p className="text-sm text-error" role="alert">
                  {error}
                </p>
              )}
              <footer className="flex justify-end gap-2 border-border-soft pt-4">
                <button
                  type="button"
                  disabled={mealSaving}
                  onClick={() => setMealDialog(false)}
                  className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-text-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={mealSaving}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {mealSaving ? (
                    "Adding…"
                  ) : (
                    <>
                      <Plus size={16} /> Add to log
                    </>
                  )}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </PageContainer>
  );
}
