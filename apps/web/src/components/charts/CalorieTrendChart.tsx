"use client";

import { memo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface CalorieTrendChartProps {
  data: { day: string; calories: number | null }[];
  goal: number;
}

export const CalorieTrendChart = memo(function CalorieTrendChart({
  data,
  goal,
}: CalorieTrendChartProps) {
  return (
    <div
      className="mt-4 h-[210px]"
      role="img"
      aria-label="Calorie intake over the last seven days"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="dashboard-calories" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand-blue)" stopOpacity={0.2} />
              <stop offset="95%" stopColor="var(--brand-blue)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
          <Tooltip
            formatter={(value) => [`${Number(value ?? 0).toLocaleString()} kcal`, "Calories"]}
            contentStyle={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border)", borderRadius: 8, fontSize: 12 }}
          />
          {goal > 0 && (
            <ReferenceLine y={goal} stroke="var(--chart-orange)" strokeDasharray="4 4" />
          )}
          <Area
            type="monotone"
            dataKey="calories"
            connectNulls
            stroke="var(--brand-blue)"
            strokeWidth={2.5}
            fill="url(#dashboard-calories)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});