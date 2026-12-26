"use client";

import { useEffect, useRef, useState } from "react";
import {
  formatCompact,
  formatInt,
  formatLongDate,
  formatWeekday,
} from "./analytics-utils";

interface ChartDatum {
  iso: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  isSelected: boolean;
}

interface CalorieChartProps {
  data: ChartDatum[];
  goal: number;
  height: number;
  onSelect: (iso: string) => void;
}

function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const exponent = Math.floor(Math.log10(value));
  const base = 10 ** exponent;
  const normalized = value / base;
  const multiplier =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10;
  return multiplier * base;
}

function formatDelta(
  calories: number | null,
  goal: number,
): string | null {
  if (calories === null || goal <= 0) return null;
  const difference = goal - calories;
  if (difference > 0) return `${formatInt(difference)} under goal`;
  if (difference < 0) return `${formatInt(Math.abs(difference))} over goal`;
  return "Goal met";
}

export function CalorieChart({
  data,
  goal,
  height,
  onSelect,
}: CalorieChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(
    null,
  );

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateWidth = () => setWidth(element.clientWidth);
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const padding = { top: 26, right: 14, bottom: 30, left: 44 };
  const plotWidth = Math.max(0, width - padding.left - padding.right);
  const plotHeight = Math.max(0, height - padding.top - padding.bottom);
  const baselineY = padding.top + plotHeight;
  const maxCalories = data.reduce(
    (max, day) => Math.max(max, day.calories ?? 0),
    0,
  );
  const maxValue = niceMax(Math.max(goal, maxCalories) * 1.06);
  const slot = data.length > 0 ? plotWidth / data.length : plotWidth;
  const barWidth = Math.max(2, Math.min(36, slot * 0.56));
  const noIntake =
    data.length > 0 && data.every((day) => (day.calories ?? 0) === 0);

  const values = data
    .map((day) => day.calories)
    .filter((value): value is number => value !== null);
  const ariaLabel =
    values.length === 0
      ? "No calorie data for this period."
      : `Calorie trend across ${data.length} days. Values range from ${formatInt(Math.min(...values))} to ${formatInt(Math.max(...values))} calories. Daily goal is ${formatInt(goal)}.`;

  const labelStep =
    data.length <= 8 ? 1 : data.length <= 14 ? 2 : Math.ceil(data.length / 8);

  return (
    <div className="w-full">
      <div ref={containerRef} className="relative w-full" style={{ height }}>
        {width > 0 ? (
          <>
            <svg
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={ariaLabel}
              className="block"
            >
              {Array.from({ length: 5 }, (_, index) => {
                const value = (maxValue / 4) * index;
                const y = baselineY - (value / maxValue) * plotHeight;
                return (
                  <line
                    key={value}
                    x1={padding.left}
                    x2={width - padding.right}
                    y1={y}
                    y2={y}
                    stroke="#d3cdbc"
                    strokeWidth={index === 0 ? 1 : 1}
                    opacity={index === 0 ? 0.8 : 0.55}
                  />
                );
              })}

              {Array.from({ length: 5 }, (_, index) => {
                const value = (maxValue / 4) * index;
                const y = baselineY - (value / maxValue) * plotHeight;
                return (
                  <text
                    key={`label-${value}`}
                    x={padding.left - 10}
                    y={y + 3}
                    textAnchor="end"
                    fontSize={9.5}
                    fill="#5e6459"
                  >
                    {formatCompact(value)}
                  </text>
                );
              })}

              {goal > 0 && goal <= maxValue ? (
                <>
                  <line
                    x1={padding.left}
                    x2={width - padding.right}
                    y1={baselineY - (goal / maxValue) * plotHeight}
                    y2={baselineY - (goal / maxValue) * plotHeight}
                    stroke="#1a1d17"
                    strokeWidth={1}
                    strokeDasharray="3 3"
                    opacity={0.5}
                  />
                  <text
                    x={width - padding.right}
                    y={baselineY - (goal / maxValue) * plotHeight - 6}
                    textAnchor="end"
                    fontSize={9.5}
                    fill="#5e6459"
                  >
                    Target {formatCompact(goal)}
                  </text>
                </>
              ) : null}

              {data.map((day, index) => {
                const x = padding.left + index * slot + (slot - barWidth) / 2;
                const hasValue = day.calories !== null;
                const value = day.calories ?? 0;
                const safeHeight =
                  hasValue && value > 0 ? (value / maxValue) * plotHeight : 0;
                const y = baselineY - safeHeight;
                const isOver = hasValue && value > goal && goal > 0;
                const fill =
                  !hasValue || value === 0
                    ? "#d3cdbc"
                    : isOver
                      ? "#b04a36"
                      : "#1d4434";
                const isSelected = day.isSelected;

                return (
                  <g key={day.iso}>
                    {hasValue && safeHeight > 0 ? (
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={safeHeight}
                        rx={Math.min(2, barWidth / 2)}
                        fill={fill}
                        stroke={isSelected ? "#0f241c" : "none"}
                        strokeWidth={isSelected ? 1.25 : 0}
                      />
                    ) : (
                      <rect
                        x={x}
                        y={baselineY - 1}
                        width={barWidth}
                        height={2}
                        fill="none"
                        stroke="#b9b2a0"
                        strokeWidth={1}
                        strokeDasharray={hasValue ? "2 2" : undefined}
                      />
                    )}

                    {isSelected ? (
                      <circle
                        cx={x + barWidth / 2}
                        cy={hasValue && safeHeight > 0 ? y : baselineY}
                        r={2.5}
                        fill="#0f241c"
                      />
                    ) : null}

                    {index % labelStep === 0 || index === data.length - 1 ? (
                      <text
                        x={x + barWidth / 2}
                        y={height - 10}
                        textAnchor="middle"
                        fontSize={9.5}
                        fill={
                          isSelected || hoverIndex === index
                            ? "#1a1d17"
                            : "#5e6459"
                        }
                        fontWeight={isSelected ? 600 : 400}
                      >
                        {data.length <= 8
                          ? formatWeekday(day.iso)
                          : day.iso.slice(8)}
                      </text>
                    ) : null}
                  </g>
                );
              })}

              {hoverIndex !== null && data[hoverIndex] ? (
                <line
                  x1={padding.left + hoverIndex * slot + slot / 2}
                  x2={padding.left + hoverIndex * slot + slot / 2}
                  y1={padding.top}
                  y2={baselineY}
                  stroke="#1a1d17"
                  strokeWidth={1}
                  strokeDasharray="2 3"
                  opacity={0.25}
                />
              ) : null}
            </svg>

            {data.map((day, index) => (
              <rect
                key={`overlay-${day.iso}`}
                x={padding.left + index * slot}
                y={padding.top}
                width={slot}
                height={plotHeight}
                fill="transparent"
                style={{ cursor: "pointer" }}
                onMouseEnter={() => {
                  setHoverIndex(index);
                  setTooltip({
                    x: padding.left + index * slot + slot / 2,
                    y: 8,
                  });
                }}
                onMouseMove={() => {
                  setTooltip({
                    x: padding.left + index * slot + slot / 2,
                    y: 8,
                  });
                }}
                onMouseLeave={() => {
                  setHoverIndex(null);
                  setTooltip(null);
                }}
                onClick={() => onSelect(day.iso)}
              />
            ))}

            {noIntake ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <p className="rounded-[2px] border border-line bg-paper/95 px-3 py-1.5 text-[11px] text-muted">
                  No intake logged in this period.
                </p>
              </div>
            ) : null}

            {hoverIndex !== null && data[hoverIndex] && tooltip ? (
              <div
                className="pointer-events-none absolute z-10 w-[220px] rounded-[2px] border border-cream/15 bg-ink px-3 py-2.5 text-cream"
                style={{
                  left: Math.max(
                    8,
                    Math.min(tooltip.x - 110, width - 232),
                  ),
                  top: tooltip.y,
                }}
              >
                <p className="text-[10px] font-medium text-cream/65">
                  {formatLongDate(data[hoverIndex].iso)}
                </p>
                <p className="mt-1 tabular-nums text-[18px] font-semibold leading-none">
                  {data[hoverIndex].calories === null
                    ? "—"
                    : formatInt(data[hoverIndex].calories)}
                  <span className="ml-1 text-[10px] font-normal text-cream/60">
                    kcal
                  </span>
                </p>
                <p className="mt-1.5 text-[10px] text-cream/70">
                  P{" "}
                  {data[hoverIndex].protein === null
                    ? "—"
                    : formatInt(data[hoverIndex].protein)}{" "}
                  · C{" "}
                  {data[hoverIndex].carbs === null
                    ? "—"
                    : formatInt(data[hoverIndex].carbs)}{" "}
                  · F{" "}
                  {data[hoverIndex].fat === null
                    ? "—"
                    : formatInt(data[hoverIndex].fat)}
                </p>
                <p
                  className={`mt-1.5 text-[10px] font-medium ${
                    formatDelta(data[hoverIndex].calories, goal)?.includes("over")
                      ? "text-[#e7a69a]"
                      : "text-[#b9bcae]"
                  }`}
                >
                  {formatDelta(data[hoverIndex].calories, goal) ?? "No goal set"}
                </p>
                <p className="mt-2 border-t border-cream/15 pt-1.5 text-[9px] uppercase tracking-[0.04em] text-cream/50">
                  Select this day
                </p>
              </div>
            ) : null}
          </>
        ) : (
          <div
            className="flex items-center justify-center text-[11px] text-muted"
            style={{ height }}
          >
            Loading chart…
          </div>
        )}
      </div>
    </div>
  );
}