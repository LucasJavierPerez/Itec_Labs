import type { CSSProperties } from "react";

/**
 * Text whose letters roll one after another when the enclosing `.roll-host` is hovered or
 * focused. Screen readers get the plain word.
 */
export function RollText({ children }: { children: string }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden className="roll-text">
        {[...children].map((letter, i) => (
          <span key={i} data-letter={letter} style={{ "--i": i } as CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
    </>
  );
}
