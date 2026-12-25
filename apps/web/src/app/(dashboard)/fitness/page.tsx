"use client";

import { useCallback, useEffect, useState } from "react";
import { Droplets, Plus } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import { createMetricApi, listMetricsApi } from "@/lib/api";

const DAILY_TARGET_ML = 2500;
const TODAY = new Date().toISOString().slice(0, 10);

export default function FitnessPage() {
  const [records, setRecords] = useState<
    Array<{ id: string; value: number; time: string }>
  >([]);
  const [toastOpen, setToastOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWater = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listMetricsApi({
        type: "water",
        date: TODAY,
        page_size: "100",
      });
      const metrics = data.results;
      const mapped = metrics
        .map((m) => ({
          id: m.id,
          value: m.value,
          time: new Date(m.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }))
        .sort((a, b) => b.time.localeCompare(a.time));
      setRecords(mapped);
    } catch (err: any) {
      setError(err.message || "Failed to load hydration data.");
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWater();
  }, [loadWater]);

  const consumedMl = records.reduce((sum, r) => sum + r.value, 0);
  const pct = Math.min(100, Math.round((consumedMl / DAILY_TARGET_ML) * 100));

  const addWater = async (amountMl: number) => {
    try {
      await createMetricApi({
        type: "water",
        value: amountMl,
        unit: "ml",
        date: TODAY,
      });
      await loadWater();
      setToastOpen(true);
    } catch (err: any) {
      setError(err.message || "Failed to log water.");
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
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Daily Hydration</CardTitle>
              <CardDescription>
                Target: {DAILY_TARGET_ML / 1000} L ({DAILY_TARGET_ML} ml)
              </CardDescription>
            </div>
            <Droplets size={18} className="text-[#194C3B]" />
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-baseline justify-between">
              <p className="font-editorial tabular-nums text-4xl font-semibold text-[#252B27]">
                {(consumedMl / 1000).toFixed(2)}{" "}
                <span className="font-sans text-sm font-normal text-[#777F77]">
                  L
                </span>
              </p>
              <span className="tabular-nums text-sm font-semibold text-[#194C3B]">
                {pct}%
              </span>
            </div>

            <ProgressBar
              value={consumedMl}
              max={DAILY_TARGET_ML}
              color="forest"
            />

            {records.length === 0 && (
              <EmptyState
                icon={<Droplets size={20} />}
                title="No water logged today"
                description="Log your first glass to start tracking hydration."
              />
            )}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {[250, 500, 750].map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => addWater(ml)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DFD4] bg-[#F6F4ED] px-3.5 py-2 text-sm font-medium text-[#252B27] transition-colors hover:bg-[#EAE7DC]"
                >
                  <Plus size={14} className="text-[#194C3B]" />
                  {ml} ml
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Toast
        open={toastOpen}
        message="Hydration updated."
        onClose={() => setToastOpen(false)}
      />
    </PageContainer>
  );
}
