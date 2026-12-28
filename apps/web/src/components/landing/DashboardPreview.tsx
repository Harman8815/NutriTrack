"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Droplets,
  Flame,
  LayoutDashboard,
  Leaf,
  Scale,
  Search,
  Sparkles,
  Target,
  Utensils,
} from "lucide-react";
gsap.registerPlugin(ScrollTrigger);
const WEEKLY_BARS = [
  { day: "Mon", height: "54%", active: false },
  { day: "Tue", height: "72%", active: false },
  { day: "Wed", height: "62%", active: false },
  { day: "Thu", height: "86%", active: true },
  { day: "Fri", height: "70%", active: false },
  { day: "Sat", height: "92%", active: true },
  { day: "Sun", height: "64%", active: false },
];
export function DashboardPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".dash-reveal", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
      });
      const counters = sectionRef.current?.querySelectorAll("[data-count]");
      counters?.forEach((el) => {
        const target = parseFloat(el.getAttribute("data-count") || "0");
        const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 72%",
            once: true,
          },
          onUpdate: () => {
            el.textContent =
              decimals > 0
                ? obj.val.toFixed(decimals)
                : Math.round(obj.val).toLocaleString();
          },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);
  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden py-16 sm:py-24"
    >
      {" "}
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16">
        {" "}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {" "}
          {/* Left Copy */}{" "}
          <div className="dash-reveal lg:col-span-4 space-y-5">
            {" "}
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/80 px-3.5 py-1.5 text-xs font-semibold text-teal-700">
              {" "}
              <Sparkles size={13} /> <span>Track Your Progress</span>{" "}
            </div>{" "}
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {" "}
              Your Health,{" "}
              <span className="text-blue-600">At a Glance</span>{" "}
            </h2>{" "}
            <p className="text-base leading-relaxed text-slate-600">
              {" "}
              Get a complete overview of your nutrition, activity, hydration,
              and weight progress with clean visualizations and actionable daily
              insights.{" "}
            </p>{" "}
            <div className="pt-2">
              {" "}
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                {" "}
                View Dashboard <ArrowRight size={16} />{" "}
              </Link>{" "}
            </div>{" "}
          </div>{" "}
          {/* Right Layered Dashboard Showcase */}{" "}
          <div className="dash-reveal lg:col-span-8">
            {" "}
            <div className="relative rounded-3xl border border-white/90 bg-white/85 p-3 sm:p-5 shadow-2xl shadow-blue-900/10 backdrop-blur-xl">
              {" "}
              {/* Top App Bar */}{" "}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
                    {" "}
                    <Leaf size={14} />{" "}
                  </div>{" "}
                  <span className="font-serif text-sm font-semibold text-slate-900">
                    {" "}
                    HealthTrack{" "}
                  </span>{" "}
                </div>{" "}
                <div className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 px-3.5 py-1.5 text-xs text-slate-400 w-64">
                  {" "}
                  <Search size={13} />{" "}
                  <span>Search foods, nutrients, or insights...</span>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <div className="h-7 w-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[11px] font-bold">
                    {" "}
                    HT{" "}
                  </div>{" "}
                  <span className="text-xs font-medium text-slate-700">
                    {" "}
                    Member{" "}
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              {/* Dashboard Body */}{" "}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                {" "}
                {/* Mini Sidebar */}{" "}
                <aside className="hidden md:flex md:col-span-3 flex-col gap-1 rounded-2xl bg-slate-50/70 p-2.5 text-xs">
                  {" "}
                  {[
                    { label: "Dashboard", icon: LayoutDashboard, active: true },
                    { label: "Nutrition", icon: Utensils, active: false },
                    { label: "Analytics", icon: BarChart3, active: false },
                    { label: "Activity", icon: Activity, active: false },
                    { label: "Weight", icon: Scale, active: false },
                    { label: "Water", icon: Droplets, active: false },
                    { label: "Goals", icon: Target, active: false },
                  ].map((nav) => {
                    const Icon = nav.icon;
                    return (
                      <div
                        key={nav.label}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition-colors ${nav.active ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:bg-white"}`}
                      >
                        {" "}
                        <Icon size={14} /> <span>{nav.label}</span>{" "}
                      </div>
                    );
                  })}{" "}
                </aside>{" "}
                {/* Main Content */}{" "}
                <div className="md:col-span-9 space-y-4">
                  {" "}
                  {/* Motivation Banner */}{" "}
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 p-4 text-white shadow-md">
                    {" "}
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                      {" "}
                      <div>
                        {" "}
                        <p className="text-sm font-semibold sm:text-base">
                          {" "}
                          Keep going!{" "}
                        </p>{" "}
                        <p className="text-xs text-blue-100">
                          {" "}
                          You&apos;re on track with your weekly goals.{" "}
                        </p>{" "}
                      </div>{" "}
                      <Link
                        href="/login"
                        className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm hover:bg-blue-50 transition-colors"
                      >
                        {" "}
                        View Details <ArrowRight size={12} />{" "}
                      </Link>{" "}
                    </div>{" "}
                  </div>{" "}
                  {/* 4 Metric Cards */}{" "}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {" "}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      {" "}
                      <div className="flex items-center gap-1.5 text-rose-500 mb-1">
                        {" "}
                        <Flame size={14} />{" "}
                        <span className="text-[11px] font-medium text-slate-500">
                          {" "}
                          Calories{" "}
                        </span>{" "}
                      </div>{" "}
                      <p className="font-mono text-base font-bold text-slate-900">
                        {" "}
                        <span data-count="1680">1,680</span>{" "}
                      </p>{" "}
                    </div>{" "}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      {" "}
                      <div className="flex items-center gap-1.5 text-teal-600 mb-1">
                        {" "}
                        <Activity size={14} />{" "}
                        <span className="text-[11px] font-medium text-slate-500">
                          {" "}
                          Activity{" "}
                        </span>{" "}
                      </div>{" "}
                      <p className="font-mono text-base font-bold text-slate-900">
                        {" "}
                        <span data-count="45">45</span>{" "}
                        <span className="text-xs font-normal text-slate-500">
                          {" "}
                          min{" "}
                        </span>{" "}
                      </p>{" "}
                    </div>{" "}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      {" "}
                      <div className="flex items-center gap-1.5 text-sky-500 mb-1">
                        {" "}
                        <Droplets size={14} />{" "}
                        <span className="text-[11px] font-medium text-slate-500">
                          {" "}
                          Water{" "}
                        </span>{" "}
                      </div>{" "}
                      <p className="font-mono text-base font-bold text-slate-900">
                        {" "}
                        <span data-count="2.5" data-decimals="1">
                          {" "}
                          2.5{" "}
                        </span>{" "}
                        <span className="text-xs font-normal text-slate-500">
                          {" "}
                          L{" "}
                        </span>{" "}
                      </p>{" "}
                    </div>{" "}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      {" "}
                      <div className="flex items-center gap-1.5 text-amber-600 mb-1">
                        {" "}
                        <Scale size={14} />{" "}
                        <span className="text-[11px] font-medium text-slate-500">
                          {" "}
                          Weight{" "}
                        </span>{" "}
                      </div>{" "}
                      <p className="font-mono text-base font-bold text-slate-900">
                        {" "}
                        <span data-count="78">78</span>{" "}
                        <span className="text-xs font-normal text-slate-500">
                          {" "}
                          kg{" "}
                        </span>{" "}
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  {/* Charts Row */}{" "}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {" "}
                    {/* Nutrition Progress */}{" "}
                    <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm">
                      {" "}
                      <p className="text-xs font-semibold text-slate-800 mb-3">
                        {" "}
                        Nutrition Progress{" "}
                      </p>{" "}
                      <div className="flex items-center gap-4">
                        {" "}
                        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-[7px] border-teal-500/90 border-t-blue-600">
                          {" "}
                          <div className="text-center">
                            {" "}
                            <span className="block font-mono text-sm font-bold text-slate-900">
                              {" "}
                              <span data-count="76">76</span>%{" "}
                            </span>{" "}
                            <span className="block text-[9px] text-slate-500">
                              {" "}
                              On Track{" "}
                            </span>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="space-y-1.5 text-[11px] text-slate-600">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <span className="h-2 w-2 rounded-full bg-blue-600" />{" "}
                            <span>Protein · 112g</span>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <span className="h-2 w-2 rounded-full bg-amber-400" />{" "}
                            <span>Carbs · 185g</span>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <span className="h-2 w-2 rounded-full bg-teal-500" />{" "}
                            <span>Fats · 54g</span>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                    {/* Weekly Activity */}{" "}
                    <div className="rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm">
                      {" "}
                      <div className="flex items-center justify-between mb-3">
                        {" "}
                        <p className="text-xs font-semibold text-slate-800">
                          {" "}
                          Weekly Activity{" "}
                        </p>{" "}
                        <span className="text-[10px] font-medium text-blue-600">
                          {" "}
                          View All{" "}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex h-20 items-end justify-between gap-2 pt-2">
                        {" "}
                        {WEEKLY_BARS.map((bar) => (
                          <div
                            key={bar.day}
                            className="flex flex-1 flex-col items-center gap-1 h-full justify-end"
                          >
                            {" "}
                            <div
                              style={{ height: bar.height }}
                              className={`w-full max-w-[14px] rounded-t-md transition-all ${bar.active ? "bg-gradient-to-t from-blue-600 to-sky-400" : "bg-blue-100"}`}
                            />{" "}
                            <span className="text-[9px] text-slate-400">
                              {" "}
                              {bar.day}{" "}
                            </span>{" "}
                          </div>
                        ))}{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </section>
  );
}
