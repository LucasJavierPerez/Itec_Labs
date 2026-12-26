import { useId } from "react";

/** Sheet with slightly swollen edges, in a 520 x 325 box */
const SHEET =
  "M46 15 Q260 3 474 15 Q506 17 508 48 Q516 162 508 277 Q506 308 474 310 Q260 322 46 310 Q14 308 12 277 Q4 162 12 48 Q14 17 46 15Z";

/**
 * A picture behind curved glass with a thick lit rim, like the cards of the landing's drum.
 * The rim takes its tint from `--glow`.
 */
export function GlassFrame({ src, className = "" }: { src: string; className?: string }) {
  const id = useId();
  return (
    <div aria-hidden className={`glass-frame ${className}`}>
      <img
        src={src}
        alt=""
        width={1040}
        height={650}
        loading="lazy"
        style={{ clipPath: `url("#${id}-sheet")` }}
      />
      <svg viewBox="0 0 520 325">
        <defs>
          <clipPath id={`${id}-sheet`} clipPathUnits="objectBoundingBox">
            <path d={SHEET} transform={`scale(${1 / 520} ${1 / 325})`} />
          </clipPath>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0.25" y2="1">
            <stop offset="0" className="glass-rim-top" />
            <stop offset="1" className="glass-rim-bottom" />
          </linearGradient>
          <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <g fill="none" stroke={`url(#${id}-rim)`}>
          <path d={SHEET} strokeWidth="13" opacity="0.6" filter={`url(#${id}-soft)`} />
          <path d={SHEET} strokeWidth="8" />
        </g>
      </svg>
    </div>
  );
}
