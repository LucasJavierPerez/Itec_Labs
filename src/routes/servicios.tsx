import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  Camera,
  Check,
  Database,
  Factory,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  LineChart,
  Moon,
  Sprout,
  TrendingUp,
} from "lucide-react";
import { Header } from "@/components/labs/Header";
import { Footer } from "@/components/labs/Footer";
import { ServicePreview, type ServicePreviewId } from "@/components/labs/ServicePreviews";

import indAgro from "@/assets/ind-agro.jpg";
import indManufactura from "@/assets/ind-manufactura.jpg";
import indMedicina from "@/assets/ind-medicina.jpg";
import indTech from "@/assets/ind-tech.jpg";

export const Route = createFileRoute("/servicios")({
  head: () => ({
    meta: [
      { title: "Servicios de ciencia de datos, iTec Labs" },
      {
        name: "description",
        content:
          "Analítica & BI, Analista Nocturno y Chat Privado con IA sobre tu base SQL/ERP, Ingeniería de Datos, Machine Learning, Computer Vision y Capacitación para empresas y PyMEs.",
      },
    ],
  }),
  component: Servicios,
});

const DETAILED_SERVICES: {
  id: ServicePreviewId;
  tag: string;
  icon: typeof BarChart3;
  title: string;
  when: string;
  items: string[];
  deliverable: string;
  timeline: string;
  demoLink?: "/laboratorio";
  caseLink?: boolean;
  analistaLink?: boolean;
}[] = [
  {
    id: "analitica",
    tag: "Puerta de entrada ideal",
    icon: BarChart3,
    title: "Analítica de datos y BI",
    when: "Cuando tus decisiones dependen de planillas dispersas o reportes que tardan días en armarse.",
    items: [
      "Auditoría de fuentes de datos y limpieza inicial",
      "Definición de KPIs comerciales, operativos y financieros",
      "Tableros interactivos automatizados (Power BI, Looker, web a medida)",
      "Análisis exploratorio para detectar fugas de margen y oportunidades",
    ],
    deliverable: "Tablero ejecutivo conectado + documentación de métricas",
    timeline: "2 a 4 semanas",
  },
  {
    id: "asistentes-ai",
    tag: "En producción",
    icon: Bot,
    title: "Analista Nocturno y chat privado con IA",
    when: "Cuando querés consultar tu base SQL/ERP en lenguaje natural y recibir cada mañana un diagnóstico automático verificado, sin exponer datos sensibles a nubes públicas.",
    items: [
      "Chat interno Text-to-SQL y RAG sobre bases operativas, manuales y reportes",
      "Turno Noche automatizado: auditoría diaria, alertas tempranas y proyección de cierre mensual",
      "Cálculo 100 % en código + revisión cruzada + verificador determinista de cifras (cero alucinaciones)",
      "Despliegue en infraestructura privada dedicada (servidor administrado con VPN o equipo propio), sin APIs públicas ni costo variable por token",
      "Compuerta de calidad con evaluaciones reales y tests anti-regresión antes de cada actualización",
    ],
    deliverable: "Asistente privado + Turno Noche productivo + suite de evaluación",
    timeline: "3 a 6 semanas",
    demoLink: "/laboratorio",
    caseLink: true,
    analistaLink: true,
  },
  {
    id: "ingenieria",
    tag: "Base escalable",
    icon: Database,
    title: "Ingeniería de datos y automatización",
    when: "Cuando tu equipo pierde horas copiando datos entre sistemas, ERP, planillas y correos.",
    items: [
      "Pipelines ETL / ELT automatizados en Python y SQL",
      "Integración de ERP, CRM, planillas, APIs y sensores",
      "Modelado de bases analíticas livianas (PostgreSQL, DuckDB, nube)",
      "Reportes y alertas automáticas por mail o WhatsApp/Slack",
    ],
    deliverable: "Flujo automatizado en producción + repositorio documentado",
    timeline: "2 a 5 semanas",
  },
  {
    id: "predictivo",
    tag: "Machine Learning",
    icon: LineChart,
    title: "Modelado predictivo y optimización",
    when: "Cuando ya tenés datos históricos y querés anticipar demanda, rendimientos, fallas o costos.",
    items: [
      "Pronósticos de series temporales (ventas, demanda, producción, caja)",
      "Segmentación de clientes, productos o unidades productivas (clustering)",
      "Detección temprana de anomalías, desvíos o fuga de clientes (churn)",
      "Modelos de optimización matemática (raciones, stock, asignación de recursos)",
    ],
    deliverable: "Modelo validado con métricas claras + integración operativa",
    timeline: "3 a 6 semanas",
    demoLink: "/laboratorio",
  },
  {
    id: "vision",
    tag: "Visión artificial",
    icon: Camera,
    title: "Visión por computadora y sensores",
    when: "Cuando querés automatizar conteos, inspecciones visuales o monitoreo continuo.",
    items: [
      "Detección, conteo y clasificación de objetos en video o imágenes (YOLO / PyTorch)",
      "Control de calidad visual y detección de eventos en planta o campo",
      "Procesamiento de telemetría, imágenes satelitales (NDVI) y sensores IoT",
      "Despliegue optimizado para nube o hardware local (edge)",
    ],
    deliverable: "Modelo entrenado + pipeline de inferencia y reporte",
    timeline: "4 a 8 semanas",
  },
  {
    id: "capacitacion",
    tag: "Transferencia de capacidades",
    icon: GraduationCap,
    title: "Capacitación & Mentoría Aplicada",
    when: "Cuando querés que tu equipo adopte herramientas de datos e IA con criterio propio.",
    items: [
      "Workshops prácticos de Python para análisis de datos y automatización",
      "Formación en BI, lectura de métricas y toma de decisiones basada en datos",
      "Adopción práctica de IA generativa para equipos técnicos y de gestión",
      "Mentoría técnica para proyectos internos en curso",
    ],
    deliverable: "Sesiones en vivo + notebooks y guías adaptadas a tu empresa",
    timeline: "A medida (talleres o mensual)",
  },
];

