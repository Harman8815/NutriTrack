
import Link from "next/link";
import { Food } from "@/types/index";
import PageContainer from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";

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

export function generateStaticParams() {
  return MOCK_FOODS.map((food) => ({ id: food.id }));
}

const LOREM_IPSUM =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

interface FoodDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function FoodDetailPage({
  params,
}: FoodDetailPageProps) {
  const { id } = await params;
  const food = MOCK_FOODS.find((f) => f.id === id);

  if (!food) {
    return (
      <PageContainer
        title="Food Not Found"
        description="The food entry you are looking for does not exist."
      >
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Button asChild>
            <Link href="/foods">Back to Food Database</Link>
          </Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer title={food.name} description={`${food.category} • ${food.servingSize} ${food.servingUnit}`}>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Food header */}
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-gray-100 bg-white p-6">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-4xl">{food.icon}</span>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{food.name}</h2>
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
            </div>

            <Button className="w-full">
              Add to Today&apos;s Meal
            </Button>
          </div>
        </div>

        {/* Right: Nutrition & macros */}
        <div className="lg:col-span-2">
          {/* Nutritional Information */}
          <section className="rounded-xl border border-gray-100 bg-white p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Nutritional Information
              </h3>
              <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                Per {food.servingSize}g
              </span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Calories", value: food.calories, unit: "kcal" },
                { label: "Protein", value: food.protein, unit: "g" },
                { label: "Carbs", value: food.carbs, unit: "g" },
                { label: "Fat", value: food.fat, unit: "g" },
                { label: "Fiber", value: "2.4", unit: "g" },
                { label: "Sugar", value: "10.4", unit: "g" },
              ].map((item) => (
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
          <section className="rounded-xl border border-gray-100 bg-white p-6">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Macronutrients
              </h3>
              <p className="text-sm text-gray-500">
                Breakdown of macronutrient composition.
              </p>
            </div>
            <div className="space-y-4">
              {[
                { label: "Protein", value: food.protein, color: "bg-blue-500" },
                { label: "Carbohydrates", value: food.carbs, color: "bg-emerald-500" },
                { label: "Fat", value: food.fat, color: "bg-amber-500" },
              ].map((macro) => {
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
                        className="h-full {macro.color} rounded-full transition-all duration-700"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Additional properties with placeholder content */}
          <section className="rounded-xl border border-gray-100 bg-white p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Additional Information
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 rounded-lg border border-gray-100 bg-gray-50">
                <h4 className="text-sm font-medium text-gray-900 mb-2">
                  Origin
                </h4>
                <p className="text-sm text-gray-600">
                  {LOREM_IPSUM}
                </p>
              </div>
              <div className="p-4 rounded-lg border border-gray-100 bg-gray-50">
                <h4 className="text-sm font-medium text-gray-900 mb-2">
                  Storage Instructions
                </h4>
                <p className="text-sm text-gray-600">
                  {LOREM_IPSUM}
                </p>
              </div>
              <div className="p-4 rounded-lg border border-gray-100 bg-gray-50">
                <h4 className="text-sm font-medium text-gray-900 mb-2">
                  Allergen Info
                </h4>
                <p className="text-sm text-gray-600">
                  {LOREM_IPSUM}
                </p>
              </div>
              <div className="p-4 rounded-lg border border-gray-100 bg-gray-50">
                <h4 className="text-sm font-medium text-gray-900 mb-2">
                  Serving Suggestions
                </h4>
                <p className="text-sm text-gray-600">
                  {LOREM_IPSUM}
                </p>
              </div>
            </div>
          </section>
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
