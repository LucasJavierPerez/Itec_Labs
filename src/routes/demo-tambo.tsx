import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  FileSpreadsheet,
  FlaskConical,
  MessageCircle,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
} from "lucide-react";
import { BallPool } from "@/components/labs/BallPool";
import { Header } from "@/components/labs/Header";
import { Footer } from "@/components/labs/Footer";
import { AnimatedNumber } from "@/components/labs/sim/AnimatedNumber";
import { ChartReveal } from "@/components/labs/sim/ChartReveal";
import { LiquidPanel } from "@/components/labs/sim/LiquidPanel";
import { useTween } from "@/components/labs/sim/motion";
import { SliderControl } from "@/components/labs/sim/SliderControl";
import { StatRow } from "@/components/labs/sim/StatRow";
import { whatsappUrl } from "@/lib/contact-info";

export const Route = createFileRoute("/demo-tambo")({
  head: () => ({
    meta: [
      { title: "Demo Interactivo para Tambos & Agrónomos, iTec Labs" },
      {
        name: "description",
        content:
          "Portal demostrativo de analítica lechera: simulador de margen libre de alimentación (IOFC), curva de lactancia Wood, eficiencia por lote, alertas tempranas y calidad de leche.",
      },
      { property: "og:title", content: "Demo Analítica para Tambos, iTec Labs" },
      {
        property: "og:description",
        content:
          "Cómo transformar planillas de control lechero y alimentación en alertas tempranas y margen medible por vaca.",
      },
    ],
  }),
  component: DemoTambo,
});

type LoteKey = "todos" | "alta" | "media" | "vaquillonas" | "transicion";
type SeverityFilter = "todas" | "critico" | "atencion";
type CurveCategory = "rodeo" | "multiparas" | "vaquillonas";
type ImprovementScenario = "conservador" | "moderado" | "optimo";

const IMPROVEMENT_SCENARIOS: Record<
  ImprovementScenario,
  { label: string; extraL: number; feedSavePct: number; desc: string }
> = {
  conservador: {
    label: "Conservador",
    extraL: 1.0,
    feedSavePct: 0.03,
    desc: "+1.0 L/VO/día y -3% desperdicio de ración",
  },
  moderado: {
    label: "Realista",
    extraL: 1.5,
    feedSavePct: 0.05,
    desc: "+1.5 L/VO/día y -5% desvíos de alimentación",
  },
  optimo: {
    label: "Optimizado",
    extraL: 2.2,
    feedSavePct: 0.07,
    desc: "+2.2 L/VO/día y -7% merma / reformulación",
  },
};

const DEL_POINTS = [15, 30, 45, 60, 90, 120, 150, 180, 210, 240, 270, 300];

const CURVE_DATA: Record<
  CurveCategory,
  {
    label: string;
    expected: number[];
    actual: number[];
    peakDel: number;
    peakExpected: number;
    persistence: string;
    proj305: number;
    gapLiters: number;
    diagnosis: string;
  }
> = {
  rodeo: {
    label: "Rodeo completo",
    expected: [26.5, 33.2, 36.4, 36.8, 34.5, 31.6, 28.9, 26.4, 24.1, 21.9, 19.8, 17.9],
    actual: [26.1, 32.6, 34.9, 34.3, 31.7, 29.3, 27.4, 25.0, 22.8, 20.6, 18.7, 17.0],
    peakDel: 54,
    peakExpected: 36.8,
    persistence: "91.8% / mes",
    proj305: 8420,
    gapLiters: 1.8,
    diagnosis:
      "La mayor caída ocurre entre DEL 60 y DEL 120 (post-pico). Suele indicar desbalance energético o demora en pasar vacas al lote correcto.",
  },
  multiparas: {
    label: "Vacas multíparas",
    expected: [29.4, 36.8, 40.2, 40.6, 37.9, 34.4, 31.2, 28.2, 25.4, 22.8, 20.5, 18.4],
    actual: [28.6, 35.4, 37.9, 37.2, 34.6, 31.8, 29.4, 26.8, 24.2, 21.8, 19.6, 17.5],
    peakDel: 51,
    peakExpected: 40.6,
    persistence: "90.6% / mes",
    proj305: 9280,
    gapLiters: 2.3,
    diagnosis:
      "Pico 2.7 L por debajo del potencial genético. Revisar transición preparto, balance de fibra efectiva (FDN) y estrés calórico en corral.",
  },
  vaquillonas: {
    label: "Vaquillonas 1er parto",
    expected: [21.8, 26.9, 29.1, 29.6, 28.7, 27.4, 26.1, 24.7, 23.3, 21.9, 20.6, 19.3],
    actual: [21.5, 26.4, 28.2, 28.4, 27.1, 26.0, 25.0, 23.8, 22.5, 21.2, 20.0, 18.8],
    peakDel: 63,
    peakExpected: 29.6,
    persistence: "94.3% / mes",
    proj305: 7490,
    gapLiters: 1.1,
    diagnosis:
      "Buena persistencia general, con leve caída entre DEL 45 y 90 atribuible a competencia de comedero si comparten lote con adultas.",
  },
};