const MODALITIES = [
  {
    num: "01",
    title: "Auditoría de Datos & Preparación para IA",
    duration: "1 a 2 semanas · Precio cerrado",
    desc: "Entregable fijo con mapa de fuentes, errores detectados, criterios de negocio y roadmap priorizado por ROI.",
    ideal:
      "Ideal si tenés datos desordenados y querés claridad antes de invertir. Se arranca con una charla inicial de 30 min sin cargo.",
  },
  {
    num: "02",
    title: "Piloto Productivo (Tablero o Analista Nocturno)",
    duration: "2 a 4 semanas",
    desc: "Primera versión funcional sobre tus datos reales con métricas claras antes de escalar.",
    ideal:
      "Ideal para validar retorno rápido con alcance acotado y pasar a producción solo si los números lo justifican.",
  },
  {
    num: "03",
    title: "Data Lead Fraccional (Abono mensual)",
    duration: "Retainer mensual · Sin estructura fija",
    desc: "Mantenimiento del Turno Noche y los tableros, nuevas métricas, auditoría de calidad/IA y acompañamiento directo a dirección.",
    ideal:
      "Ideal para PyMEs que necesitan criterio senior en datos e IA sin sumar estructura fija.",
  },
];

const SECTORS = [
  {
    icon: Sprout,
    name: "Agroindustria y ganadería",
    badge: "Demos en vivo disponibles",
    image: indAgro,
    cases: [
      "Zonificación de lotes, curvas de respuesta a fertilización y mapas NDVI",
      "Proyección de curvas de producción lechera y detección de desvíos en rodeo",
      "Formulación y optimización de raciones y eficiencia de conversión",
      "Conteo y detección de hacienda en video con Computer Vision",
    ],
    hasLabLink: true,
  },
  {
    icon: TrendingUp,
    name: "Comercio, ventas y finanzas",
    badge: "Alto retorno rápido",
    image: indTech,
    cases: [
      "Tableros de ventas, margen por producto/sucursal y flujo de caja",
      "Pronóstico de demanda para optimizar compras y reducir quiebres de stock",
      "Segmentación de cartera de clientes (RFM / clustering) y alertas de fuga",
      "Automatización de conciliaciones y reportes gerenciales semanales",
    ],
  },
  {
    icon: Factory,
    name: "Industria, manufactura y logística",
    badge: "Eficiencia operativa",
    image: indManufactura,
    cases: [
      "Análisis de paradas, tiempos muertos y cuellos de botella en planta",
      "Monitoreo de variables de proceso y detección temprana de anomalías",
      "Inspección visual y conteo automático por cámara",
      "Optimización de inventarios, despachos y costos logísticos",
    ],
  },
  {
    icon: HeartPulse,
    name: "Salud y servicios profesionales",
    badge: "Caso real en producción",
    image: indMedicina,
    cases: [
      "Asistente Text-to-SQL y auditoría nocturna privada sobre turnos, asistencias y facturación (Ley 25.326)",
      "Analítica de turnos, demanda operativa y ocupación de recursos",
      "Extracción automatizada de datos desde informes, planillas y PDFs",
      "Asistentes AI internos sobre protocolos, normativa o documentación",
      "Tableros de seguimiento de gestión para dirección",
    ],
    hasCaseLink: true,
  },
];

