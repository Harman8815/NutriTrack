"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Plus } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { createMetricApi, deleteMetricApi, listMetricsApi } from "@/lib/api";

interface ActivityRecord {
  id: string;
  date: string;
  minutes: number;
}

function formatDisplayDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });
}

export default function ActivityPage() {
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const [newMinutes, setNewMinutes] = useState("");
  const [toastOpen, setToastOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [count, setCount] = useState(0);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [hasNext, setHasNext] = useState(false);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(count / pageSize)),
    [count, pageSize],
  );

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listMetricsApi({
        type: "activity",
        page: String(page),
        page_size: String(pageSize),
      });
      const metrics = data.results;
      const mapped: ActivityRecord[] = metrics
        .map((m) => ({
          id: m.id,
          date: m.date,
          minutes: Math.round(m.value),
        }))
        .sort((a, b) => b.date.localeCompare(a.date));
      setRecords(mapped);
      setCount(data.count);
      setHasPrevious(!!data.previous);
      setHasNext(!!data.next);
    } catch (err: any) {
      setError(err.message || "Failed to load activity data.");
      setRecords([]);
      setCount(0);
      setHasPrevious(false);
      setHasNext(false);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const totalMinutes = records.reduce((sum, r) => sum + r.minutes, 0);

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(newMinutes);
    if (Number.isNaN(parsed) || parsed <= 0) return;

    setError("");
    try {
      await createMetricApi({
        type: "activity",
        value: parsed,
        unit: "min",
        date: new Date().toISOString().slice(0, 10),
      });
      setNewMinutes("");
      await loadActivities();
      setToastOpen(true);
    } catch (err: any) {
      setError(err.message || "Failed to log activity.");
    }
  };

  const handleDeleteActivity = async (id: string) => {
    if (!window.confirm("Delete this activity record?")) return;
    try {
      await deleteMetricApi(id);
      await loadActivities();
    } catch (err: any) {
      setError(err.message || "Failed to delete activity record.");
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {error && (
        <div className="mb-4 rounded-lg border border-[#C46A4A]/35 bg-[#F9EDE8] px-4 py-3 text-sm text-[#8F3F24]">
          {error}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Activity Tracking</CardTitle>
              <CardDescription>Log your daily movement</CardDescription>
            </div>
            <Activity size={18} className="text-[#194C3B]" />
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="font-editorial tabular-nums text-4xl font-semibold text-[#252B27]">
              {totalMinutes}{" "}
              <span className="font-sans text-sm font-normal text-[#777F77]">
                min
              </span>
            </p>

            <form onSubmit={handleAddActivity} className="flex gap-2.5">
              <input
                type="number"
                step="1"
                min="1"
                max="1440"
                value={newMinutes}
                onChange={(e) => setNewMinutes(e.target.value)}
                placeholder="e.g. 30"
                className="flex-1 rounded-lg border border-[#E2DFD4] bg-[#F6F4ED] px-3.5 py-2 text-sm text-[#252B27] outline-none focus:border-[#194C3B] focus:bg-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#194C3B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#123B2E]"
              >
                <Plus size={15} />
                Log
              </button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Activity History</CardTitle>
              <CardDescription>Recent activity sessions</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-[#EAE7DC] p-0">
            {records.length === 0 ? (
              <div className="px-5 py-12 flex flex-col items-center justify-center text-center">
                <EmptyState
                  icon={<Activity size={20} />}
                  title="No activity recorded yet"
                  description="Log your first activity session to get started."
                />
              </div>
            ) : (
              records.map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between px-5 py-3.5 text-sm"
                >
                  <span className="text-[#777F77]">
                    {formatDisplayDate(rec.date)}
                  </span>
                  <span className="tabular-nums font-semibold text-[#252B27]">
                    {rec.minutes} min
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteActivity(rec.id)}
                    aria-label="Delete activity record"
                    className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <span>🗑</span>
                  </button>
                </div>
              ))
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
          </CardContent>
        </Card>
      </div>

      <Toast
        open={toastOpen}
        message="Activity logged."
        onClose={() => setToastOpen(false)}
      />
    </PageContainer>
  );
}