const LOT_EFFICIENCY = [
  {
    lote: "Lote Alta Producción",
    vacasPct: 0.34,
    litros: 34.8,
    cms: 23.4,
    costoVo: 5.85,
    estado: "Óptimo" as const,
    nota: "Buena conversión (1.49 L/kg MS)",
  },
  {
    lote: "Lote Media Producción",
    vacasPct: 0.32,
    litros: 25.4,
    cms: 20.8,
    costoVo: 4.95,
    estado: "Revisar" as const,
    nota: "Costo alto para 25.4 L · revisar concentrado",
  },
  {
    lote: "Vaquillonas 1er Parto",
    vacasPct: 0.22,
    litros: 24.6,
    cms: 18.6,
    costoVo: 4.55,
    estado: "Óptimo" as const,
    nota: "Excelente eficiencia (1.32 L/kg MS)",
  },
  {
    lote: "Lote Baja / Cola de Lactancia",
    vacasPct: 0.12,
    litros: 15.2,
    cms: 16.5,
    costoVo: 3.9,
    estado: "Ajustar" as const,
    nota: "Evaluar secado anticipado en <13 L",
  },
];

const DIET_COMPOSITION = [
  { name: "Silaje de maíz", pct: 42, em: "2.45 Mcal/kg", color: "bg-data" },
  { name: "Pastura / Heno alfalfa", pct: 24, em: "2.55 Mcal/kg", color: "bg-data/75" },
  { name: "Grano de maíz molido", pct: 18, em: "3.20 Mcal/kg", color: "bg-data/50" },
  { name: "Expeller de soja / Burlanda", pct: 13, em: "2.85 Mcal/kg", color: "bg-data/30" },
  { name: "Núcleo mineral + sales", pct: 3, em: "Aditivos", color: "bg-muted-foreground/40" },
];

const COW_ALERTS: {
  id: string;
  lote: Exclude<LoteKey, "todos">;
  loteLabel: string;
  del: number;
  esperado: number;
  real: number;
  rcs: number;
  estado: "critico" | "atencion" | "ok";
  causa: string;
  accion: string;
}[] = [
  {
    id: "#418",
    lote: "alta",
    loteLabel: "Lote Alta",
    del: 64,
    esperado: 36.4,
    real: 29.8,
    rcs: 480,
    estado: "critico",
    causa: "Caída -18.1% en 72 h + RCS elevado (480 mil/ml)",
    accion: "Apartar para test CMT / mastitis subclínica y revisar temperatura",
  },
  {
    id: "#109",
    lote: "transicion",
    loteLabel: "Transición (Frescas)",
    del: 19,
    esperado: 31.0,
    real: 24.7,
    rcs: 210,
    estado: "critico",
    causa: "Despegue lento (-20.3%) + caída de rumia",
    accion: "Chequear cetosis subclínica / metritis y consumo de fibra larga",
  },
  {
    id: "#612",
    lote: "vaquillonas",
    loteLabel: "Vaquillonas",
    del: 92,
    esperado: 26.8,
    real: 22.9,
    rcs: 195,
    estado: "critico",
    causa: "Caída brusca -14.6% respecto a su tendencia",
    accion: "Revisar rengueras/pezuñas y acceso real a comedero",
  },
  {
    id: "#205",
    lote: "alta",
    loteLabel: "Lote Alta",
    del: 48,
    esperado: 38.0,
    real: 33.4,
    rcs: 290,
    estado: "atencion",
    causa: "Desvío -12.1% previo al pico de lactancia",
    accion: "Evaluar condición corporal y calidad del silaje del frente",
  },
  {
    id: "#319",
    lote: "media",
    loteLabel: "Lote Media",
    del: 155,
    esperado: 27.2,
    real: 24.5,
    rcs: 240,
    estado: "atencion",
    causa: "Persistencia mensual por debajo de curva Wood (-9.9%)",
    accion: "Revisar balance proteico o reasignación de lote",
  },
  {
    id: "#482",
    lote: "media",
    loteLabel: "Lote Media",
    del: 184,
    esperado: 25.1,
    real: 22.4,
    rcs: 360,
    estado: "atencion",
    causa: "Tendencia descendente 2 controles seguidos + RCS 360k",
    accion: "Control de rutina en ordenadora y estado de pezoneras",
  },
  {
    id: "#104",
    lote: "alta",
    loteLabel: "Lote Alta",
    del: 71,
    esperado: 35.9,
    real: 37.2,
    rcs: 110,
    estado: "ok",
    causa: "Por encima de curva esperada (+3.6%) · RCS bajo",
    accion: "Sin desvíos · referencia de eficiencia del lote",
  },
  {
    id: "#527",
    lote: "vaquillonas",
    loteLabel: "Vaquillonas",
    del: 58,
    esperado: 28.4,
    real: 29.3,
    rcs: 95,
    estado: "ok",
    causa: "Pico estable (+3.2%) · excelente conversión",
    accion: "Mantener protocolo nutricional actual",
  },
];

