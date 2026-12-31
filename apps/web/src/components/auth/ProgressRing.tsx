"use client";

import React, { useEffect, useRef } from "react";

interface ProgressRingProps {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  sublabel?: string;
  className?: string;
  animate?: boolean;
}

export default function ProgressRing({
  value,
  size = 84,
  stroke = 6,
  color = "var(--brand-blue)",
  trackColor = "rgba(255,255,255,0.12)",
  label,
  sublabel,
  className = "",
  animate = true,
}: ProgressRingProps) {
  const circleRef = useRef<SVGCircleElement>(null);
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));

  useEffect(() => {
    if (!circleRef.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offset = circumference - (clamped / 100) * circumference;
    if (reduce || !animate) {
      circleRef.current.style.strokeDashoffset = String(offset);
      return;
    }
    circleRef.current.style.transition = "none";
    circleRef.current.style.strokeDashoffset = String(circumference);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (circleRef.current) {
          circleRef.current.style.transition =
            "stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1)";
          circleRef.current.style.strokeDashoffset = String(offset);
        }
      });
    });
  }, [clamped, circumference, animate]);

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {label && (
          <span className="font-mono text-lg font-bold tabular-nums leading-none">
            {label}
          </span>
        )}
        {sublabel && (
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-white/70">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}