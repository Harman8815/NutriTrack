"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, ShieldCheck } from "lucide-react";
const SAMPLE_STORIES = [
  {
    quote:
      "Having meals, hydration, and daily steps in one calm view made it much easier to stay consistent without feeling overwhelmed.",
    name: "Sample Member A",
    role: "Community Placeholder · Runner",
    initials: "MA",
    tone: "bg-blue-100 text-blue-700",
  },
  {
    quote:
      "The weekly nutrition breakdown helped me spot where my protein intake was falling short and adjust my lunches effortlessly.",
    name: "Sample Member B",
    role: "Community Placeholder · Designer",
    initials: "MB",
    tone: "bg-teal-100 text-teal-700",
  },
  {
    quote:
      "Simple, fast, and uncluttered. I can log breakfast in seconds and check my hydration goal before heading out.",
    name: "Sample Member C",
    role: "Community Placeholder · Coach",
    initials: "MC",
    tone: "bg-purple-100 text-purple-700",
  },
];
export function TestimonialsSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const prefersReduced = useReducedMotion();
  const prev = () =>
    setActiveIdx((i) => (i === 0 ? SAMPLE_STORIES.length - 1 : i - 1));
  const next = () =>
    setActiveIdx((i) => (i === SAMPLE_STORIES.length - 1 ? 0 : i + 1));
  return (
    <section id="testimonials" className="relative py-16 sm:py-24">
      {" "}
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16">
        {" "}
        {/* Header */}{" "}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end mb-12">
          {" "}
          <div className="space-y-3 max-w-xl">
            {" "}
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm">
              {" "}
              <ShieldCheck size={13} />{" "}
              <span>Community Stories (Preview Placeholders)</span>{" "}
            </div>{" "}
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {" "}
              Real People.{" "}
              <span className="text-blue-600">Real Results.</span>{" "}
            </h2>{" "}
            <p className="text-base text-slate-600">
              {" "}
              See how a unified daily routine helps members build sustainable
              nutrition and movement habits.{" "}
            </p>{" "}
          </div>{" "}
          <div className="flex items-center gap-2">
            {" "}
            <button
              type="button"
              onClick={prev}
              aria-label="Previous story"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-blue-300 hover:text-blue-600 transition-colors"
            >
              {" "}
              <ChevronLeft size={18} />{" "}
            </button>{" "}
            <button
              type="button"
              onClick={next}
              aria-label="Next story"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-blue-300 hover:text-blue-600 transition-colors"
            >
              {" "}
              <ChevronRight size={18} />{" "}
            </button>{" "}
          </div>{" "}
        </div>{" "}
        {/* Cards Grid */}{" "}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {" "}
          {SAMPLE_STORIES.map((story, idx) => {
            const isHighlighted = idx === activeIdx;
            return (
              <motion.article
                key={story.name}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReduced ? 0 : idx * 0.08,
                }}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 backdrop-blur-md transition-all duration-300 ${isHighlighted ? "border-blue-200 bg-white shadow-xl shadow-blue-900/10" : "border-white/90 bg-white/80 shadow-md shadow-slate-900/5"}`}
              >
                {" "}
                <div>
                  {" "}
                  <Quote
                    size={22}
                    className="mb-3 text-blue-500/40"
                    aria-hidden="true"
                  />{" "}
                  <p className="text-sm leading-relaxed text-slate-700">
                    {" "}
                    &ldquo;{story.quote}&rdquo;{" "}
                  </p>{" "}
                </div>{" "}
                <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-100">
                  {" "}
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${story.tone}`}
                  >
                    {" "}
                    {story.initials}{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <p className="text-sm font-semibold text-slate-900">
                      {" "}
                      {story.name}{" "}
                    </p>{" "}
                    <p className="text-xs text-slate-500">{story.role}</p>{" "}
                  </div>{" "}
                </div>{" "}
              </motion.article>
            );
          })}{" "}
        </div>{" "}
      </div>{" "}
    </section>
  );
}
