"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { Leaf } from "lucide-react";

interface AuthFormPanelProps {
  badge?: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  privacyNote?: string;
  mobileBrand?: React.ReactNode;
}

export default function AuthFormPanel({
  badge,
  title,
  subtitle,
  children,
  footer,
  privacyNote = "Your data is encrypted and never shared.",
  mobileBrand,
}: AuthFormPanelProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;
    const ctx = gsap.context(() => {
      gsap.from(".auth-form-block", {
        opacity: 0,
        y: 18,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        delay: 0.1,
      });
    }, cardRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#fafbfd]">
      {/* Ambient blue lighting bleeding in from the brand panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-full w-48"
        style={{
          background:
            "linear-gradient(to right, rgba(6,182,212,0.12) 0%, rgba(59,130,246,0.08) 40%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-12 top-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 bottom-1/4 h-56 w-56 rounded-full bg-blue-400/8 blur-3xl"
      />
      <div className="flex items-center justify-center px-5 pt-7 pb-1 lg:hidden">
        {mobileBrand ?? (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-blue text-white shadow-sm">
              <Leaf size={15} strokeWidth={2.4} />
            </div>
            <span className="font-serif text-lg font-semibold tracking-tight text-text-deep">
              HealthTrack
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8 lg:px-12 xl:px-16">
        <div ref={cardRef} className="w-full max-w-[420px]">
          {badge && (
            <div className="auth-form-block mb-5 inline-flex items-center gap-2 rounded-full border border-brand-blue/15 bg-brand-blue-soft/60 px-3 py-1.5 text-xs font-medium text-brand-blue-dark">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-blue" />
              {badge}
            </div>
          )}

          <h1 className="auth-form-block font-serif text-3xl font-semibold tracking-tight text-text-deep sm:text-[2.25rem]">
            {title}
          </h1>
          <p className="auth-form-block mt-2 text-sm leading-relaxed text-text-muted">
            {subtitle}
          </p>

          <div className="auth-form-block my-6 h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />

          <div className="auth-form-block">{children}</div>

          {footer && (
            <div className="auth-form-block mt-6 text-center text-sm text-text-muted">
              {footer}
            </div>
          )}

          <p className="auth-form-block mt-8 text-center text-xs text-text-light">
            {privacyNote}
          </p>
        </div>
      </div>
    </div>
  );
}