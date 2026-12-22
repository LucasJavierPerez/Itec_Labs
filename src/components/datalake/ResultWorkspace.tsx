import { useState } from "react";
import { ArrowRight, Download, FileDown, RotateCcw } from "lucide-react";
import { AnimatedNumber } from "@/components/labs/sim/AnimatedNumber";
import { LiquidPanel } from "@/components/labs/sim/LiquidPanel";
import { StatRow } from "@/components/labs/sim/StatRow";
import { exportUrl } from "@/lib/datalake/client";
import type { RunAnalysisResponse } from "@/lib/datalake/types";
import { BronzeTab } from "./BronzeTab";
import { CopilotTab } from "./CopilotTab";
import { GoldTab } from "./GoldTab";
import { SilverTab } from "./SilverTab";

type TabKey = "gold" | "bronze" | "silver" | "copilot";

const TABS: { key: TabKey; n: string; label: string }[] = [
  { key: "gold", n: "01", label: "Gold: gráficos y ML" },
  { key: "bronze", n: "02", label: "Bronze: auditoría" },
  { key: "silver", n: "03", label: "Silver: limpieza y esquema" },
  { key: "copilot", n: "04", label: "Consultas sobre tus datos" },
];

export function ResultWorkspace({
  run,
  onReset,
}: {
  run: RunAnalysisResponse;
  onReset: () => void;
}) {
  const [tab, setTab] = useState<TabKey>("gold");
  const { silver, storage } = run;

  return (
    <div className="space-y-4">
      {/* Executive top bar */}
      <LiquidPanel
        band="band-blue"
        from={silver.health_score_before / 100}
        level={silver.health_score_after / 100}
        full
        className="min-h-[340px]"
        caption={
          <>
            Nivel del líquido: calidad de los datos. Tu planilla entró con{" "}
            <strong>{Math.round(silver.health_score_before)}</strong> y salió con{" "}
            <strong>{Math.round(silver.health_score_after)}</strong> sobre 100.
          </>
        }
      >
        <div className="space-y-7">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold">Calidad de {run.filename}</h3>
            <p className="mt-1 font-display text-7xl font-medium leading-none sm:text-8xl">
              <AnimatedNumber value={silver.health_score_after} from={silver.health_score_before} />
              <span className="text-3xl"> / 100</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={exportUrl(run.run_id, "csv")}
              download
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-data text-background text-sm font-medium hover:bg-data/90 transition"
            >
              <Download className="h-4 w-4" />
              Descargar limpio (.CSV)
            </a>
            <a
              href={exportUrl(run.run_id, "parquet")}
              download
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md border border-border glass text-sm font-medium hover:bg-accent/40 transition"
            >
              <FileDown className="h-4 w-4 text-data" />
              Descargar Parquet
            </a>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md border border-data/40 glass text-sm font-medium text-data hover:bg-accent/50 transition"
            >
              <RotateCcw className="h-4 w-4" />
              Probar otro archivo
            </button>
          </div>
        </div>
      </LiquidPanel>

      <StatRow
        className="py-4 md:grid-cols-4"
        items={[
          {
            label: "Filas procesadas",
            value: <AnimatedNumber value={silver.row_count} from={0} />,
          },
          {
            label: "Duplicados eliminados",
            value: <AnimatedNumber value={silver.duplicates_removed} from={0} />,
          },
          {
            label: "Celdas corregidas",
            value: <AnimatedNumber value={silver.cells_cleaned} from={0} />,
          },
          {
            label: "Columnas",
            value: silver.column_count,
            note: silver.empty_columns_removed
              ? `${silver.empty_columns_removed} ${silver.empty_columns_removed === 1 ? "vacía eliminada" : "vacías eliminadas"}`
              : undefined,
          },
        ]}
      />
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs font-mono-data">
        <span className="text-muted-foreground">
          {storage.backend === "r2" ? "Cloudflare R2" : "Storage local"}
        </span>
        {[
          ["bronze/", storage.bronze_uri],
          ["silver/", storage.silver_uri],
          ["gold/", storage.gold_uri],
        ].map(([layer, uri], i) => (
          <span key={layer} className="inline-flex items-center gap-2">
            {i > 0 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
            <span
              title={uri}
              className="rounded border border-border/70 bg-muted/60 px-1.5 py-0.5 text-foreground"
            >
              {layer}
            </span>
          </span>
        ))}
        <span className="text-muted-foreground">Se borra a las 24 h</span>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Capas del Lakehouse"
        className="flex gap-1.5 overflow-x-auto pb-1"
      >
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`dl-tab-${t.key}`}
              aria-selected={active}
              aria-controls={`dl-panel-${t.key}`}
              onClick={() => setTab(t.key)}
              className={[
                "shrink-0 inline-flex items-center gap-2 h-10 px-4 rounded-lg border text-sm font-medium transition whitespace-nowrap",
                active
                  ? "glass-strong border-data bg-data-soft text-foreground"
                  : "glass border-border/70 text-muted-foreground hover:text-foreground hover:border-data/40",
              ].join(" ")}
            >
              <span className="font-mono-data text-xs text-data">{t.n}</span>
              {t.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`dl-panel-${tab}`}
        aria-labelledby={`dl-tab-${tab}`}
        className="glass rounded-2xl p-4 md:p-6"
      >
        {tab === "gold" && <GoldTab run={run} />}
        {tab === "bronze" && <BronzeTab run={run} />}
        {tab === "silver" && <SilverTab run={run} />}
        {tab === "copilot" && <CopilotTab run={run} />}
      </div>
    </div>
  );
}
