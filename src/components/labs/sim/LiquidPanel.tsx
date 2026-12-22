import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { createLiquidCanvas } from "./liquid-canvas";

/**
 * The main result of a simulator. The liquid level is data, not decoration: pass the
 * share it stands for (0 to 1) and say what it means in `caption`.
 */
export function LiquidPanel({
  band,
  level,
  from = 0,
  caption,
  full = false,
  className = "",
  children,
}: {
  band: "band-red" | "band-green" | "band-yellow" | "band-blue";
  level: number;
  from?: number;
  caption: ReactNode;
  /** Leaves headroom so a nearly full tank keeps its balls above the title */
  full?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liquid = useRef<ReturnType<typeof createLiquidCanvas>>(null);
  const start = useRef(from);

  useEffect(() => {
    if (!canvasRef.current) return;
    liquid.current = createLiquidCanvas(canvasRef.current, start.current);
    return () => liquid.current?.dispose();
  }, []);
  useEffect(() => liquid.current?.setLevel(level), [level]);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    liquid.current?.poke((event.clientX - box.left) / box.width, event.movementY * 1.6);
  };

  return (
    <div
      onPointerMove={onPointerMove}
      className={`${band} relative isolate flex flex-col overflow-hidden rounded-2xl bg-background text-foreground ${className}`}
    >
      {/* The caption stays out of the tank, so a low level never runs over it */}
      <div
        className={`relative isolate flex-1 px-6 pb-10 md:px-8 ${full ? "pt-16" : "pt-6 md:pt-8"}`}
      >
        <canvas ref={canvasRef} aria-hidden className="absolute inset-0 -z-10 h-full w-full" />
        {children}
      </div>
      <p className="border-t border-foreground/15 px-6 py-4 text-sm md:px-8">{caption}</p>
    </div>
  );
}
