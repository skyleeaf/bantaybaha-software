import { useEffect, useRef, useState } from "react";

/**
 * Measure an element's rendered width so an SVG chart can draw at
 * 1 user unit = 1 CSS pixel instead of being scaled down from a fixed
 * 760-unit viewBox. Scaling is what makes 10px chart labels unreadable
 * on a phone.
 *
 * Falls back to `fallback` when layout measurement is unavailable, which
 * is the case in jsdom during tests.
 */
export function useElementWidth<T extends HTMLElement>(fallback = 760) {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const next = Math.round(element.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, width: Math.max(280, width) };
}
