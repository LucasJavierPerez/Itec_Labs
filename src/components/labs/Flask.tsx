import { useRef, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ballTransition } from "./ball-transition";
import { useScene } from "./useScene";

const BUBBLES = [
  {
    to: "/demo-agro",
    label: "Agro",
    text: "text-white",
    className: "left-[13%] top-[15%] bg-labs-green",
    rise: "150%",
    delay: "0.15s",
  },
  {
    to: "/demo-tambo",
    label: "Tambo",
    text: "text-ink",
    className: "left-[56%] top-[9%] bg-labs-yellow",
    rise: "175%",
    delay: "0.4s",
  },
  {
    to: "/datalake",
    label: "Data Lake",
    text: "text-white",
    className: "left-[38%] top-[31.5%] bg-labs-blue",
    rise: "85%",
    delay: "0.65s",
  },
] as const;

const BUBBLE =
  "absolute grid place-items-center rounded-full text-center font-display text-base font-medium leading-tight sm:text-xl";

/**
 * The iTec Labs logo read as an interface: the three bubbles and the liquid are the
 * entry points to the four live demos. The links are plain HTML; when WebGL is
 * available the drawn flask is replaced by a 3D one and the links ride on its balls.
 */
export function Flask() {
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const { canvasRef, scene } = useScene(async (canvas) => {
    const { createFlaskScene } = await import("./three/flask-scene");
    return createFlaskScene(canvas, (i, x, y, radius, emerged) => {
      const link = links.current[i];
      if (!link) return;
      link.style.width = link.style.height = `${radius * 2}px`;
      link.style.opacity = String(emerged);
      link.style.transform = `translate(${x - radius}px, ${y - radius}px)`;
    });
  });
  const live = scene !== null;
  const hold = {
    onPointerEnter: () => scene?.setHeld(true),
    onPointerLeave: () => scene?.setHeld(false),
    onFocus: () => scene?.setHeld(true),
    onBlur: () => scene?.setHeld(false),
  };

  return (
    <nav aria-label="Demos interactivas" className="relative aspect-square w-full">
      <div
        aria-hidden
        className="absolute inset-x-[18%] -bottom-[5%] h-[9%] rounded-[50%] bg-labs-blue/25 blur-xl"
      />
      {!live && <div className="absolute inset-0 rounded-full bg-white" />}
      {/* Matches CANVAS_BLEED in flask-scene.ts */}
      <canvas
        ref={canvasRef}
        aria-hidden
        onClick={() => scene?.shake()}
        className={`absolute -inset-[6%] h-[112%] w-[112%] ${live ? "" : "invisible"}`}
      />
      <div
        className={
          live
            ? "pointer-events-none absolute -inset-[6%]"
            : "absolute inset-[5%] overflow-hidden rounded-full"
        }
      >
        {BUBBLES.map((b, i) => (
          <Link
            // Remount on the switch so no inline position leaks between the two versions
            key={`${b.to}-${live}`}
            ref={(el) => {
              links.current[i] = el;
            }}
            to={b.to}
            {...ballTransition}
            {...hold}
            style={
              live ? undefined : ({ "--rise": b.rise, animationDelay: b.delay } as CSSProperties)
            }
            className={`${BUBBLE} ${b.text} ${
              live
                ? "pointer-events-auto left-0 top-0 transition-shadow hover:shadow-[0_0_0_5px_#fff]"
                : `flask-bubble h-[26%] w-[26%] ${b.className}`
            }`}
          >
            {b.label}
          </Link>
        ))}
        <Link
          to="/analista-nocturno"
          {...ballTransition}
          {...hold}
          className={`group absolute flex flex-col items-center justify-center text-center text-white focus-visible:-outline-offset-8 focus-visible:outline-white ${
            live
              ? "pointer-events-auto inset-x-[20%] bottom-[13%] h-[25%]"
              : "inset-x-0 bottom-0 h-[40%] bg-labs-red pb-[7%]"
          }`}
        >
          <span className="font-display text-2xl font-semibold leading-tight decoration-2 underline-offset-4 group-hover:underline sm:text-4xl">
            Analista Nocturno
          </span>
          <span className="mt-1 text-sm sm:text-base">IA privada sobre tu base</span>
        </Link>
      </div>
    </nav>
  );
}
