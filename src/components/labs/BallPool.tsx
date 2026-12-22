import { useScene } from "./useScene";

/** Loose logo balls for the right side of a color band. Decorative; desktop only. */
export function BallPool({ colors }: { colors: string[] }) {
  const { canvasRef, scene } = useScene(async (canvas) => {
    const { createPoolScene } = await import("./three/pool-scene");
    return createPoolScene(canvas, colors);
  }, "(min-width: 1024px)");

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[34%] transition-opacity duration-700 lg:block ${scene ? "" : "opacity-0"}`}
    />
  );
}
