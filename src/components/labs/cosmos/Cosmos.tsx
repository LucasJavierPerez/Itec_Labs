import { useRef, type RefObject } from "react";
import { Link } from "@tanstack/react-router";
import { ballTransition } from "../ball-transition";
import { useScene } from "../useScene";

/** Order matches the placements sent by cosmos-scene.ts */
const LABELS = [
  {
    to: "/analista-nocturno",
    name: "Analista Nocturno",
    detail: "Revisa todo cada noche y a las 7 deja el informe",
    dot: "bg-[#d4f0ff]",
    main: true,
  },
  { to: "/demo-agro", name: "Agro", detail: "Lotes, dosis y NDVI", dot: "bg-[#74d68b]" },
  { to: "/demo-tambo", name: "Tambo", detail: "Margen y alertas por vaca", dot: "bg-[#f8df4c]" },
  { to: "/datalake", name: "Data Lake", detail: "Todos tus datos, limpios", dot: "bg-[#7cc0ff]" },
] as const;

/**
 * The landing's world: one WebGL canvas fixed behind the page. Sections of `root` marked
 * with `data-station` steer the camera, and the labels are plain links that ride on it.
 */
export function Cosmos({
  root,
  onDemo,
}: {
  root: RefObject<HTMLDivElement | null>;
  onDemo: (index: number) => void;
}) {
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const { canvasRef, scene } = useScene(async (canvas) => {
    const { createCosmosScene } = await import("./cosmos-scene");
    const page = root.current;
    if (!page) throw new Error("The landing is not mounted");
    try {
      return await createCosmosScene(canvas, {
        root: page,
        onDemo,
        onPhase: (phase) => {
          page.dataset.phase = phase;
        },
        onLabels: (labels) =>
          labels.forEach(({ x, y, visible }, i) => {
            const link = links.current[i];
            if (!link) return;
            const half = link.offsetWidth / 2 + 8;
            const inside = Math.min(window.innerWidth - half, Math.max(half, x));
            link.style.transform = `translate(${inside}px, ${Math.max(136, y)}px) translate(-50%, -100%)`;
            link.dataset.visible = String(visible);
          }),
      });
    } catch (error) {
      // No WebGL: the page switches to its `still:` layout
      page.classList.add("no-scene");
      throw error;
    }
  });
  const live = scene !== null;

  return (
    <>
      <div aria-hidden className="cosmos-still fixed inset-0" />
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`fixed inset-0 h-full w-full transition-opacity duration-1000 ${live ? "" : "opacity-0"}`}
      />
      {live && (
        <nav
          aria-label="Demos interactivas"
          className="pointer-events-none fixed inset-0 z-20 overflow-hidden transition-opacity duration-500 group-data-[phase=away]/landing:invisible group-data-[phase=away]/landing:opacity-0"
        >
          {LABELS.map((label, i) => (
            <Link
              key={label.to}
              ref={(el) => {
                links.current[i] = el;
              }}
              to={label.to}
              {...ballTransition}
              data-visible="false"
              className="cosmos-label group/label pointer-events-auto absolute left-0 top-0 flex flex-col items-center whitespace-nowrap px-3 pb-2 text-center text-white"
            >
              <span
                className={`flex items-center gap-2 font-display font-medium leading-tight decoration-2 underline-offset-4 group-hover/label:underline ${
                  "main" in label ? "text-xl md:text-3xl" : "text-base md:text-xl"
                }`}
              >
                <span aria-hidden className={`h-2 w-2 rounded-full ${label.dot}`} />
                {label.name}
              </span>
              <span className="hidden text-sm opacity-0 transition-opacity duration-500 group-data-[phase=inside]/landing:opacity-100 md:block">
                {label.detail}
              </span>
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
