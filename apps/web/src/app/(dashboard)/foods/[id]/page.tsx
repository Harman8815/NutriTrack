import Link from "next/link";
import { Food } from "@/types/index";
import PageContainer from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { getFoodApi } from "@/lib/api";
import { notFound } from "next/navigation";

interface FoodDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function FoodDetailPage({
  params,
}: FoodDetailPageProps) {
  const { id } = await params;

  let food: Food;
  try {
    food = await getFoodApi(id);
  } catch {
    notFound();
  }

  const nutrition = [
    { label: "Calories", value: food.calories, unit: "kcal" },
    { label: "Protein", value: food.protein, unit: "g" },
    { label: "Carbs", value: food.carbs, unit: "g" },
    { label: "Fat", value: food.fat, unit: "g" },
  ];

  const macros = [
    { label: "Protein", value: food.protein, color: "bg-blue-500" },
    { label: "Carbohydrates", value: food.carbs, color: "bg-emerald-500" },
    { label: "Fat", value: food.fat, color: "bg-amber-500" },
  ];

  return (
    <PageContainer>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Food header */}
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-gray-100 bg-card p-6">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-4xl">{food.icon}</span>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {food.name}
                </h2>
                <p className="text-sm text-gray-500 capitalize">
                  {food.category}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-gray-100 bg-gray-50">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
                  Serving Size
                </p>
                <p className="text-lg font-bold text-gray-900">
                  {food.servingSize} {food.servingUnit}
                </p>
              </div>

              <div className="p-4 rounded-lg border border-gray-100 bg-gray-50">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
                  Calories per Serving
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {food.calories} kcal
                </p>
              </div>

              <Button
                onClick={() => {}}
                className="w-full"
                disabled
              >
                Add to Today&apos;s Meal
              </Button>
            </div>
          </div>
        </div>

        {/* Right: Nutrition & macros */}
        <div className="lg:col-span-2">
          {/* Nutritional Information */}
          <section className="rounded-xl border border-gray-100 bg-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Nutritional Information
              </h3>
              <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                Per {food.servingSize}{food.servingUnit}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {nutrition.map((item) => (
                <div
                  key={item.label}
                  className="p-4 rounded-lg border border-gray-100 bg-gray-50"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    {item.label}
                  </p>
                  <p className="text-lg font-bold text-gray-900 mt-1">
                    {item.value} {item.unit}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Macros section */}
          <section className="rounded-xl border border-gray-100 bg-card p-6">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Macronutrients
              </h3>
              <p className="text-sm text-gray-500">
                Breakdown of macronutrient composition.
              </p>
            </div>
            <div className="space-y-4">
              {macros.map((macro) => {
                const total =
                  food.protein + food.carbs + food.fat;
                const percentage =
                  total > 0 ? Math.round((macro.value / total) * 100) : 0;
                return (
                  <div key={macro.label} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{macro.label}</span>
                      <span className="font-medium text-gray-900">
                        {macro.value}g ({percentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full " + macro.color + " rounded-full transition-all duration-700"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Serving info */}
          {food.description && (
            <section className="rounded-xl border border-gray-100 bg-card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Description
              </h3>
              <p className="text-sm text-gray-600">{food.description}</p>
            </section>
          )}
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <Button asChild>
          <Link href="/foods">← Back to Food Database</Link>
        </Button>
      </div>
    </PageContainer>
  );
}
