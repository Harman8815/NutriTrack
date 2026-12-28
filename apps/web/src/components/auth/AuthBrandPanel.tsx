"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { Leaf, Flame, Droplets, Target, Activity } from "lucide-react";
import ProgressRing from "./ProgressRing";
import AuthStatCard from "./AuthStatCard";

export type AuthVariant = "login" | "register";

interface AuthBrandPanelProps {
  headline: string;
  description: string;
  benefits: string[];
  variant?: AuthVariant;
}

export default function AuthBrandPanel({
  headline,
  description,
  benefits,
  variant = "login",
}: AuthBrandPanelProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".brand-logo", {
        opacity: 0,
        y: -12,
        duration: 0.7,
        ease: "power3.out",
      });
      gsap.from(".brand-headline", {
        opacity: 0,
        y: 24,
        duration: 0.9,
        delay: 0.15,
        ease: "power3.out",
      });
      gsap.from(".brand-desc", {
        opacity: 0,
        y: 16,
        duration: 0.7,
        delay: 0.3,
        ease: "power3.out",
      });
      gsap.from(".brand-benefit", {
        opacity: 0,
        x: -12,
        duration: 0.6,
        delay: 0.4,
        stagger: 0.08,
        ease: "power3.out",
      });
      gsap.from(".brand-stat", {
        opacity: 0,
        y: 16,
        duration: 0.7,
        delay: 0.5,
        stagger: 0.1,
        ease: "power3.out",
      });

      // Gentle floating motion for decorative orbs and stat cards
      gsap.to(".brand-orb", {
        y: -12,
        duration: 4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        stagger: { each: 0.6, from: "random" },
      });
      gsap.to(".brand-stat", {
        y: -4,
        duration: 3.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        stagger: { each: 0.4, from: "random" },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const isRegister = variant === "register";

  return (
    <div
      ref={rootRef}
      className="relative hidden min-h-screen flex-col overflow-hidden lg:flex "
      style={{
        background: isRegister
          ? "linear-gradient(135deg, #0f172a 0%, #1e293b 35%, #2563eb 100%)"
          : "linear-gradient(135deg, #1e293b 0%, #2563eb 50%, #06b6d4 100%)",
      }}
    >
      {/* Decorative orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-cyan-400/20 blur-3xl brand-orb"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 h-[24rem] w-[24rem] rounded-full bg-blue-300/15 blur-3xl brand-orb"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[20rem] w-[20rem] -translate-x-1/2 rounded-full bg-white/5 blur-3xl"
      />

      {/* Decorative rings */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 opacity-30"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="190" stroke="white" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="200" cy="200" r="150" stroke="white" strokeOpacity="0.12" strokeWidth="1" />
        <circle cx="200" cy="200" r="110" stroke="white" strokeOpacity="0.08" strokeWidth="1" />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-1/4 h-[26rem] w-[26rem] opacity-20"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="180" stroke="white" strokeOpacity="0.15" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="200" cy="200" r="130" stroke="white" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="4 6" />
      </svg>

      {/* Multi-layer fade-out boundary into the form panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-full"
        style={{ width: "14rem" }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(6,182,212,0) 0%, rgba(6,182,212,0.25) 15%, rgba(59,130,246,0.35) 40%, rgba(250,251,253,0.6) 70%, #fafbfd 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 120% at 20% 50%, rgba(6,182,212,0.2) 0%, transparent 60%)",
          }}
        />
      </div>
      {/* Ambient orb bleeding across boundary */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-cyan-400/20 blur-3xl"
      />
        <div className="brand-logo relative z-10 flex items-center gap-2.5 p-10 xl:p-14">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-brand-blue-dark shadow-lg shadow-blue-900/20">
          <Leaf size={17} strokeWidth={2.4} />
        </div>
        <span className="font-serif text-lg font-semibold tracking-tight text-white">
          HealthTrack
        </span>
      </div>

      {/* Headline + description */}
      <div className="relative z-10 my-auto max-w-xl ml-18 xl:ml-32">
        <h1 className="brand-headline font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-white xl:text-[3.4rem]">
          {headline}
        </h1>
        <p className="brand-desc mt-5 text-base leading-relaxed text-white/80">
          {description}
        </p>

        {/* Stat cards row */}
        <div className="brand-stat mt-8 grid grid-cols-2 gap-3">
          {isRegister ? (
            <>
              <AuthStatCard
                icon={<Target size={14} />}
                label="Protein"
                value="34"
                unit="g"
                tone="blue"
              />
              <AuthStatCard
                icon={<Flame size={14} />}
                label="Calories"
                value="540"
                unit="kcal"
                tone="amber"
              />
              <AuthStatCard
                icon={<Leaf size={14} />}
                label="Carbs"
                value="48"
                unit="g"
                tone="cyan"
              />
              <AuthStatCard
                icon={<Activity size={14} />}
                label="Hydration"
                value="2.1"
                unit="L"
                tone="emerald"
              />
            </>
          ) : (
            <>
              <div className="col-span-2 flex items-center justify-center rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                <ProgressRing value={72} label="72%" sublabel="Daily goal" color="#ffffff" />
                <div className="ml-5 space-y-1 text-white/85">
                  <p className="text-xs font-medium uppercase tracking-wider opacity-75">
                    Today&apos;s progress
                  </p>
                  <p className="text-sm leading-relaxed">
                    1,680 of 2,200 kcal logged across 3 meals.
                  </p>
                </div>
              </div>
              <AuthStatCard
                icon={<Flame size={14} />}
                label="Calories"
                value="1,680"
                unit="kcal"
                tone="amber"
              />
              <AuthStatCard
                icon={<Droplets size={14} />}
                label="Water"
                value="2.1"
                unit="L"
                tone="cyan"
              />
            </>
          )}
        </div>
      </div>

      {/* Benefits + trust */}
      <div className="relative z-10 mt-auto space-y-6 px-10 pb-10 xl:px-14 xl:pb-14">
        <ul className="space-y-3">
          {benefits.map((benefit) => (
            <li
              key={benefit}
              className="brand-benefit flex items-center gap-3 text-sm text-white/85"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </span>
              {benefit}
            </li>
          ))}
        </ul>
        <div className="brand-stat flex items-center gap-2 text-xs text-white/60">
          <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Trusted by 10,000+ members building healthier routines
        </div>
      </div>
    </div>
  );
}