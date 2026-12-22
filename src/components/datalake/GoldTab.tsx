import { useState } from "react";
import { ChevronDown, ShieldAlert } from "lucide-react";
import type { GoldAnomaly, RunAnalysisResponse } from "@/lib/datalake/types";
import { StatRow } from "@/components/labs/sim/StatRow";
import { SvgChart } from "./SvgChart";
import { formatCell, formatNumber } from "@/lib/datalake/format";
import { SeverityBadge } from "./shared";

function AnomalyRow({ a }: { a: GoldAnomaly }) {
  const [open, setOpen] = useState(false);
  const pct = Math.round(Math.min(1, Math.max(0, a.score)) * 100);
  return (
    <li className="rounded-xl border border-border/70 bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full text-left p-4 flex flex-col gap-2.5 hover:bg-accent/30 transition"
      >
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={a.severity} />
          <span className="font-mono-data text-xs text-muted-foreground">
            Fila {a.row_index + 1}, columna {a.metric_column}
          </span>
          <ChevronDown
            className={`ml-auto h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          />
        </div>
        <p className="text-sm text-foreground leading-snug">{a.reason}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-mono-data">
          <span>
            <span className="text-muted-foreground">Real: </span>
            <span className="font-semibold text-foreground">{formatNumber(a.metric_value)}</span>
          </span>
          <span>
            <span className="text-muted-foreground">Esperado: </span>
            <span className="text-foreground">{a.expected_range}</span>
          </span>
          <span className="inline-flex items-center gap-2 min-w-[140px]">
            <span className="text-muted-foreground">Score</span>
            <span className="h-1.5 flex-1 rounded-full bg-border/70 overflow-hidden">
              <span
                className={`block h-full rounded-full ${a.severity === "high" ? "bg-destructive" : "bg-warning"}`}
                style={{ width: `${pct}%` }}
              />
            </span>
            <span className="text-foreground">{pct}</span>
          </span>
        </div>
      </button>
      {open && (
        <div className="border-t border-border/70 bg-muted/40 px-4 py-3">
          <div className="label-tag mb-2">Registro completo</div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-[12px] font-mono-data">
            {Object.entries(a.record).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-border/40 py-1">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-foreground text-right break-all">{formatCell(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </li>
  );
}

export function GoldTab({ run }: { run: RunAnalysisResponse }) {
  const { kpis, charts, anomalies } = run.gold;
  return (
    <div className="space-y-8">
      {kpis.length > 0 && (
        <StatRow
          className="lg:grid-cols-4"
          items={kpis.map((k) => ({ label: k.label, value: k.value, note: k.subtitle }))}
        />
      )}

      {charts.length > 0 && (
        <div className="grid grid-cols-1 gap-x-8 gap-y-10 xl:grid-cols-2">
          {charts.map((c, i) => (
            <figure key={c.id} className={i === 0 ? "xl:col-span-2" : ""}>
              <figcaption className="mb-2">
                <div className="flex items-center justify-between gap-3">
                  <span className={`font-display font-medium ${i === 0 ? "text-2xl" : "text-lg"}`}>
                    {c.title}
                  </span>
                </div>
                <span className="block text-[12px] text-muted-foreground">{c.subtitle}</span>
              </figcaption>
              <SvgChart chart={c} wide={i === 0} />
            </figure>
          ))}
        </div>
      )}

      <div>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <ShieldAlert className="h-4 w-4 text-data" />
          <h3 className="font-display text-lg font-semibold">Anomalías detectadas por ML</h3>
          <span className="text-xs font-mono-data text-muted-foreground">
            Isolation Forest, {anomalies.length} registro{anomalies.length === 1 ? "" : "s"}
          </span>
        </div>
        {anomalies.length === 0 ? (
          <div className="rounded-xl border border-border/70 bg-muted/40 px-4 py-6 text-sm text-muted-foreground text-center">
            No encontramos registros atípicos en este archivo. Buena señal.
          </div>
        ) : (
          <ul className="space-y-2.5">
            {anomalies.map((a) => (
              <AnomalyRow key={`${a.row_index}-${a.metric_column}`} a={a} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
