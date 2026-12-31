import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelectedDate } from "@/components/providers/SelectedDateProvider";
import { listActivity, addActivity as addActivityApi, updateActivity, deleteActivity } from "@/features/activity/services/activityApi";
import { ACTIVITY_GOAL_MINUTES, DEFAULT_PAGE_SIZE } from "@/features/activity/constants/activity";

export interface ActivityRecord {
  id: string;
  date: string;
  minutes: number;
}

export function useActivity() {
  const { selectedDate } = useSelectedDate();
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const [daily, setDaily] = useState<Array<{ day: string; minutes: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const initialLoad = useRef(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(DEFAULT_PAGE_SIZE);
  const [count, setCount] = useState(0);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [hasNext, setHasNext] = useState(false);

  const loadActivities = useCallback(async () => {
    const isInitial = initialLoad.current;
    if (isInitial) setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      const [todayData, weeklyData] = await Promise.all([
        listActivity({ date: selectedDate, page, pageSize }),
        (async () => {
          const days: Array<{ day: string; minutes: number }> = [];
          const base = new Date(`${selectedDate}T00:00:00`);
          const promises = [];
          for (let i = 6; i >= 0; i--) {
            const d = new Date(base);
            d.setDate(d.getDate() - i);
            const iso = d.toISOString().slice(0, 10);
            promises.push(
              listActivity({ date: iso, pageSize: 100 }).then((res) => {
                const sum = res.results.reduce((s, r) => s + r.value, 0);
                days.push({
                  day: new Date(iso).toLocaleDateString("en-US", {
                    weekday: "short",
                    day: "numeric",
                  }),
                  minutes: sum,
                });
              }),
            );
          }
          await Promise.all(promises);
          return days;
        })(),
      ]);
      const mapped: ActivityRecord[] = todayData.results
        .map((m) => ({ id: m.id, date: m.date, minutes: Math.round(m.value) }))
        .sort((a, b) => b.date.localeCompare(a.date));
      setRecords(mapped);
      setCount(todayData.count);
      setHasPrevious(!!todayData.previous);
      setHasNext(!!todayData.next);
      setDaily(weeklyData);
    } catch (err) {
      const msg = err instanceof Error ? (err as Error).message : "Failed to load activity data.";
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
    loadActivities();
  }, [loadActivities]);

  useEffect(() => {
    setPage(1);
  }, [selectedDate]);

  const totalMinutes = useMemo(() => records.reduce((sum, r) => sum + r.minutes, 0), [records]);
  const goalPct = Math.min(100, Math.round((totalMinutes / ACTIVITY_GOAL_MINUTES) * 100));
  const remainingGoal = Math.max(0, ACTIVITY_GOAL_MINUTES - totalMinutes);

  const dailyWithTrend = useMemo(() => {
    const windowSize = 3;
    return daily.map((d, i) => {
      const slice = daily.slice(Math.max(0, i - windowSize + 1), i + 1);
      const avg = slice.reduce((sum, x) => sum + x.minutes, 0) / slice.length;
      return { ...d, trend: Number(avg.toFixed(0)) };
    });
  }, [daily]);

  const weekTotal = useMemo(() => daily.reduce((sum, d) => sum + d.minutes, 0), [daily]);
  const weekAvg = useMemo(() => (daily.length ? Math.round(weekTotal / daily.length) : 0), [daily, weekTotal]);
  const bestDay = useMemo(() => {
    if (daily.length === 0) return null;
    return daily.reduce((a, b) => (b.minutes > a.minutes ? b : a));
  }, [daily]);
  const activeDays = useMemo(() => daily.filter((d) => d.minutes > 0).length, [daily]);

  const addActivity = useCallback(async (minutes: number) => {
    try {
      await addActivityApi(minutes, selectedDate);
      await loadActivities();
    } catch (err) {
      const msg = err instanceof Error ? (err as Error).message : "Failed to log activity.";
      setError(msg);
    }
  }, [selectedDate, loadActivities]);

  const handleUpdateActivity = useCallback(async (id: string, value: number, date: string) => {
    try {
      await updateActivity(id, value, date);
      await loadActivities();
    } catch (err) {
      const msg = err instanceof Error ? (err as Error).message : "Failed to update activity.";
      setError(msg);
    }
  }, [loadActivities]);

  const handleDeleteActivity = useCallback(async (id: string) => {
    try {
      await deleteActivity(id);
      await loadActivities();
    } catch (err) {
      const msg = err instanceof Error ? (err as Error).message : "Failed to delete activity record.";
      setError(msg);
    }
  }, [loadActivities]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(count / pageSize)), [count, pageSize]);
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
    totalMinutes,
    goalPct,
    remainingGoal,
    weekTotal,
    weekAvg,
    bestDay,
    activeDays,
    addActivity,
    handleUpdateActivity,
    handleDeleteActivity,
    setError,
  };
}
