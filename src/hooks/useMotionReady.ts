import { useEffect, useRef, useState } from "react";

/** Subscribes to OS/browser reduced-motion preference safely across environments. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

/**
 * Returns "up" or "down" briefly whenever a live numeric quote changes after initial mount.
 * Returns null on first render to avoid misleading flashes during initial page load.
 */
export function usePriceFlash(value: number | null | undefined, holdMs = 750): "up" | "down" | null {
  const prevRef = useRef<number | null>(null);
  const [flash, setFlash] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    if (typeof value !== "number" || !Number.isFinite(value)) return;
    const prev = prevRef.current;
    prevRef.current = value;
    if (prev == null || Math.abs(value - prev) < 1e-6) return;
    setFlash(value > prev ? "up" : "down");
    const timer = window.setTimeout(() => setFlash(null), holdMs);
    return () => window.clearTimeout(timer);
  }, [value, holdMs]);

  return flash;
}

/**
 * Smoothly tweens between finite numeric updates after initial mount.
 * Initial render always displays the exact target synchronously for deterministic layout/tests.
 */
export function useAnimatedValue(
  target: number | null | undefined,
  durationMs = 340,
): number | null {
  const reduced = usePrefersReducedMotion();
  const valid = typeof target === "number" && Number.isFinite(target) ? target : null;
  const [display, setDisplay] = useState<number | null>(valid);
  const fromRef = useRef<number | null>(valid);

  useEffect(() => {
    if (valid == null) {
      fromRef.current = null;
      setDisplay(null);
      return;
    }
    const startVal = fromRef.current;
    fromRef.current = valid;
    if (startVal == null || reduced || Math.abs(valid - startVal) < 1e-6) {
      setDisplay(valid);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setDisplay(startVal + (valid - startVal) * eased);
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(valid);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [valid, durationMs, reduced]);

  return display;
}
