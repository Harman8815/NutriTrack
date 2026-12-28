"use client";
import { motion, useReducedMotion } from "framer-motion";
import {
  BarChart3,
  Droplets,
  Dumbbell,
  Footprints,
  Heart,
  Scale,
  Target,
  TrendingUp,
  Utensils,
} from "lucide-react";
const SHOWCASE_FEATURES = [
  {
    title: "Smart Nutrition",
    desc: "Get detailed macro and micronutrient breakdowns for every meal you log.",
    icon: Utensils,
    accent: "bg-emerald-50 text-emerald-600 border-emerald-100",
    span: "sm:col-span-1",
  },
  {
    title: "Visual Analytics",
    desc: "Understand your weekly and monthly trends with clear, readable charts.",
    icon: BarChart3,
    accent: "bg-blue-50 text-blue-600 border-blue-100",
    span: "sm:col-span-1",
  },
  {
    title: "Weight Tracking",
    desc: "Monitor your progress over time with gentle, trend-focused milestones.",
    icon: Scale,
    accent: "bg-indigo-50 text-indigo-600 border-indigo-100",
    span: "sm:col-span-1",
  },
  {
    title: "Water Tracking",
    desc: "Stay hydrated throughout the day and hit your daily fluid targets.",
    icon: Droplets,
    accent: "bg-sky-50 text-sky-600 border-sky-100",
    span: "sm:col-span-1",
  },
  {
    title: "Activity Tracking",
    desc: "Log workouts, daily movement, and active minutes in one unified feed.",
    icon: Dumbbell,
    accent: "bg-purple-50 text-purple-600 border-purple-100",
    span: "sm:col-span-1",
  },
  {
    title: "Personalized Goals",
    desc: "Set realistic, adaptive targets tailored to your lifestyle and pace.",
    icon: Target,
    accent: "bg-amber-50 text-amber-600 border-amber-100",
    span: "sm:col-span-1",
  },
];
export function FeaturesShowcase() {
  const prefersReduced = useReducedMotion();
  return (
    <section id="features" className="relative py-16 sm:py-24">
      {" "}
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16">
        {" "}
        {/* Section Header */}{" "}
        <div className="mx-auto max-w-2xl text-center space-y-3 mb-14">
          {" "}
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm">
            {" "}
            <Heart size={13} className="text-blue-600" />{" "}
            <span>Powerful Features</span>{" "}
          </div>{" "}
          <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {" "}
            Everything You Need for a{" "}
            <span className="text-blue-600">Healthier Life</span>{" "}
          </h2>{" "}
          <p className="text-base text-slate-600">
            {" "}
            From daily meals to long-term milestones, HealthTrack brings your
            wellness essentials together.{" "}
          </p>{" "}
        </div>{" "}
        {/* Asymmetrical 2-Column Layout */}{" "}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {" "}
          {/* Left: Smartwatch / Activity Visual */}{" "}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative flex justify-center lg:col-span-5"
          >
            {" "}
            {/* Ambient ring */}{" "}
            <div
              aria-hidden="true"
              className="absolute inset-0 m-auto h-72 w-72 rounded-full bg-gradient-to-tr from-blue-200/50 via-sky-100/60 to-teal-100/50 blur-2xl"
            />{" "}
            <div
              aria-hidden="true"
              className="absolute inset-0 m-auto h-64 w-64 rounded-full border border-blue-200/60"
            />{" "}
            {/* Watch Frame */}{" "}
            <div className="relative flex h-64 w-56 flex-col items-center justify-between rounded-[2.75rem] border-[6px] border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-white shadow-2xl shadow-blue-900/20">
              {" "}
              <div className="flex items-center gap-1.5 text-xs font-medium text-teal-400">
                {" "}
                <Footprints size={14} /> <span>Steps</span>{" "}
              </div>{" "}
              <div className="text-center">
                {" "}
                <p className="font-mono text-4xl font-bold tracking-tight">
                  {" "}
                  8,450{" "}
                </p>{" "}
                <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                  {" "}
                  <TrendingUp size={12} /> <span>+12%</span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="w-full space-y-1.5">
                {" "}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  {" "}
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-blue-500 to-teal-400" />{" "}
                </div>{" "}
                <p className="text-center text-[10px] text-slate-400">
                  {" "}
                  84% of daily 10k goal{" "}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </motion.div>{" "}
          {/* Right: 6 Feature Cards */}{" "}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {" "}
            {SHOWCASE_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: prefersReduced ? 0 : idx * 0.07,
                    ease: "easeOut",
                  }}
                  whileHover={prefersReduced ? undefined : { y: -3 }}
                  className={`group rounded-2xl border border-white/90 bg-white/85 p-5 shadow-md shadow-slate-900/5 backdrop-blur-md transition-all duration-300 hover:border-blue-200 hover:shadow-xl ${feat.span}`}
                >
                  {" "}
                  <div className="flex items-start gap-4">
                    {" "}
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${feat.accent} transition-transform duration-300 group-hover:scale-105`}
                    >
                      {" "}
                      <Icon size={20} />{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <h3 className="text-base font-semibold text-slate-900">
                        {" "}
                        {feat.title}{" "}
                      </h3>{" "}
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {" "}
                        {feat.desc}{" "}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                </motion.div>
              );
            })}{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </section>
  );
}
