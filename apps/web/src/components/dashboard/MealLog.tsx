
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  Clock,
  Eye,
  Flame,
  Leaf,
  Plus,
  TrendingUp,
  Utensils,
  Pencil,
  Trash2,
  Copy,
} from "lucide-react";

import { MealEntry, MealType, Food } from "@/types/index";
import MealDialog from "./MealDialog";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";

const MEAL_TYPES: MealType[] = [
  "breakfast",
  "lunch",
  "dinner",
  "snack",
];

const MEAL_CONFIG: Record<
  MealType,
  { label: string; time: string; color: string; icon: string }
> = {
  breakfast: {
    label: "Breakfast",
    time: "Morning",
    color: "bg-amber-50 text-amber-700",
    icon: "☀",
  },
  lunch: {
    label: "Lunch",
    time: "Afternoon",
    color: "bg-emerald-50 text-emerald-800",
    icon: "◈",
  },
  dinner: {
    label: "Dinner",
    time: "Evening",
    color: "bg-indigo-50 text-indigo-700",
    icon: "☾",
  },
  snack: {
    label: "Snacks",
    time: "Between meals",
    color: "bg-lime-50 text-lime-800",
    icon: "●",
  },
};

interface MealLogProps {
  entries: MealEntry[];
  foods: Food[];
  onAddEntry: (entry: Omit<MealEntry, "id">) => void;
  onUpdateEntry: (
    id: string,
    entry: Partial<Omit<MealEntry, "id">>
  ) => void;
  onDeleteEntry: (id: string) => void;
  onDuplicateEntry: (id: string) => void;
  onCopyDay: () => void;
  copyTargetDate: string;
  onCopyTargetDateChange: (date: string) => void;
}

