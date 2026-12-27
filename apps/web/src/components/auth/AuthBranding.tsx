"use client";

import { Leaf } from "lucide-react";

interface AuthBrandingProps {
  headline: string;
  description: string;
  benefits: string[];
}

export default function AuthBranding({
  headline,
  description,
  benefits,
}: AuthBrandingProps) {
  return (
    <div className="relative hidden min-h-screen w-[42%] flex-col overflow-hidden bg-gradient-to-br from-brand-blue-dark via-brand-blue to-chart-cyan p-10 text-white lg:flex xl:p-14">
      <BrandPattern />

      <div className="relative z-10 flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-brand-blue-dark">
          <Leaf size={17} strokeWidth={2.4} />
        </div>
        <span className="font-serif text-lg font-semibold tracking-tight">
          HealthTrack
        </span>
      </div>

      <div className="relative z-10 my-auto max-w-md">
        <h1 className="font-serif text-4xl font-semibold leading-[1.05] tracking-tight xl:text-[3.4rem]">
          {headline}
        </h1>
        <p className="mt-5 text-base leading-relaxed text-white/80">
          {description}
        </p>
      </div>

      <ul className="relative z-10 mb-2 space-y-3.5">
        {benefits.map((benefit) => (
          <li key={benefit} className="flex items-center gap-3 text-sm text-white/85">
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
    </div>
  );
}

function BrandPattern() {
  return (
    <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden="true">
      <svg
        className="absolute -left-24 -top-28 h-[36rem] w-[36rem]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="190" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="150" stroke="white" strokeOpacity="0.12" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="110" stroke="white" strokeOpacity="0.08" strokeWidth="1.5" />
      </svg>
      <svg
        className="absolute -right-20 -bottom-32 h-[30rem] w-[30rem]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="190" stroke="white" strokeOpacity="0.14" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="140" stroke="white" strokeOpacity="0.1" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="90" stroke="white" strokeOpacity="0.07" strokeWidth="1.5" />
      </svg>
      <div className="absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-3xl" />
    </div>
  );
}