function Servicios() {
  return (
    <div className="min-h-screen">
      <Header />

      <section className="band-silver bg-background py-16 text-foreground md:py-20">
        <div className="mx-auto max-w-[1320px] px-6">
          <h1 className="max-w-4xl font-display text-4xl font-light leading-[1.1] sm:text-5xl md:text-6xl">
            Servicios de ciencia de datos, con un ejemplo para probar en cada uno
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Usá los ejemplos para ver qué tipo de solución construimos: tableros, automatizaciones,
            modelos predictivos, visión por computadora y asistentes de IA.
          </p>
          <nav aria-label="Servicios" className="mt-8 flex flex-wrap gap-2">
            {DETAILED_SERVICES.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="inline-flex min-h-11 items-center rounded-md border border-input px-4 transition-colors hover:bg-accent"
              >
                {s.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Detalle de los 6 servicios con preview interactivo */}
      <section className="py-16 border-b border-border/60">
        <div className="mx-auto max-w-[1320px] px-6 space-y-8">
          {DETAILED_SERVICES.map((srv) => (
            <article
              key={srv.id}
              id={srv.id}
              className="scroll-mt-21 glass-strong rounded-2xl p-6 md:p-8 grid grid-cols-12 gap-6 lg:gap-8 items-stretch"
            >
              {/* Columna izquierda: Descripción, checklist y entregables */}
              <div className="col-span-12 lg:col-span-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="h-9 w-9 rounded-lg bg-accent/70 border border-border/60 grid place-items-center">
                      <srv.icon className="h-4 w-4 text-data" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono-data bg-data-soft text-data border border-data/40">
                      {srv.tag}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl md:text-3xl leading-tight">{srv.title}</h2>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{srv.when}</p>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="label-tag">Qué incluye</div>
                    <ul className="space-y-1.5">
                      {srv.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-sm text-foreground/90"
                        >
                          <Check className="h-4 w-4 text-data shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-4 pt-3 border-t border-border/50">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="glass rounded-lg p-3">
                      <div className="label-tag mb-1">Entregable típico</div>
                      <div className="text-xs text-foreground leading-relaxed">
                        {srv.deliverable}
                      </div>
                    </div>
                    <div className="glass rounded-lg p-3">
                      <div className="label-tag mb-1">Plazo orientativo</div>
                      <div className="font-mono-data text-xs text-data font-medium">
                        {srv.timeline}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to="/contacto"
                      hash="consulta"
                      className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition"
                    >
                      Consultar por este servicio <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    {srv.analistaLink && (
                      <Link
                        to="/analista-nocturno"
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md border border-data/40 bg-data-soft text-xs font-medium text-data hover:bg-data-soft transition"
                      >
                        <Moon className="h-3.5 w-3.5" />
                        Abrir página y demo interactiva <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    {srv.caseLink && (
                      <Link
                        to="/"
                        hash="caso-real"
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md border border-data/40 bg-data-soft text-xs text-data hover:bg-data-soft transition"
                      >
                        Ver caso real anonimizado <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    {srv.demoLink && (
                      <Link
                        to={srv.demoLink}
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md border border-border glass text-xs hover:bg-accent/40 transition"
                      >
                        <FlaskConical className="h-3.5 w-3.5 text-data" />
                        Ver demo completa en Laboratorio
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {/* Columna derecha: Preview interactivo */}
              <div className="col-span-12 lg:col-span-6">
                <ServicePreview id={srv.id} />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Modalidades de contratación */}
      <section className="py-16 border-b border-border/60 bg-card/20">
        <div className="mx-auto max-w-[1320px] px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl md:text-4xl">Tres formas concretas de empezar</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {MODALITIES.map((m) => (
              <div
                key={m.num}
                className="glass-strong rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono-data text-xs text-data font-semibold">
                      Opción {m.num}
                    </span>
                    <span className="text-xs font-mono-data text-muted-foreground">
                      {m.duration}
                    </span>
                  </div>
                  <h3 className="font-display text-xl mb-2">{m.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{m.desc}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-border/50 text-xs text-foreground/85">
                  {m.ideal}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Aplicaciones por sector */}
      <section className="py-16">
        <div className="mx-auto max-w-[1320px] px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl md:text-4xl">Aplicaciones por sector</h2>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              Cada sector tiene sus variables, pero los fundamentos de datos y modelado son
              transversales. Estos son los problemas donde más rápido se ve el retorno.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SECTORS.map((sec) => (
              <div key={sec.name} className="glass rounded-xl overflow-hidden flex flex-col">
                <div className="relative h-44 overflow-hidden border-b border-border/60">
                  <img
                    src={sec.image}
                    alt={sec.name}
                    loading="lazy"
                    className="h-full w-full object-cover grayscale"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/35 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <sec.icon className="h-4 w-4 text-data" />
                      <h3 className="font-display text-xl font-medium">{sec.name}</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-md glass-strong text-xs font-mono-data text-foreground">
                      {sec.badge}
                    </span>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <ul className="space-y-2">
                    {sec.cases.map((c) => (
                      <li key={c} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Check className="h-3.5 w-3.5 text-data shrink-0 mt-1" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                  {sec.hasCaseLink && (
                    <div className="mt-5 pt-4 border-t border-border/50">
                      <Link
                        to="/"
                        hash="caso-real"
                        className="inline-flex items-center gap-1.5 text-xs font-mono-data text-data hover:underline font-medium"
                      >
                        Ver caso real anonimizado
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                  {sec.hasLabLink && (
                    <div className="mt-5 pt-4 border-t border-border/50 flex flex-wrap gap-4">
                      <Link
                        to="/demo-tambo"
                        className="inline-flex items-center gap-1.5 text-xs font-mono-data text-data hover:underline font-medium"
                      >
                        Probar Demo Tambo
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                      <Link
                        to="/demo-agro"
                        className="inline-flex items-center gap-1.5 text-xs font-mono-data text-data hover:underline font-medium"
                      >
                        Probar Demo Agro
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                      <Link
                        to="/laboratorio"
                        className="inline-flex items-center gap-1.5 text-xs font-mono-data text-muted-foreground hover:text-foreground hover:underline"
                      >
                        <FlaskConical className="h-3.5 w-3.5" />
                        Ver notebooks en Laboratorio
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 glass-strong rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="label-tag mb-1">¿Tu caso no está en la lista?</div>
              <div className="font-display text-2xl">
                Evaluamos la viabilidad técnica con tus datos reales
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Escribinos y vemos en una llamada inicial qué se puede construir y qué retorno
                esperar.
              </p>
            </div>
            <Link
              to="/contacto"
              className="shrink-0 inline-flex items-center gap-1.5 h-10 px-6 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition"
            >
              Agendar diagnóstico <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