export default function MealLog({
  entries,
  foods,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onDuplicateEntry,
  onCopyDay,
  copyTargetDate,
  onCopyTargetDateChange,
}: MealLogProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] =
    useState<MealEntry | null>(null);
  const [previewEntry, setPreviewEntry] = useState<MealEntry | null>(null);

  const grouped = useMemo(() => {
    return entries.reduce<Record<string, Record<MealType, MealEntry[]>>>(
      (acc, entry) => {
        if (!acc[entry.date]) {
          acc[entry.date] = {
            breakfast: [],
            lunch: [],
            dinner: [],
            snack: [],
          };
        }

        acc[entry.date][entry.mealType].push(entry);
        return acc;
      },
      {}
    );
  }, [entries]);

  const sortedDates = Object.keys(grouped).sort((a, b) =>
    b.localeCompare(a)
  );

  const totalCalories = useMemo(
    () => entries.reduce((sum, entry) => sum + entry.calories, 0),
    [entries]
  );

  const daysTracked = sortedDates.length;

  const averageCalories = daysTracked
    ? Math.round(totalCalories / daysTracked)
    : 0;

  const today = new Date().toISOString().slice(0, 10);

  const todayCalories = entries
    .filter((entry) => entry.date === today)
    .reduce((sum, entry) => sum + entry.calories, 0);

  const todayEntries = entries.filter((entry) => entry.date === today);

  const todayGrouped = MEAL_TYPES.reduce<Record<MealType, MealEntry[]>>(
    (acc, type) => {
      acc[type] = todayEntries.filter((entry) => entry.mealType === type);
      return acc;
    },
    { breakfast: [], lunch: [], dinner: [], snack: [] },
  );

  const openAddDialog = () => {
    setEditingEntry(null);
    setDialogOpen(true);
  };

  const handleEdit = (entry: MealEntry) => {
    setEditingEntry(entry);
    setDialogOpen(true);
  };

  const handlePreview = (entry: MealEntry) => {
    setPreviewEntry(entry);
    setDialogOpen(true);
  };

  const handleSave = (entryData: Omit<MealEntry, "id">) => {
    if (editingEntry) {
      onUpdateEntry(editingEntry.id, entryData);
    } else {
      onAddEntry(entryData);
    }

    setEditingEntry(null);
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">

      {/* Hero */}
      <section className="relative isolate min-h-[210px] overflow-hidden rounded-2xl bg-[#174B38]">
        <img
          src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1400&auto=format&fit=crop&q=85"
          alt="Fresh healthy salad bowl"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#123C2D] via-[#123C2D]/85 to-[#123C2D]/10" />

        <div className="flex min-h-[210px] flex-col justify-center gap-4 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D5D96B]">
            <Leaf size={14} />
            Your nutrition journal
          </div>

          <div>
            <h2 className="font-serif text-3xl font-semibold text-white sm:text-4xl">
              Daily Meal Log
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/75">
              Every meal matters. Keep track of what you eat
              and build healthier everyday habits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={openAddDialog}
              className="rounded-full bg-[#D4D65C] text-[#193C2D] hover:bg-[#e0e477]"
            >
              <Plus size={16} className="mr-1" />
              Add a meal
            </Button>
            <input
              type="date"
              value={copyTargetDate}
              onChange={(event) => onCopyTargetDateChange(event.target.value)}
              aria-label="Copy day target date"
              className="h-9 rounded-full border border-white/20 bg-white/10 px-3 text-xs text-white outline-none"
            />
            <Button
              type="button"
              onClick={onCopyDay}
              className="rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <Copy size={15} className="mr-1" />
              Copy day
            </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">

        <StatCard
          icon={<Flame size={19} />}
          label="Total calories"
          value={totalCalories.toLocaleString()}
          suffix="kcal"
          color="text-orange-600"
          bg="bg-orange-50"
          progress={todayCalories}
          progressMax={2200}
        />

        <StatCard
          icon={<Utensils size={19} />}
          label="Food entries"
          value={entries.length.toString()}
          suffix="entries"
          color="text-emerald-700"
          bg="bg-emerald-50"
          progress={entries.length}
          progressMax={30}
        />

        <StatCard
          icon={<CalendarDays size={19} />}
          label="Days tracked"
          value={daysTracked.toString()}
          suffix="days"
          color="text-indigo-600"
          bg="bg-indigo-50"
          progress={daysTracked}
          progressMax={7}
        />

        <StatCard
          icon={<TrendingUp size={19} />}
          label="Daily average"
          value={averageCalories.toLocaleString()}
          suffix="kcal/day"
          color="text-lime-700"
          bg="bg-lime-50"
          progress={averageCalories}
          progressMax={2200}
        />

      </section>

      {/* Main Content */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[1fr_290px]">

        {/* Meal Journal */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-[#E9E7DD] bg-card">

          {/* <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEEE8] px-5 py-4">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#193C2D]">
                Your food diary
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Your meals, organized by day
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={openAddDialog}
              className="rounded-full border-[#D9DFD3] text-[#194B38] hover:bg-[#F0F4EC]"
            >
              <Plus size={15} className="mr-1" />
              Add food
            </Button>
          </div> */}

          {todayEntries.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-[#EDF2E8] text-[#315C43]">
                <Utensils size={28} />
              </div>

              <h3 className="font-serif text-xl font-semibold text-[#193C2D]">
                No meals logged today
              </h3>

              <p className="mt-2 max-w-xs text-sm text-gray-500">
                Log your first meal to start tracking today&apos;s nutrition.
              </p>

              <Button onClick={openAddDialog} className="mt-5 rounded-full">
                <Plus size={16} className="mr-2" />
                Log first meal
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-[#EFEEE8]">
              <div>
                <div className="flex items-center justify-between gap-3 bg-[#F8F8F3] px-5 py-3">
                  <div>
                    <h4 className="text-sm font-semibold text-[#263B2F]">
                      Today
                    </h4>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {todayEntries.length} food entries
                    </p>
                  </div>

                  <span className="rounded-full bg-[#E7F1E6] px-3 py-1 text-xs font-semibold text-[#24583E]">
                    {todayCalories.toLocaleString()} kcal
                  </span>
                </div>

                {/* Meal Sections */}
                <div className="px-4 sm:px-5">
                  {MEAL_TYPES.map((mealType) => {
                    const mealEntries = todayGrouped[mealType];

                    if (!mealEntries.length) return null;

                    const config = MEAL_CONFIG[mealType];

                    const mealTotal = mealEntries.reduce(
                      (sum, entry) => sum + entry.calories,
                      0,
                    );

                    return (
                      <div
                        key={mealType}
                        className="border-b border-[#F0EFE9] py-3 last:border-0"
                      >

                        {/* Meal Heading */}
                        <div className="mb-2 flex items-center gap-2">
                          <span className={`flex size-8 items-center justify-center rounded-lg text-sm ${config.color}`}>
                            {config.icon}
                          </span>

                          <div>
                            <h5 className="text-sm font-semibold text-[#263B2F]">
                              {config.label}
                            </h5>
                            <p className="text-[11px] text-gray-400">
                              {config.time}
                            </p>
                          </div>

                          <div className="ml-auto flex items-center gap-2">
                            <span className="rounded-full bg-[#F1F3E9] px-3 py-1 text-xs font-semibold text-[#315C43]">
                              {mealTotal} kcal
                            </span>
                          </div>
                        </div>

                        {/* Food Entries */}
                        <div className="ml-2 space-y-1 sm:ml-10">
                          {mealEntries.map((entry) => (
                            <div
                              key={entry.id}
                              className="group flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-[#F8F8F3]"
                            >
                              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F1E8] text-[#527054]">
                                <Utensils size={16} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-[#27382E]">
                                  <FoodName
                                    entry={entry}
                                    foods={foods}
                                  />
                                </p>
                                <p className="text-xs text-gray-400">
                                  {entry.quantity} g serving
                                </p>
                              </div>

                              <div className="shrink-0 text-right">
                                <p className="text-sm font-semibold text-[#263B2F]">
                                  {entry.calories} kcal
                                </p>
                              </div>

                              <div className="flex items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => handlePreview(entry)}
                                  aria-label="Preview meal entry"
                                  className="rounded-md p-2 text-gray-400 transition-colors hover:bg-[#E9F0E7] hover:text-[#24583E]"
                                >
                                  <Eye size={14} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleEdit(entry)}
                                  aria-label="Edit food entry"
                                  className="rounded-md p-2 text-gray-400 transition-colors hover:bg-[#E9F0E7] hover:text-[#24583E]"
                                >
                                  <Pencil size={14} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onDuplicateEntry(entry.id)}
                                  aria-label="Duplicate food entry"
                                  className="rounded-md p-2 text-gray-400 transition-colors hover:bg-[#E9F0E7] hover:text-[#24583E]"
                                >
                                  <Copy size={14} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onDeleteEntry(entry.id)}
                                  aria-label="Delete food entry"
                                  className="rounded-md p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Add Food */}
                        <button
                          type="button"
                          onClick={openAddDialog}
                          className="bg-[#F1F0DF] w-full ml-12 mt-1 flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-[#54734D] transition-colors hover:bg-[#F0F4E9]"
                        >
                          <Plus size={14} />
                          Add food item
                        </button>

                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            )
          }

          {/* View more history */}
          <div className="mt-6 flex justify-end">
            <Link
              href="/nutrition/history"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9DFD3] bg-card px-4 py-2 text-sm font-medium text-[#194B38] transition-colors hover:bg-[#F0F4EC]"
            >
              <CalendarDays size={14} className="mr-1" />
              View more history
            </Link>
          </div>
        </section>

        {/* Right Sidebar */}
        <aside className="space-y-4">

          {/* Daily Summary */}
          <div className="rounded-2xl border border-[#E9E7DD] bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-[#193C2D]">
                Nutrition summary
              </h3>
              <Leaf size={17} className="text-[#73936A]" />
            </div>

            <div className="rounded-xl bg-[#F4F5ED] p-4">
              <p className="text-xs font-medium text-gray-500">
                Total calories logged
              </p>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-[#194B38]">
                {totalCalories.toLocaleString()}
                <span className="ml-1 text-sm font-normal text-gray-500">
                  kcal
                </span>
              </p>
            </div>

            <div className="mt-4 space-y-3">
              <SummaryRow
                label="Food entries"
                value={entries.length.toString()}
              />
              <SummaryRow
                label="Days recorded"
                value={daysTracked.toString()}
              />
              <SummaryRow
                label="Average per day"
                value={`${averageCalories.toLocaleString()} kcal`}
              />
              <SummaryRow
                label="Today's calories"
                value={`${todayCalories.toLocaleString()} kcal`}
              />
            </div>
          </div>

          {/* Food Journal Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-[#E9EFDF] p-5">
            <div className="relative z-10 max-w-[170px]">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6B8059]">
                Healthy habits
              </p>

              <h3 className="mt-2 font-serif text-2xl font-semibold leading-tight text-[#194B38]">
                Small steps.
                <br />
                Better living.
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-[#64735C]">
                Consistency is the key to building healthier eating habits.
              </p>
            </div>

            <img
              src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=500&auto=format&fit=crop&q=80"
              alt="Healthy fresh food"
              className="mt-4 h-28 w-full rounded-xl object-cover"
            />
          </div>

          {/* Quick Action */}
          <button
            type="button"
            onClick={openAddDialog}
            className="flex w-full items-center justify-between rounded-xl bg-[#194B38] p-4 text-left text-white transition-colors hover:bg-[#123C2D]"
          >
            <div>
              <p className="text-sm font-semibold">
                Log another meal
              </p>
              <p className="mt-1 text-xs text-white/65">
                Add food to your journal
              </p>
            </div>

            <Plus size={21} />
          </button>

        </aside>
      </div>

      {/* Dialog */}
      <MealDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setEditingEntry(null);
            setPreviewEntry(null);
          }
        }}
        foods={foods}
        onSave={handleSave}
        editingEntry={editingEntry}
        viewEntry={previewEntry}
      />

    </div>
  );
}

/* Statistics Card */

function StatCard({
  icon,
  label,
  value,
  suffix,
  color,
  bg,
  progress,
  progressMax,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  suffix: string;
  color: string;
  bg: string;
  progress?: number;
  progressMax?: number;
}) {
  return (
    <div className="rounded-xl border border-[#E9E7DD] bg-card p-4 transition-shadow hover:shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500">
          {label}
        </span>
        <span className={`flex size-8 items-center justify-center rounded-lg ${bg} ${color}`}>
          {icon}
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold tracking-tight text-[#263B2F]">
          {value}
        </span>
        <span className="text-xs text-gray-400">{suffix}</span>
      </div>

      {progress !== undefined && progressMax !== undefined && (
        <div className="mt-3">
          <p className="text-[10px] text-gray-400 mb-1">
            {Math.round((progress / Math.max(progressMax, 1)) * 100)}% of goal
          </p>
          <ProgressBar
            value={progress}
            max={progressMax}
            size="sm"
          />
        </div>
      )}
    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs font-semibold text-[#314A39]">
        {value}
      </span>
    </div>
  );
}

/*
  Replace this helper with your actual Food relationship
  if MealEntry already contains a food name.
*/
function FoodName({
  entry,
  foods,
}: {
  entry: MealEntry;
  foods: Food[];
}) {
  const food = foods.find(
    (item) => item.id === entry.foodId
  );

  return food?.name ?? "Food item";
}
