import type { CSSProperties } from "react";

/** Section title whose words stand up as it scrolls into view (see `.scroll-word`) */
export function ScrollTitle({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <h2 className={`font-display font-medium leading-[1.08] ${className}`}>
      {children.split(" ").map((word, i) => (
        <span key={i}>
          <span className="scroll-word" style={{ "--i": i } as CSSProperties}>
            {word}
          </span>{" "}
        </span>
      ))}
    </h2>
  );
}
