"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
const HIGHLIGHTS = [
  "Track your progress daily",
  "Get personalized insights",
  "Achieve your health goals",
];
export function CtaBanner() {
  const prefersReduced = useReducedMotion();
  return (
    <section className="py-12 sm:py-16">
      {" "}
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16">
        {" "}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 px-6 py-12 text-white shadow-2xl shadow-blue-900/20 sm:px-12 sm:py-16"
        >
          {" "}
          {/* Background fitness/nature photography with graceful fallback */}{" "}
          <img
            src="https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1600&q=80"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-overlay"
          />{" "}
          {/* Decorative gradient orbs */}{" "}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-sky-300/25 blur-3xl"
          />{" "}
          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {" "}
            <div className="lg:col-span-7 space-y-5">
              {" "}
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                {" "}
                <Sparkles size={13} /> <span>Start Your Journey</span>{" "}
              </div>{" "}
              <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.6rem] lg:leading-tight">
                {" "}
                Your Health Journey Starts Here.{" "}
              </h2>{" "}
              <p className="max-w-lg text-sm leading-relaxed text-blue-100 sm:text-base">
                {" "}
                Take the first step towards a healthier, more balanced routine
                with clear nutrition and activity tracking.{" "}
              </p>{" "}
              <div className="pt-1">
                {" "}
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-blue-700 shadow-lg hover:bg-blue-50 hover:-translate-y-0.5 transition-all"
                >
                  {" "}
                  Get Started Free <ArrowRight size={16} />{" "}
                </Link>{" "}
              </div>{" "}
            </div>{" "}
            <div className="lg:col-span-5 flex flex-col gap-3.5 lg:items-end">
              {" "}
              <div className="space-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                {" "}
                {HIGHLIGHTS.map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-sm">
                    {" "}
                    <CheckCircle2
                      size={17}
                      className="shrink-0 text-sky-200"
                    />{" "}
                    <span className="font-medium text-white">{item}</span>{" "}
                  </div>
                ))}{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </motion.div>{" "}
      </div>{" "}
    </section>
  );
}
