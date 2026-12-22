import { useEffect, useRef, useState } from "react";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Eases a list of numbers toward `target`, so figures and chart lines travel to their new
 * value instead of jumping. Renders the final values on the server.
 */
export function useTween(target: number[], initial: number[] = target): number[] {
  const [current, setCurrent] = useState(initial);
  const values = useRef(initial);
  const key = target.join(",");

  useEffect(() => {
    const goal = key.split(",").map(Number);
    if (values.current.length !== goal.length || prefersReducedMotion()) {
      values.current = goal;
      setCurrent(goal);
      return;
    }
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const ease = 1 - Math.exp(-(now - last) / 110);
      last = now;
      let moving = false;
      values.current = values.current.map((v, i) => {
        const gap = goal[i] - v;
        if (Math.abs(gap) <= Math.abs(goal[i]) * 0.0004 + 1e-6) return goal[i];
        moving = true;
        return v + gap * ease;
      });
      setCurrent(values.current);
      if (moving) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return current;
}

/**
 * Entrance state for content below the fold. It only hides things that are off screen
 * once the page is interactive, so nothing flashes and nothing depends on JavaScript.
 * Use it as `<div ref={ref} data-view={view}>` with the matching rules in styles.css.
 */
export function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [view, setView] = useState<"static" | "waiting" | "shown">("static");

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;
    if (element.getBoundingClientRect().top < window.innerHeight * 0.8) return;
    setView("waiting");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setView("shown");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, view };
}
