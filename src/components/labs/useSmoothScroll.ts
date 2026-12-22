import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

/**
 * Gives the mouse wheel some inertia, which every scroll-driven animation inherits.
 * Touch keeps its native scroll, and reduced motion turns this off.
 */
export function useSmoothScroll() {
  const router = useRouter();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let cleanup = () => {};
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.09,
        allowNestedScroll: true,
        prevent: (node) => node.closest("[role=dialog]") !== null,
      });
      // The inertia of the old page must not carry over to the next one
      const leave = router.subscribe("onBeforeNavigate", () => lenis.stop());
      const arrive = router.subscribe("onRendered", () => lenis.start());
      cleanup = () => {
        leave();
        arrive();
        lenis.destroy();
      };
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, [router]);
}