const QUALITY_METRICS = [
  { label: "Grasa butirosa", value: "3.78%", target: "Obj. ≥ 3.70%", status: "Bonifica +2.4%" },
  { label: "Proteína", value: "3.36%", target: "Obj. ≥ 3.30%", status: "Bonifica +1.8%" },
  {
    label: "Células somáticas (RCS)",
    value: "265 mil/ml",
    target: "Ideal < 200 mil",
    status: "Oportunidad +USD 0.012/L",
  },
  {
    label: "Bacterias (UFC)",
    value: "32 mil/ml",
    target: "Obj. < 50 mil",
    status: "En rango óptimo",
  },
];

const money2 = (n: number) =>
  n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function DemoTambo() {
  // Simulador económico
  const [vacas, setVacas] = useState(250);
  const [litrosPorVaca, setLitrosPorVaca] = useState(26.5);
  const [precioLeche, setPrecioLeche] = useState(0.38);
  const [costoAlim, setCostoAlim] = useState(4.9);
  const [scenario, setScenario] = useState<ImprovementScenario>("moderado");

  // Curva Wood
  const [curveCat, setCurveCat] = useState<CurveCategory>("rodeo");

  // Alertas
  const [loteFilter, setLoteFilter] = useState<LoteKey>("todos");
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("todas");

  const sc = IMPROVEMENT_SCENARIOS[scenario];
  const litrosDia = vacas * litrosPorVaca;
  const litrosMes = litrosDia * 30;
  const ingresoDia = litrosDia * precioLeche;
  const costoAlimDia = vacas * costoAlim;
  const iofcPorVacaDia = litrosPorVaca * precioLeche - costoAlim;
  const iofcMes = iofcPorVacaDia * vacas * 30;
  const pctAlimSobreIngreso = ingresoDia > 0 ? (costoAlimDia / ingresoDia) * 100 : 0;

  const extraLitrosDia = vacas * sc.extraL;
  const gananciaExtraLecheMes = extraLitrosDia * precioLeche * 30;
  const ahorroRacionMes = costoAlimDia * sc.feedSavePct * 30;
  const impactoTotalMes = gananciaExtraLecheMes + ahorroRacionMes;
  const impactoAnual = impactoTotalMes * 12;

  const alimStatus =
    pctAlimSobreIngreso <= 48
      ? "saludable"
      : pctAlimSobreIngreso <= 58
        ? "ajustado"
        : "demasiado alto";

  const activeCurve = CURVE_DATA[curveCat];
  const curvePoints = useTween([...activeCurve.expected, ...activeCurve.actual]);
  const expectedNow = curvePoints.slice(0, activeCurve.expected.length);
  const actualNow = curvePoints.slice(activeCurve.expected.length);

  const filteredAlerts = COW_ALERTS.filter((a) => {
    const matchLote = loteFilter === "todos" || a.lote === loteFilter;
    const matchSev =
      severityFilter === "todas" ||
      (severityFilter === "critico" && a.estado === "critico") ||
      (severityFilter === "atencion" && (a.estado === "critico" || a.estado === "atencion"));
    return matchLote && matchSev;
  });

  const contactUrl = whatsappUrl(
    `Hola, probé el Demo de Tambo en iTec Labs (${vacas} VO, ${litrosPorVaca} L/VO) y me gustaría charlar cómo aplicarlo con nuestras planillas.`,
  );

  // SVG curva
  const svgW = 540;
  const svgH = 200;
  const maxY = Math.max(...expectedNow) + 3;
  const minY = 14;
  const xPos = (i: number) => 28 + (i / (DEL_POINTS.length - 1)) * (svgW - 44);
  const yPos = (v: number) => svgH - 24 - ((v - minY) / (maxY - minY)) * (svgH - 40);
  const expectedPath = expectedNow
    .map((v, i) => `${i === 0 ? "M" : "L"}${xPos(i)},${yPos(v)}`)
    .join(" ");
  const actualPath = actualNow
    .map((v, i) => `${i === 0 ? "M" : "L"}${xPos(i)},${yPos(v)}`)
    .join(" ");
  const gapArea =
    expectedNow.map((v, i) => `${i === 0 ? "M" : "L"}${xPos(i)},${yPos(v)}`).join(" ") +
    " " +
    [...actualNow]
      .reverse()
      .map((v, idx) => `L${xPos(actualNow.length - 1 - idx)},${yPos(v)}`)
      .join(" ") +
    " Z";

  return (
    <div className="theme-yellow min-h-screen">
      <Header />

      {/* Hero */}
      <section className="band-yellow relative overflow-hidden bg-background pt-14 pb-12 text-foreground md:pt-20 md:pb-16">
        <BallPool colors={["#f8df4c", "#ffffff", "#d9b93a", "#a98a2a"]} />
        <div className="relative mx-auto max-w-[1320px] px-6">
          <div className="grid grid-cols-12 gap-y-8 lg:gap-x-8 items-end">
            <div className="col-span-12 lg:col-span-8">
              <h1 className="font-display text-3xl sm:text-5xl md:text-6xl leading-[1.1] font-medium">
                Un tablero de tambo con margen por vaca, curvas de lactancia y alertas tempranas.
              </h1>
              <p className="mt-4 text-[15px] md:text-base text-muted-foreground max-w-2xl leading-relaxed">
                Probá este portal interactivo completo para ver cómo transformamos tus planillas
                actuales (control lechero, Dirsa, Afimilk, DairyComp, Excel de raciones) en control
                económico <strong>IOFC</strong>, eficiencia por lote y detección temprana de vacas
                fuera de curva.
              </p>
              <Link
                to="/demo-agro"
                className="mt-3 inline-flex min-h-9 items-center gap-1.5 text-sm text-data hover:underline"
              >
                <Sprout className="h-4 w-4 shrink-0" />
                ¿Buscás agricultura (Soja, Maíz, Maní)? Ver Demo Agro{" "}
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </Link>
            </div>
            <div className="col-span-12 flex flex-wrap gap-2.5">
              <a
                href={contactUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition"
              >
                <MessageCircle className="h-4 w-4" />
                Probar con mis planillas
              </a>
              <Link
                to="/laboratorio"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md border border-border glass text-sm font-medium hover:bg-accent/40 transition"
              >
                <FlaskConical className="h-4 w-4 text-data" />
                Ver notebooks Python
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Módulo 1: Simulador IOFC */}
      <section className="py-12 md:py-16 border-b border-border/70">
        <div className="mx-auto max-w-[1320px] px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-medium">
                Simulador de margen libre de alimentación (IOFC)
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md glass text-xs font-mono-data text-muted-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5 text-data" />
              Ajustá con los números de tu establecimiento
            </span>
          </div>

          <div className="grid grid-cols-12 gap-y-8 lg:gap-x-6 items-stretch">
            {/* Sliders */}
            <div className="col-span-12 space-y-4 lg:col-span-5 lg:pr-6">
              <SliderControl
                label="Vacas en ordeñe (VO)"
                value={vacas}
                min={50}
                max={1200}
                step={10}
                display={`${vacas} VO`}
                onChange={setVacas}
              />
              <SliderControl
                label="Producción promedio diaria"
                value={litrosPorVaca}
                min={14}
                max={42}
                step={0.5}
                display={`${litrosPorVaca.toFixed(1)} L / VO / día`}
                onChange={setLitrosPorVaca}
              />
              <SliderControl
                label="Precio de la leche"
                value={precioLeche}
                min={0.25}
                max={0.55}
                step={0.01}
                display={`USD ${precioLeche.toFixed(2)} / L`}
                onChange={setPrecioLeche}
              />
              <SliderControl
                label="Costo de alimentación por VO"
                value={costoAlim}
                min={2.5}
                max={9.0}
                step={0.1}
                display={`USD ${costoAlim.toFixed(2)} / VO / día`}
                onChange={setCostoAlim}
              />

              <div className="pt-3 border-t border-border/60 space-y-2">
                <div className="text-xs font-medium text-foreground">
                  Escenario de mejora con monitoreo de datos
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.keys(IMPROVEMENT_SCENARIOS) as ImprovementScenario[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setScenario(k)}
                      className={[
                        "min-h-9 py-1.5 px-2 rounded-md text-xs font-medium border transition",
                        scenario === k
                          ? "bg-data text-background border-data"
                          : "border-border/70 text-muted-foreground hover:text-foreground",
                      ].join(" ")}
                    >
                      {IMPROVEMENT_SCENARIOS[k].label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{sc.desc}</p>
              </div>
            </div>

            <div className="col-span-12 flex flex-col gap-8 lg:col-span-7">
              <LiquidPanel
                band="band-yellow"
                level={1 - pctAlimSobreIngreso / 100}
                className="min-h-[340px] flex-1"
                caption={
                  <>
                    Nivel del líquido: de cada USD 100 de leche, te quedan{" "}
                    <strong>
                      USD <AnimatedNumber value={Math.max(0, 100 - pctAlimSobreIngreso)} />
                    </strong>{" "}
                    después de alimentar el rodeo.
                  </>
                }
              >
                <h3 className="text-lg font-semibold">Margen libre por mes</h3>
                <p className="mt-1 font-display text-5xl font-medium leading-none sm:text-7xl xl:text-8xl">
                  USD <AnimatedNumber value={iofcMes} />
                </p>
                <p className="mt-4">
                  Costo de alimentación:{" "}
                  <span className="rounded bg-card box-decoration-clone px-2 py-0.5 font-semibold text-card-foreground">
                    {pctAlimSobreIngreso.toFixed(1).replace(".", ",")} % del ingreso, {alimStatus}
                  </span>
                </p>
              </LiquidPanel>

              <StatRow
                items={[
                  {
                    label: "Producción mensual",
                    value: (
                      <>
                        <AnimatedNumber value={litrosMes} /> L
                      </>
                    ),
                    note: `${Math.round(litrosDia).toLocaleString("es-AR")} L por día en tanque`,
                  },
                  {
                    label: "IOFC por vaca y por día",
                    value: (
                      <>
                        USD <AnimatedNumber value={iofcPorVacaDia} format={money2} />
                      </>
                    ),
                    note: "Ingreso por leche menos alimentación",
                  },
                  {
                    label: `Con monitoreo, escenario ${sc.label.toLowerCase()}`,
                    value: (
                      <span className="text-data">
                        + USD <AnimatedNumber value={impactoTotalMes} /> / mes
                      </span>
                    ),
                    note: `+ USD ${Math.round(impactoAnual).toLocaleString("es-AR")} por año`,
                  },
                ]}
              />

              <div>
                <div
                  aria-hidden
                  className="flex h-3 gap-1 [&>span]:rounded-full [&>span]:transition-[flex-grow] [&>span]:duration-500"
                >
                  <span className="bg-data" style={{ flexGrow: gananciaExtraLecheMes }} />
                  <span className="bg-data/40" style={{ flexGrow: ahorroRacionMes }} />
                </div>
                <div className="mt-3 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                  <p className="text-muted-foreground">
                    <strong className="block text-base text-foreground">
                      + USD <AnimatedNumber value={gananciaExtraLecheMes} /> en leche
                    </strong>
                    {sc.extraL.toFixed(1).replace(".", ",")} L más por vaca al detectar a tiempo las
                    que caen bajo la curva.
                  </p>
                  <p className="text-muted-foreground sm:text-right">
                    <strong className="block text-base text-foreground">
                      + USD <AnimatedNumber value={ahorroRacionMes} /> en ración
                    </strong>
                    {(sc.feedSavePct * 100).toFixed(0)} % menos de desvíos en mixer y comedero.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Módulo 2: Curva de Lactancia Wood por categoría */}
      <section className="py-12 md:py-16 border-b border-border/70 bg-card/25">
        <div className="mx-auto max-w-[1320px] px-6 grid grid-cols-12 gap-6 items-start">
          <div className="col-span-12 lg:col-span-7 lg:pr-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-medium">
                  Curva de lactancia Wood: esperada vs. real
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CURVE_DATA) as CurveCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCurveCat(cat)}
                    className={[
                      "min-h-9 px-3 py-1 rounded-md text-xs font-medium border transition",
                      curveCat === cat
                        ? "bg-data text-background border-data"
                        : "border-border/70 text-muted-foreground hover:text-foreground",
                    ].join(" ")}
                  >
                    {CURVE_DATA[cat].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-data mb-3">
                <span className="text-muted-foreground">
                  Litros / vaca / día según días en leche (DEL)
                </span>
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block w-4 border-t-2 border-dashed border-muted-foreground" />{" "}
                    Curva Wood esperada
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-1 w-4 rounded-full bg-data" /> Real del tambo
                  </span>
                </div>
              </div>

              <ChartReveal>
                <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full">
                  {[20, 28, 36].map((lvl) => (
                    <g key={lvl}>
                      <line
                        x1={24}
                        x2={svgW - 12}
                        y1={yPos(lvl)}
                        y2={yPos(lvl)}
                        stroke="var(--border)"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={4}
                        y={yPos(lvl) + 3}
                        fill="var(--muted-foreground)"
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                      >
                        {lvl}
                      </text>
                    </g>
                  ))}
                  <path d={gapArea} fill="var(--data)" fillOpacity="0.2" />
                  <path
                    d={expectedPath}
                    fill="none"
                    stroke="var(--muted-foreground)"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                  />
                  <path
                    d={actualPath}
                    fill="none"
                    stroke="var(--data)"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  />
                </svg>
              </ChartReveal>

              <div className="flex justify-between text-xs font-mono-data text-muted-foreground mt-2 px-4">
                <span>DEL 15</span>
                <span>DEL 60 (Pico)</span>
                <span>DEL 150</span>
                <span>DEL 240</span>
                <span>DEL 300</span>
              </div>
            </div>

            <div className="border-l-4 border-data pl-4 text-muted-foreground leading-relaxed">
              <strong className="text-foreground">
                Diagnóstico automático ({activeCurve.label}):
              </strong>{" "}
              {activeCurve.diagnosis}
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-2xl bg-data-soft p-6">
              <div className="text-muted-foreground">Litros que se pierden por vaca</div>
              <div className="mt-1 font-display text-5xl font-medium leading-none text-data">
                <AnimatedNumber
                  value={Number(activeCurve.gapLiters)}
                  format={(n) => n.toFixed(1).replace(".", ",")}
                />{" "}
                <span className="text-2xl">L por día</span>
              </div>
              <StatRow
                className="mt-6 sm:grid-cols-3"
                items={[
                  {
                    label: "Pico esperado",
                    value: `${activeCurve.peakExpected} L`,
                    note: `en DEL ${activeCurve.peakDel}`,
                  },
                  {
                    label: "Persistencia",
                    value: activeCurve.persistence,
                    note: "después del pico",
                  },
                  {
                    label: "Proyección 305 días",
                    value: (
                      <>
                        <AnimatedNumber value={activeCurve.proj305} /> L
                      </>
                    ),
                    note: "por lactancia",
                  },
                ]}
              />
            </div>

            {/* Calidad de leche y bonificaciones */}
            <div className="space-y-3 px-1 pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-data">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="label-tag text-data">Calidad de leche & bonificaciones</span>
                </div>
                <span className="text-xs font-mono-data text-muted-foreground">Control tanque</span>
              </div>
              <div className="divide-y divide-border">
                {QUALITY_METRICS.map((qm) => (
                  <div
                    key={qm.label}
                    className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-2.5"
                  >
                    <span>{qm.label}</span>
                    <span className="font-display text-xl font-medium">{qm.value}</span>
                    <span className="text-sm text-muted-foreground">{qm.target}</span>
                    <span className="text-right text-sm text-data">{qm.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Módulo 3: Eficiencia alimenticia por lote + composición de dieta */}
      <section className="py-12 md:py-16 border-b border-border/70">
        <div className="mx-auto max-w-[1320px] px-6 grid grid-cols-12 gap-6 items-start">
          <div className="col-span-12 lg:col-span-8 lg:pr-6 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-medium">
                Eficiencia de conversión e IOFC por lote
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Escalado automáticamente a tus <strong>{vacas} VO</strong> y precio de{" "}
                <strong>USD {precioLeche.toFixed(2)}/L</strong>.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border/70 text-xs font-mono-data text-muted-foreground">
                    <th className="py-2.5 pr-4">Lote</th>
                    <th className="py-2.5 px-3">VO</th>
                    <th className="py-2.5 px-3">L/VO</th>
                    <th className="py-2.5 px-3">CMS (kg)</th>
                    <th className="py-2.5 px-3">Eficiencia</th>
                    <th className="py-2.5 px-3">IOFC/VO</th>
                    <th className="py-2.5 pl-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {LOT_EFFICIENCY.map((row) => {
                    const nVacas = Math.round(vacas * row.vacasPct);
                    const eff = row.litros / row.cms;
                    const lotIofc = row.litros * precioLeche - row.costoVo;
                    return (
                      <tr key={row.lote} className="hover:bg-muted/30 transition">
                        <td className="py-3 pr-4">
                          <div className="font-medium text-foreground">{row.lote}</div>
                          <div className="text-xs text-muted-foreground">{row.nota}</div>
                        </td>
                        <td className="py-3 px-3 font-mono-data">{nVacas}</td>
                        <td className="py-3 px-3 font-mono-data font-medium">
                          {row.litros.toFixed(1)}
                        </td>
                        <td className="py-3 px-3 font-mono-data">{row.cms.toFixed(1)}</td>
                        <td className="py-3 px-3 font-mono-data text-data font-medium">
                          {eff.toFixed(2)} L/kg
                        </td>
                        <td className="py-3 px-3 font-mono-data font-medium">
                          USD {lotIofc.toFixed(2)}
                        </td>
                        <td className="py-3 pl-3">
                          <span
                            className={[
                              "text-xs font-mono-data px-2 py-0.5 rounded font-medium",
                              row.estado === "Óptimo"
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                : row.estado === "Revisar"
                                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                                  : "bg-red-500/15 text-red-700 dark:text-red-400",
                            ].join(" ")}
                          >
                            {row.estado}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-4 rounded-2xl bg-data-soft p-6 space-y-4">
            <div className="flex items-center gap-2 text-data">
              <Activity className="h-4 w-4" />
              <span className="label-tag text-data">Estructura de ración (% MS)</span>
            </div>
            <h3 className="font-display text-xl font-medium">Balance TMR Lote Alta</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Permite cruzar precios de insumos en tiempo real para reformular dietas de mínimo
              costo sin resignar energía metabolizable ni fibra (FDN).
            </p>

            {/* Barra apilada */}
            <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-muted">
              {DIET_COMPOSITION.map((d) => (
                <div
                  key={d.name}
                  className={d.color}
                  style={{ width: `${d.pct}%` }}
                  title={d.name}
                />
              ))}
            </div>

            <div className="space-y-2.5 pt-1">
              {DIET_COMPOSITION.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`h-2.5 w-2.5 rounded-sm shrink-0 ${d.color}`} />
                    <span className="text-foreground truncate">{d.name}</span>
                  </div>
                  <div className="font-mono-data text-muted-foreground shrink-0">
                    <strong className="text-foreground">{d.pct}%</strong> · {d.em}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Módulo 4: Alertas tempranas individuales */}
      <section className="py-12 md:py-16 border-b border-border/70 bg-card/25">
        <div className="mx-auto max-w-[1320px] px-6">
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-medium">
                  Alertas tempranas por caravana (antes de perder litros en el tanque)
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      ["todos", "Todos"],
                      ["alta", "Alta"],
                      ["transicion", "Transición"],
                      ["media", "Media"],
                      ["vaquillonas", "Vaquillonas"],
                    ] as const
                  ).map(([key, lbl]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setLoteFilter(key)}
                      className={[
                        "min-h-9 px-2.5 py-1 rounded-md text-xs font-medium border transition",
                        loteFilter === key
                          ? "bg-data text-background border-data"
                          : "border-border/70 text-muted-foreground hover:text-foreground",
                      ].join(" ")}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div className="flex gap-1 pl-2 border-l border-border/70">
                  {(
                    [
                      ["todas", "Todas"],
                      ["atencion", "Solo desvíos"],
                      ["critico", "Críticas"],
                    ] as const
                  ).map(([key, lbl]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSeverityFilter(key)}
                      className={[
                        "min-h-9 px-2.5 py-1 rounded-md text-xs font-mono-data border transition",
                        severityFilter === key
                          ? "border-data/40 bg-data-soft text-data font-medium"
                          : "border-border/70 text-muted-foreground hover:text-foreground",
                      ].join(" ")}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredAlerts.map((cow) => {
                const diffL = cow.real - cow.esperado;
                const diffPct = ((diffL / cow.esperado) * 100).toFixed(1);
                const lossDayUsd = diffL < 0 ? Math.abs(diffL) * precioLeche : 0;
                return (
                  <div
                    key={cow.id}
                    className="rounded-xl border border-border/70 bg-background/85 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-data text-sm font-semibold text-foreground">
                            Caravana {cow.id}
                          </span>
                          <span className="text-xs font-mono-data px-2 py-0.5 rounded bg-muted text-muted-foreground">
                            {cow.loteLabel} · DEL {cow.del}
                          </span>
                        </div>
                        {cow.estado === "critico" && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono-data px-2 py-0.5 rounded bg-red-500/15 text-red-700 dark:text-red-400 font-medium">
                            <AlertTriangle className="h-3 w-3" /> Crítica
                          </span>
                        )}
                        {cow.estado === "atencion" && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono-data px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-400 font-medium">
                            <AlertTriangle className="h-3 w-3" /> Seguimiento
                          </span>
                        )}
                        {cow.estado === "ok" && (
                          <span className="inline-flex items-center gap-1 text-xs font-mono-data px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-medium">
                            <CheckCircle2 className="h-3 w-3" /> En curva
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-foreground/90 font-medium">{cow.causa}</p>
                      <p className="text-xs text-muted-foreground">Acción sugerida: {cow.accion}</p>
                    </div>

                    <div className="pt-2.5 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 font-mono-data text-xs">
                      <span>
                        Real: <strong className="text-foreground">{cow.real.toFixed(1)} L</strong>{" "}
                        <span className="text-muted-foreground">
                          / {cow.esperado.toFixed(1)} L esp.
                        </span>
                      </span>
                      <div className="flex items-center gap-3">
                        <span
                          className={
                            diffL < 0
                              ? "text-amber-600 dark:text-amber-400 font-semibold"
                              : "text-data font-semibold"
                          }
                        >
                          {diffL > 0 ? `+${diffPct}%` : `${diffPct}%`}
                        </span>
                        {lossDayUsd > 0 && (
                          <span className="text-red-600 dark:text-red-400">
                            -USD {lossDayUsd.toFixed(2)}/día
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bloque cierre: productores y asesores */}
      <section className="py-16">
        <div className="mx-auto max-w-[1320px] px-6 grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-6 glass rounded-2xl p-6 md:p-8 space-y-4">
            <div className="flex items-center gap-2 text-data">
              <FileSpreadsheet className="h-4 w-4" />
              <span className="label-tag text-data">Para productores y gerentes de tambo</span>
            </div>
            <h3 className="font-display text-2xl font-medium">
              Sin cambiar tu software ni instalar hardware
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Nos conectamos directamente a las planillas y exportaciones que ya tenés hoy: control
              lechero mensual, Dirsa, Afimilk, DairyComp, planillas de mixer/ración y liquidaciones
              lácteas.
            </p>
            <ul className="space-y-2 text-sm text-foreground/90">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-data shrink-0 mt-0.5" />
                <span>Piloto con tus propios datos en 2 a 3 semanas</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-data shrink-0 mt-0.5" />
                <span>Resumen automático semanal por WhatsApp o mail para dirección</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-data shrink-0 mt-0.5" />
                <span>
                  Asistente AI privado para preguntarle sobre tu rodeo en lenguaje natural
                </span>
              </li>
            </ul>
          </div>

          <div className="col-span-12 md:col-span-6 glass-strong rounded-2xl p-6 md:p-8 space-y-4 border border-data/40">
            <div className="flex items-center gap-2 text-data">
              <FlaskConical className="h-4 w-4" />
              <span className="label-tag text-data">
                Para ingenieros agrónomos, veterinarios y asesores
              </span>
            </div>
            <h3 className="font-display text-2xl font-medium">
              Automatizá los informes de todos tus clientes
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Si asesorás múltiples establecimientos y perdés días consolidando Excel para presentar
              informes mensuales, construimos tu plataforma multi-tambo con tu marca y tus
              indicadores técnicos.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={contactUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 h-10 px-5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition"
              >
                <MessageCircle className="h-4 w-4" />
                Escribir por WhatsApp
              </a>
              <Link
                to="/demo-agro"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md border border-border glass text-sm font-medium hover:bg-accent/40 transition"
              >
                Ver Demo Agro <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
