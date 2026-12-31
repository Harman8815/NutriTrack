import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelectedDate } from "@/components/providers/SelectedDateProvider";
import { listWater, addWater as addWaterApi, deleteWater } from "@/features/water/services/waterApi";
import { DAILY_TARGET_ML, DEFAULT_PAGE_SIZE } from "@/features/water/constants/water";
import { computeTrend, weekTotal, weekAvg, bestDay } from "@/features/water/utils/water";
import type { WaterRecord } from "@/features/water/types/water";

export function useWater() {
  const { selectedDate } = useSelectedDate();
  const [records, setRecords] = useState<WaterRecord[]>([]);
  const [daily, setDaily] = useState<Array<{ day: string; ml: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const initialLoad = useRef(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(DEFAULT_PAGE_SIZE);
  const [count, setCount] = useState(0);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [hasNext, setHasNext] = useState(false);

  const loadWater = useCallback(async () => {
    const isInitial = initialLoad.current;
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      const [todayData, weeklyData] = await Promise.all([
        listWater({ date: selectedDate, page, pageSize }),
        (async () => {
          const days: Array<{ day: string; ml: number }> = [];
          const base = new Date(`${selectedDate}T00:00:00`);
          const promises = [];
          for (let i = 6; i >= 0; i--) {
            const d = new Date(base);
            d.setDate(d.getDate() - i);
            const iso = d.toISOString().slice(0, 10);
            promises.push(
              listWater({ date: iso, pageSize: 100 }).then((res) => {
                const sum = res.results.reduce((s, r) => s + r.value, 0);
                days.push({
                  day: new Date(iso).toLocaleDateString("en-US", {
                    weekday: "short",
                    day: "numeric",
                  }),
                  ml: sum,
                });
              }),
            );
          }
          await Promise.all(promises);
          return days;
        })(),
      ]);
      const mapped: WaterRecord[] = todayData.results
        .map((m) => ({
          id: m.id,
          value: m.value,
          time: new Date(m.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          date: m.date,
        }))
        .sort((a, b) => b.time.localeCompare(a.time));
      setRecords(mapped);
      setCount(todayData.count);
      setHasPrevious(!!todayData.previous);
      setHasNext(!!todayData.next);
      setDaily(weeklyData);
    } catch (err) {
      const msg = err instanceof Error ? (err as Error).message : "Failed to load hydration data.";
      setError(msg);
      setRecords([]);
      setDaily([]);
      setCount(0);
      setHasPrevious(false);
      setHasNext(false);
    } finally {
      if (isInitial) {
        initialLoad.current = false;
        setLoading(false);
      } else {
        setRefreshing(false);
      }
    }
  }, [selectedDate, page, pageSize]);

  useEffect(() => {
    loadWater();
  }, [loadWater]);

  useEffect(() => {
    setPage(1);
  }, [selectedDate]);

  const consumedMl = useMemo(
    () => records.reduce((sum, r) => sum + r.value, 0),
    [records],
  );
  const remaining = Math.max(0, DAILY_TARGET_ML - consumedMl);
  const pct = Math.min(100, Math.round((consumedMl / DAILY_TARGET_ML) * 100));
  const dailyWithTrend = useMemo(() => computeTrend(daily), [daily]);
  const total = useMemo(() => weekTotal(daily), [daily]);
  const avg = useMemo(() => weekAvg(daily), [daily]);
  const best = useMemo(() => bestDay(daily), [daily]);

  const addWater = useCallback(async (amountMl: number) => {
    try {
      await addWaterApi(amountMl, selectedDate);
      await loadWater();
    } catch (err) {
      const msg = err instanceof Error ? (err as Error).message : "Failed to log water.";
      setError(msg);
    }
  }, [selectedDate, loadWater]);

  const handleDeleteWater = useCallback(async (id: string) => {
    try {
      await deleteWater(id);
      await loadWater();
    } catch (err) {
      const msg = err instanceof Error ? (err as Error).message : "Failed to delete water log.";
      setError(msg);
    }
  }, [loadWater]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(count / pageSize)),
    [count, pageSize],
  );
  const from = Math.min((page - 1) * pageSize + 1, count);
  const to = Math.min(page * pageSize, count);

  return {
    selectedDate,
    records,
    daily,
    dailyWithTrend,
    loading,
    refreshing,
    error,
    page,
    setPage,
    pageSize,
    count,
    hasPrevious,
    hasNext,
    totalPages,
    from,
    to,
    consumedMl,
    remaining,
    pct,
    weekTotal: total,
    weekAvg: avg,
    bestDay: best,
    addWater,
    handleDeleteWater,
    setError,
  };
}
