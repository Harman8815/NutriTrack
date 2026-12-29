import type { RefObject } from "react";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type GSAPContext = ReturnType<typeof gsap.context>;

gsap.registerPlugin(ScrollTrigger);

/**
 * Runs a GSAP animation inside a context that is automatically reverted on
 * unmount. Use this for any non-trivial orchestration to prevent leaks.
 */
export function useGsap(fn: (ctx: GSAPContext) => void, deps: unknown[] = []) {
  useEffect(() => {
    const ctx = gsap.context(() => {
      fn(ctx);
    });
    return () => ctx.revert();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Orchestrated page-load reveal: staggers a list of elements up and fades them
 * in. Respects prefers-reduced-motion.
 */
export function useReveal(
  refs: RefObject<HTMLElement>[],
  { delay = 0, stagger = 0.08, duration = 0.6 }: { delay?: number; stagger?: number; duration?: number } = {}
) {
  useGsap(
    (ctx) => {
      const prefersReduced = typeof window !== "undefined"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        refs.forEach((ref) => {
          if (ref.current) {
            gsap.set(ref.current, { clearProps: "all" });
          }
        });
        return;
      }
      const elements = refs
        .map((ref) => ref.current)
        .filter(Boolean) as HTMLElement[];
      gsap.fromTo(
        elements,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration,
          stagger,
          delay,
          ease: "power2.out",
          clearProps: "all",
        },
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [delay, stagger, duration],
  );
}

/**
 * Animates a number counting up from 0 to target.
 */
export function useCounter(
  node: RefObject<HTMLElement | null>,
  target: number,
  { duration = 0.8, delay = 0 }: { duration?: number; delay?: number } = {}
) {
  useGsap(
    (ctx) => {
      const el = node.current;
      if (!el) return;
      const prefersReduced = typeof window !== "undefined"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        // eslint-disable-next-line react-hooks/immutability
        el.textContent = String(Math.round(target));
        return;
      }
      const obj = { value: 0 };
      gsap.to(obj, {
        value: target,
        duration,
        delay,
        ease: "power2.out",
        snap: { value: 1 },
        onUpdate: () => {
          // eslint-disable-next-line react-hooks/immutability
          el.textContent = String(Math.round(obj.value));
        },
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [target, duration, delay],
  );
}

/**
 * Scroll-triggered reveal for a single element (fades up on enter).
 */
export function useScrollReveal(
  ref: RefObject<HTMLElement>,
  { once = true, threshold = 0.12 }: { once?: boolean; threshold?: number } = {}
) {
  useGsap(
    (ctx) => {
      if (!ref.current) return;
      const prefersReduced = typeof window !== "undefined"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        gsap.set(ref.current, { clearProps: "all" });
        return;
      }
      gsap.fromTo(
        ref.current,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 85%",
            toggleActions: once ? "play none none none" : "play none reverse none",
            once,
          },
          clearProps: "all",
        },
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [once, threshold],
  );
}
