import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelectedDate } from "@/components/providers/SelectedDateProvider";
import {
  getProfileApi,
  getGoalsApi,
  listMetricsApi,
  getDailySummaryApi,
  seedDevelopmentDataApi,
  type DailySummaryResponse,
} from "@/lib/api";

export function useDashboard() {
  const { selectedDate } = useSelectedDate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [weight, setWeight] = useState<number | null>(null);
  const [targetWeight, setTargetWeight] = useState<number | null>(null);
  const [heightCm, setHeightCm] = useState<number | null>(null);
  const [water, setWater] = useState(0);
  const [activity, setActivity] = useState(0);
  const waterGoal = 2500;
  const activityGoal = 60;
  const [goals, setGoals] = useState({ calories: 2200, protein: 0, carbs: 0, fat: 0 });
  const [nutritionSummary, setNutritionSummary] = useState<DailySummaryResponse | null>(null);
  const [calorieTrend, setCalorieTrend] = useState<Array<{ day: string; calories: number | null }>>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const dates = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(`${selectedDate}T12:00:00`);
        date.setDate(date.getDate() - (6 - index));
        return date.toISOString().slice(0, 10);
      });
      const [profile, g, waterRes, activityRes, summaries] = await Promise.all([
        getProfileApi(),
        getGoalsApi(),
        listMetricsApi({ type: "water", date: selectedDate, page_size: "100" }),
        listMetricsApi({ type: "activity", date: selectedDate, page_size: "100" }),
        Promise.all(dates.map((date) => getDailySummaryApi(date).catch(() => null))),
      ]);
      setWeight(profile.weight > 0 ? profile.weight : null);
      setTargetWeight(profile.targetWeight || null);
      setHeightCm(profile.height > 0 ? profile.height : null);
      setWater(waterRes.results.reduce((s, r) => s + r.value, 0));
      setActivity(activityRes.results.reduce((s, r) => s + r.value, 0));
      setGoals(g);
      setNutritionSummary(summaries[6]);
      setCalorieTrend(
        summaries.map((summary, index) => ({
          day: new Date(`${dates[index]}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" }),
          calories: summary?.consumed.calories ?? null,
        })),
      );
    } catch (err) {
      const msg = err instanceof Error ? (err as Error).message : "Failed to load your dashboard.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSeed = useCallback(async () => {
    setSeeding(true);
    setError("");
    try {
      await seedDevelopmentDataApi();
      await loadData();
    } catch (err) {
      const msg = err instanceof Error ? (err as Error).message : "Failed to generate demo data.";
      setError(msg);
    } finally {
      setSeeding(false);
    }
  }, [loadData]);

  const formattedDate = new Date(selectedDate).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const bmi = useMemo(() => {
    if (!weight || !heightCm) return null;
    const h = heightCm / 100;
    return Number((weight / (h * h)).toFixed(1));
  }, [weight, heightCm]);

  const bmiLabel = useMemo(() => {
    if (!bmi) return "Add height in settings";
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Healthy";
    if (bmi < 30) return "Overweight";
    return "Obese";
  }, [bmi]);

  const waterPct = Math.min(100, Math.round((water / waterGoal) * 100));
  const activityPct = Math.min(100, Math.round((activity / activityGoal) * 100));
  const caloriesConsumed = nutritionSummary?.consumed.calories ?? null;
  const calorieProgress =
    goals.calories > 0 && caloriesConsumed != null
      ? Math.min(100, Math.round((caloriesConsumed / goals.calories) * 100))
      : 0;

  return {
    loading,
    error,
    seeding,
    weight,
    targetWeight,
    heightCm,
    water,
    activity,
    waterGoal,
    activityGoal,
    goals,
    nutritionSummary,
    calorieTrend,
    formattedDate,
    bmi,
    bmiLabel,
    waterPct,
    activityPct,
    caloriesConsumed,
    calorieProgress,
    handleSeed,
  };
}
