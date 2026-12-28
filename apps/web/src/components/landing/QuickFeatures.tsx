"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Apple, Activity, BarChart3, Target, ArrowRight } from "lucide-react";

const QUICK_FEATURES = [
  {
    title: "Nutrition Tracking",
    subtitle: "Log meals & track macros",
    icon: Apple,
    iconBg: "bg-blue-100 text-blue-600",
    glow: "hover:border-blue-200 hover:shadow-blue-500/10",
    href: "#features",
  },
  {
    title: "Activity Monitor",
    subtitle: "Track workouts & steps",
    icon: Activity,
    iconBg: "bg-emerald-100 text-emerald-600",
    glow: "hover:border-emerald-200 hover:shadow-emerald-500/10",
    href: "#features",
  },
  {
    title: "Insightful Analytics",
    subtitle: "Get personalized insights",
    icon: BarChart3,
    iconBg: "bg-purple-100 text-purple-600",
    glow: "hover:border-purple-200 hover:shadow-purple-500/10",
    href: "#features",
  },
  {
    title: "Set Goals",
    subtitle: "Reach your health goals",
    icon: Target,
    iconBg: "bg-amber-100 text-amber-600",
    glow: "hover:border-amber-200 hover:shadow-amber-500/10",
    href: "#features",
  },
];

export function QuickFeatures() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative z-10 -mt-2 pb-16 sm:pb-20">
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_FEATURES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.a
                key={item.title}
                href={item.href}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReduced ? 0 : idx * 0.08,
                  ease: "easeOut",
                }}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                className={`group flex items-center justify-between rounded-2xl border border-white/80 bg-white/85 p-4 shadow-md shadow-slate-900/5 backdrop-blur-md transition-all duration-300 hover:shadow-xl ${item.glow}`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconBg} transition-transform duration-300 group-hover:scale-105`}
                  >
                    <Icon size={20} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </h2>
                    <p className="text-xs text-slate-500">{item.subtitle}</p>
                  </div>
                </div>
                <ArrowRight
                  size={16}
                  className="shrink-0 text-slate-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-blue-600"
                />
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
