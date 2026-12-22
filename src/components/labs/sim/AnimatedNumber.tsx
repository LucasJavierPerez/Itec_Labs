import { useTween } from "./motion";

export function AnimatedNumber({
  value,
  from,
  format = (n) => Math.round(n).toLocaleString("es-AR"),
}: {
  value: number;
  /** Starting figure on mount, for results that improve on a previous one */
  from?: number;
  format?: (n: number) => string;
}) {
  const [current] = useTween([value], from === undefined ? undefined : [from]);
  return <span className="tabular-nums">{format(current)}</span>;
}
