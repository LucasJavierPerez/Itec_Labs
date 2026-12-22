import { useEffect, useRef, useState, type RefObject } from "react";

type Disposable = { dispose: () => void };

/**
 * Mounts a WebGL scene on a canvas once the page is interactive. three.js is only
 * downloaded when `load` runs, so it never blocks the first paint. Returns whether
 * the scene is live; until then (or with reduced motion, or without WebGL) the
 * caller keeps showing its static version.
 */
export function useScene<T extends Disposable>(
  load: (canvas: HTMLCanvasElement) => Promise<T>,
  query?: string,
): { canvasRef: RefObject<HTMLCanvasElement | null>; scene: T | null } {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadRef = useRef(load);
  const [scene, setScene] = useState<T | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (query && !window.matchMedia(query).matches) return;

    let cancelled = false;
    let mounted: T | null = null;
    loadRef
      .current(canvas)
      .then((created) => {
        if (cancelled) return created.dispose();
        mounted = created;
        setScene(created);
      })
      .catch((error: unknown) => {
        console.warn("3D scene unavailable, using the static version", error);
      });
    return () => {
      cancelled = true;
      mounted?.dispose();
      setScene(null);
    };
  }, [query]);

  return { canvasRef, scene };
}
