"use client";

import { useEffect, useRef, useState } from "react";

interface RevealProps {
  children: React.ReactNode;
  delayMs?: number;
  threshold?: number;
  once?: boolean;
  className?: string;
}

/**
 * Single orchestrated reveal: fades content up as it enters the viewport.
 * Respects reduced-motion preferences.
 */
export function Reveal({
  children,
  delayMs = 0,
  threshold = 0.12,
  once = true,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (once && hasAnimated) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const el = ref.current!;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && (!once || !hasAnimated)) {
            setTimeout(() => {
              setVisible(true);
              setHasAnimated(true);
            }, delayMs);
            observer.disconnect();
          }
        });
      },
      { threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delayMs, threshold, once, hasAnimated]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(12px)",
        transition: visible
          ? `all 600ms cubic-bezier(0.2, 0, 0, 1) ${delayMs}ms`
          : `all 600ms cubic-bezier(0.2, 0, 0, 1) ${delayMs}ms`,
      }}
    >
      {children}
    </div>
  );
}
