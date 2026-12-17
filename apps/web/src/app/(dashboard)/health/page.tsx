"use client";

import { useState } from "react";
import { Scale, Plus } from "lucide-react";
import PageContainer from "@/components/layout/PageContainer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Toast } from "@/components/ui/toast";

interface WeightRecord {
  id: string;
  date: string;
  weight: number;
}

const INITIAL_RECORDS: WeightRecord[] = [
  { id: "w1", date: "Dec 17", weight: 74.2 },
  { id: "w2", date: "Dec 14", weight: 74.6 },
  { id: "w3", date: "Dec 10", weight: 74.9 },
  { id: "w4", date: "Dec 06", weight: 75.3 },
];

export default function HealthPage() {
  const [records, setRecords] = useState<WeightRecord[]>(INITIAL_RECORDS);
  const [newWeight, setNewWeight] = useState("");
  const [toastOpen, setToastOpen] = useState(false);

  const handleAddWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(newWeight);
    if (Number.isNaN(parsed) || parsed <= 0) return;

    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
    });
    setRecords((prev) => [
      { id: `w-${Date.now()}`, date: today, weight: parsed },
      ...prev,
    ]);
    setNewWeight("");
    setToastOpen(true);
  };

  const latest = records[0]?.weight ?? 74.2;

  return (
    <PageContainer
      title="Weight Tracking"
      description="Monitor your body weight trend and log new measurements."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Current Weight</CardTitle>
              <CardDescription>Latest recorded measurement</CardDescription>
            </div>
            <Scale size={18} className="text-[#194C3B]" />
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="font-editorial tabular-nums text-4xl font-semibold text-[#252B27]">
              {latest.toFixed(1)}{" "}
              <span className="font-sans text-sm font-normal text-[#777F77]">kg</span>
            </p>

            <form onSubmit={handleAddWeight} className="flex gap-2.5">
              <input
                type="number"
                step="0.1"
                min="20"
                max="300"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                placeholder="e.g. 74.0"
                className="tabular-nums flex-1 rounded-lg border border-[#E2DFD4] bg-[#F6F4ED] px-3.5 py-2 text-sm text-[#252B27] outline-none focus:border-[#194C3B] focus:bg-white"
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
              <CardTitle>Weight History</CardTitle>
              <CardDescription>Recent measurements</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-[#EAE7DC] p-0">
            {records.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between px-5 py-3.5 text-sm"
              >
                <span className="text-[#777F77]">{rec.date}</span>
                <span className="tabular-nums font-semibold text-[#252B27]">
                  {rec.weight.toFixed(1)} kg
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Toast
        open={toastOpen}
        message="Weight entry logged."
        onClose={() => setToastOpen(false)}
      />
    </PageContainer>
  );
}
