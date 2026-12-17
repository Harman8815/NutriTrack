"use client";

import { useState } from "react";
import { Droplets, Plus } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { Toast } from "@/components/ui/toast";

const DAILY_TARGET_ML = 2500;

export default function FitnessPage() {
  const [consumedMl, setConsumedMl] = useState(2100);
  const [toastOpen, setToastOpen] = useState(false);

  const addWater = (amountMl: number) => {
    setConsumedMl((prev) => prev + amountMl);
    setToastOpen(true);
  };

  const pct = Math.min(100, Math.round((consumedMl / DAILY_TARGET_ML) * 100));

  return (
    <PageContainer
      title="Water Tracking"
      description="Stay hydrated throughout the day with quick-add logging."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Daily Hydration</CardTitle>
              <CardDescription>Target: 2,500 ml (2.5 L)</CardDescription>
            </div>
            <Droplets size={18} className="text-[#194C3B]" />
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-baseline justify-between">
              <p className="font-editorial tabular-nums text-4xl font-semibold text-[#252B27]">
                {(consumedMl / 1000).toFixed(2)}{" "}
                <span className="font-sans text-sm font-normal text-[#777F77]">L</span>
              </p>
              <span className="tabular-nums text-sm font-semibold text-[#194C3B]">
                {pct}%
              </span>
            </div>

            <ProgressBar value={consumedMl} max={DAILY_TARGET_ML} color="forest" />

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
