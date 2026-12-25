"use client";

import { useEffect, useRef, useState } from "react";

const STAGES = [
  {
    eyebrow: "01 · Whole Ingredients",
    title: "Every meal starts with real, whole foods.",
    description:
      "Leafy greens, slow-digesting grains, and clean proteins form the foundation of sustainable energy.",
    calories: "540 kcal",
    protein: "34 g",
    carbs: "48 g",
    fat: "18 g",
  },
  {
    eyebrow: "02 · Macro Decomposition",
    title: "See the exact balance inside every bowl.",
    description:
      "HealthTrack breaks down every serving into protein, complex carbohydrates, and healthy fats—automatically.",
    calories: "540 kcal",
    protein: "34 g",
    carbs: "48 g",
    fat: "18 g",
  },
  {
    eyebrow: "03 · Daily Alignment",
    title: "Assembled into your daily nutrition budget.",
    description:
      "Watch each meal slot seamlessly into your calorie and hydration goals without guesswork.",
    calories: "1,680 / 2,200 kcal",
    protein: "118 / 150 g",
    carbs: "185 / 250 g",
    fat: "52 / 70 g",
  },
];

export function ScrollBowlStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const raw = -rect.top / scrollable;
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress(clamped);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const stageIndex = progress < 0.33 ? 0 : progress < 0.68 ? 1 : 2;
  const activeStage = STAGES[stageIndex];

  // Smoothly scrub rotation, scale, and floating ingredient offsets
  const rotation = progress * 45;
  const scale = 0.92 + Math.sin(progress * Math.PI) * 0.1;
  const spread = Math.sin(progress * Math.PI) * 36;

  return (
    <section
      ref={containerRef}
      className="relative mx-auto max-w-7xl px-6 py-12 sm:px-10 lg:min-h-[220vh]"
    >
      <div className="lg:sticky lg:top-16 lg:flex lg:min-h-[82vh] lg:items-center">
        <div className="grid w-full items-center gap-10 rounded-3xl border border-[#E2DFD4] bg-white p-6 sm:p-10 lg:grid-cols-12">
          {/* Left: Synchronized Editorial Copy */}
          <div className="space-y-5 lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#194C3B]">
              {activeStage.eyebrow}
            </p>
            <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#252B27] sm:text-4xl">
              {activeStage.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#777F77]">
              {activeStage.description}
            </p>

            {/* Progress Indicator */}
            <div className="flex items-center gap-2 pt-2">
              {STAGES.map((s, idx) => (
                <div
                  key={s.eyebrow}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === stageIndex
                      ? "w-8 bg-[#194C3B]"
                      : "w-2.5 bg-[#EAE7DC]"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Center: Pinned Rotating & Scaling Food Bowl */}
          <div className="relative flex items-center justify-center py-8 lg:col-span-4">
            {/* Floating Ingredient Callouts */}
            <div
              style={{
                transform: `translate(${-spread}px, ${-spread * 0.6}px)`,
              }}
              className="absolute left-2 top-4 z-10 rounded-xl border border-[#E2DFD4] bg-[#F6F4ED] px-3 py-1.5 text-xs font-medium text-[#252B27] shadow-sm transition-transform duration-75"
            >
              🥑 Healthy Fats · 18g
            </div>

            <div
              style={{
                transform: `translate(${spread}px, ${-spread * 0.4}px)`,
              }}
              className="absolute right-2 top-8 z-10 rounded-xl border border-[#E2DFD4] bg-[#E9EEE5] px-3 py-1.5 text-xs font-medium text-[#194C3B] shadow-sm transition-transform duration-75"
            >
              🍗 Lean Protein · 34g
            </div>

            <div
              style={{
                transform: `translate(${-spread * 0.5}px, ${spread * 0.7}px)`,
              }}
              className="absolute bottom-4 left-6 z-10 rounded-xl border border-[#E2DFD4] bg-white px-3 py-1.5 text-xs font-medium text-[#252B27] shadow-sm transition-transform duration-75"
            >
              🌾 Complex Carbs · 48g
            </div>

            <div
              style={{
                transform: `rotate(${rotation}deg) scale(${scale})`,
              }}
              className="h-60 w-60 overflow-hidden rounded-full border-4 border-[#EAE7DC] bg-[#F6F4ED] shadow-xl transition-transform duration-75 sm:h-72 sm:w-72"
            >
              <img
                src="/images/hero-bowl.jpg"
                alt="Scroll-animated Mediterranean grain bowl"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Right: Synchronized Nutritional Readout */}
          <div className="space-y-3 rounded-2xl border border-[#E2DFD4] bg-[#F6F4ED] p-5 lg:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777F77]">
              Live Bowl Breakdown
            </p>
            <p className="font-editorial tabular-nums text-2xl font-semibold text-[#194C3B]">
              {activeStage.calories}
            </p>
            <div className="space-y-2 border-t border-[#E2DFD4] pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[#777F77]">Protein</span>
                <span className="tabular-nums font-semibold text-[#252B27]">
                  {activeStage.protein}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#777F77]">Carbohydrates</span>
                <span className="tabular-nums font-semibold text-[#252B27]">
                  {activeStage.carbs}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#777F77]">Fat</span>
                <span className="tabular-nums font-semibold text-[#252B27]">
                  {activeStage.fat}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
