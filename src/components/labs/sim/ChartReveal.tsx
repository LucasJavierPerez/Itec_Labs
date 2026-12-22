import type { ReactNode } from "react";
import { useInView } from "./motion";

/** Draws its chart from left to right the first time it scrolls into view. */
export function ChartReveal({ children }: { children: ReactNode }) {
  const { ref, view } = useInView<HTMLDivElement>();
  return (
    // The clip goes on an inner element: a clipped target never counts as visible
    <div ref={ref} data-view={view}>
      <div className="chart-reveal">{children}</div>
    </div>
  );
}
