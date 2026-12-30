"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, Compass, Flame, Heart, TrendingUp } from "lucide-react";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".hero-visual", {
        scale: 0.94,
        opacity: 0,
        duration: 0.9,
        delay: 0.15,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.to(".hero-float", {
        y: -10,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-44 lg:pb-24"
    >
      {/* Ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[460px] w-[460px] rounded-full bg-blue-200/40 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-0 h-[520px] w-[520px] rounded-full bg-sky-200/45 blur-[120px]"
      />

      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm backdrop-blur-sm">
              <Heart size={13} className="fill-rose-500 text-rose-500" />
              <span>Your Health Companion</span>
            </div>

            <h1 className="hero-stagger font-serif text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.75rem] lg:leading-[1.08]">
              Eat well, <span className="text-blue-600">Live better.</span>
            </h1>

            <p className="hero-stagger max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
              Track your meals, monitor nutrition, and build healthier habits —
              all in one calm, intuitive place designed around your daily
              rhythm.
            </p>

            {/* CTAs */}
            <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5 transition-all"
              >
                Get Started Free
                <ArrowRight size={16} />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/85 px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-sm hover:border-blue-200 hover:bg-blue-50/50 hover:text-blue-700 transition-all"
              >
                <Compass size={16} className="text-blue-600" />
                Explore Features
              </a>
            </div>

            {/* Social Proof */}
            <div className="hero-stagger flex items-center gap-3 pt-2">
              <div className="flex -space-x-2.5">
                {[
                  "bg-blue-100 text-blue-700",
                  "bg-teal-100 text-teal-700",
                  "bg-purple-100 text-purple-700",
                  "bg-amber-100 text-amber-700",
                ].map((tone, idx) => (
                  <div
                    key={idx}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-bold shadow-sm ${tone}`}
                  >
                    {["PS", "AV", "SK", "MR"][idx]}
                  </div>
                ))}
              </div>
              <p className="text-xs font-medium text-slate-600 sm:text-sm">
                <span className="font-semibold text-slate-900">10K+</span>
                members building healthier routines
              </p>
            </div>
          </div>

          {/* Right Column: Food Photography + Floating Stat Card */}
          <div className="hero-visual relative lg:col-span-6">
            {/* Decorative ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-full border border-blue-200/60"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 rounded-full border border-dashed border-blue-200/40"
            />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/60 p-2.5 shadow-2xl shadow-blue-900/10 backdrop-blur-md">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.5rem]">
                <Image
                  src="/images/hero-bowl.jpg"
                  alt="Fresh balanced grain bowl with grilled chicken, avocado, cherry tomatoes, and greens"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent" />
              </div>
            </div>

            {/* Floating Calorie Card */}
            <div className="hero-float absolute -top-4 right-2 sm:right-6 rounded-2xl border border-white/90 bg-white/90 p-3.5 shadow-xl shadow-slate-900/10 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                  <Flame size={20} className="fill-rose-500/20" />
                </div>
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-lg font-bold text-slate-900">
                      1,680
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      kcal
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <span>Today</span>
                    <TrendingUp size={12} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
