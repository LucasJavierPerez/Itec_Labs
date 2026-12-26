import { publicUrl } from "@/lib/site";
import { useRef, useState, type CSSProperties } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ballTransition } from "@/components/labs/ball-transition";
import { useInView } from "@/components/labs/sim/motion";
import { LogoCoin } from "@/components/labs/LogoCoin";
import { DEMOS } from "@/components/labs/demos";
import { Cosmos } from "@/components/labs/cosmos/Cosmos";
import { Footer } from "@/components/labs/Footer";
import { Header } from "@/components/labs/Header";
import { GlassFrame } from "@/components/labs/GlassFrame";
import { ScrollTitle } from "@/components/labs/ScrollTitle";
import { whatsappUrl } from "@/lib/contact-info";

export const Route = createFileRoute("/")({
  component: Index,
});

const SERVICES = [
  {
    id: "analitica",
    still: publicUrl("3d/service-analitica.webp"),
    glow: "#7cc0ff",
    title: "Analítica de datos y BI",
    description:
      "Ordenamos planillas, ERP y bases dispersas en KPIs únicos y tableros ejecutivos claros, con los números que realmente mueven tu negocio.",
    deliverable: "Dashboards interactivos y modelo de métricas",
  },
  {
    id: "asistentes-ai",
    still: publicUrl("3d/analista.webp"),
    glow: "#d4f0ff",
    title: "Analista Nocturno y chat privado con IA",
    description:
      "De día responde preguntas sobre tu base o ERP. De noche audita todo, verifica cada número y deja el informe listo a primera hora, en infraestructura privada y sin APIs públicas.",
    deliverable: "Asistente privado, Turno Noche y suite de evaluación",
  },
  {
    id: "ingenieria",
    still: publicUrl("3d/service-ingenieria.webp"),
    glow: "#74d68b",
    title: "Ingeniería de datos y automatización",
    description:
      "Pipelines ETL/ELT, calidad de datos, consolidación de ERP y Excel, y alertas automáticas que eliminan horas de reportes manuales cada semana.",
    deliverable: "Pipelines automatizados y base consolidada",
  },
  {
    id: "predictivo",
    still: publicUrl("3d/service-predictivo.webp"),
    glow: "#f8df4c",
    title: "Modelado predictivo y optimización",
    description:
      "Pronósticos de ventas, demanda, stock o producción; detección de anomalías, segmentación y optimización de costos.",
    deliverable: "Modelos validados, con reportes o API productiva",
  },
  {
    id: "vision",
    still: publicUrl("3d/service-vision.webp"),
    glow: "#ff8a80",
    title: "Visión por computadora y sensores",
    description:
      "Detección, conteo e inspección automática con cámaras, drones o streams de video, en la nube o en dispositivos locales.",
    deliverable: "Modelo visual entrenado e inferencia en tiempo real",
  },
  {
    id: "capacitacion",
    still: publicUrl("3d/service-capacitacion.webp"),
    glow: "#ffd9a8",
    title: "Capacitación y mentoría",
    description:
      "Talleres prácticos y acompañamiento técnico en datos, BI, Python e IA aplicada, adaptados a los casos reales de tu equipo.",
    deliverable: "Workshops a medida y materiales reproducibles",
  },
];

const CASE_PIPELINE = [
  { title: "Base operativa", detail: "Solo lectura" },
  { title: "Tablas limpias y Python", detail: "Cálculo" },
  { title: "LLM local", detail: "Redacción y revisión" },
  { title: "Verificador determinista", detail: "De cifras" },
  { title: "Informe de las 7 y chat interno", detail: "Listo para decidir" },
];

const CASE_BLOCKS = [
  {
    label: "El problema",
    text: "Base operativa compleja, con criterios implícitos y meses de carga incompleta. Reportes manuales lentos y una restricción legal y comercial: los datos sensibles no pueden subirse a nubes públicas.",
  },
  {
    label: "Qué construimos",
    text: "Una capa de datos limpios, un asistente conversacional Text-to-SQL y un Turno Noche automatizado que cada madrugada compara la jornada contra las últimas 6–8 semanas, detecta desvíos, ausentismo y huecos de carga, y proyecta el cierre mensual con bandas de error (backtesting).",
  },
  {
    label: "Cómo evitamos cifras inventadas",
    text: "El código calcula el 100 % de las cifras y ningún dato nominado ni nombre personal llega al modelo. Un segundo modelo audita contradicciones y un verificador determinista valida cada número. Cada cambio pasa una compuerta con 64 preguntas reales y más de 500 tests automatizados.",
  },
  {
    label: "Despliegue y resultado",
    text: "Corre en infraestructura privada dedicada (acceso VPN cifrado y firewall), con consultas en segundos, informe diario listo a primera hora y sin costo variable por tokens.",
  },
];

const PROCESS_STEPS = [
  {
    title: "Auditoría de datos y hoja de ruta",
    time: "Charla de 30 minutos sin cargo, luego 1 a 2 semanas",
    description:
      "Arrancamos con un diagnóstico inicial sin cargo. Si avanzamos, sigue una auditoría de alcance cerrado: mapa de fuentes, errores detectados, criterios de negocio y roadmap priorizado por ROI.",
  },
  {
    title: "Piloto productivo",
    time: "2 a 4 semanas",
    description:
      "Construimos un primer tablero, automatización o Analista Nocturno sobre tus datos reales, con métricas claras para validar impacto antes de escalar.",
  },
  {
    title: "Producción y evaluación",
    time: "A medida",
    description:
      "Llevamos la solución a producción integrada con tus herramientas, con compuerta de calidad, tests anti-regresión y métricas de seguimiento.",
  },
  {
    title: "Acompañamiento continuo",
    time: "Abono mensual, sin permanencia",
    description:
      "Entregamos código, documentación y capacitación. Si querés continuidad, seguimos como tu área externa de datos: mantenimiento, métricas nuevas y acompañamiento a dirección.",
  },
];

const LAB_DEMOS = [
  {
    title: "Sanidad vegetal y manejo de plagas",
    detail: "Grados-día, NDVI, umbrales de acción y regresión logística.",
  },
  {
    title: "Nutrición de suelos",
    detail: "Zonificación K-Means, curva Mitscherlich y variograma para Kriging.",
  },
  {
    title: "Producción de leche",
    detail: "Curvas de lactancia Wood, anomalías y forecasting con Prophet.",
  },
  {
    title: "Nutrición animal",
    detail: "Optimización de raciones, eficiencia de conversión y SVR / XGBoost.",
  },
];

const PRINCIPLES = [
  {
    title: "Docentes, estudiantes y egresados",
    desc: "Los equipos combinan perfiles de Ciencia de Datos e IA, Desarrollo de Software y Mecatrónica.",
  },
  {
    title: "Resultados que se pueden verificar",
    desc: "Armamos pruebas con casos reales, comparamos alternativas y repetimos las mediciones antes de entregar.",
  },
  {
    title: "Código y datos tuyos",
    desc: "Entregamos todo documentado y reproducible, sin ataduras a plataformas cerradas.",
  },
];

const PRIMARY_BUTTON =
  "inline-flex min-h-12 items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90";
const SECONDARY_BUTTON =
  "inline-flex min-h-12 items-center justify-center rounded-md border border-input px-6 text-base font-semibold transition-colors hover:bg-accent";
const WRAP = "mx-auto max-w-[1320px] px-6";

function Index() {
  const root = useRef<HTMLDivElement>(null);
  const [demo, setDemo] = useState(0);
  return (
    <div
      ref={root}
      data-phase="outside"
      className="group/landing band-cosmos relative bg-background text-foreground"
    >
      <Cosmos root={root} onDemo={setDemo} />
      <Header />
      <main className="relative z-10">
        <Hero />
        <DemosSection active={demo} />
        <VisionSection />
        <ServicesSection />
        <CaseStudySection />
        <ProcessSection />
        <LabSection />
        <AboutSection />
        <ContactSection />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section data-station="hero" className="relative h-[300vh] still:h-auto">
      <div className="sticky top-0 h-svh overflow-hidden still:relative still:h-auto still:py-32">
        <div
          className={`${WRAP} hero-copy flex h-full flex-col justify-end pb-12 md:justify-center md:pb-0 group-data-[phase=inside]/landing:hero-gone group-data-[phase=away]/landing:hero-gone`}
        >
          <h1 className="max-w-[11ch] font-display text-[2.6rem] font-light leading-[1.05] sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
            Ciencia de datos e IA para decidir mejor
          </h1>
          <p className="mt-5 max-w-md text-base text-muted-foreground md:text-xl">
            Somos el área de investigación, desarrollo e innovación de iTec Río Cuarto. Ordenamos
            tus datos y ponemos a trabajar IA privada sobre ellos.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/contacto" className={PRIMARY_BUTTON}>
              Evaluar mi proyecto
            </Link>
            <Link to="/servicios" className={SECONDARY_BUTTON}>
              Ver servicios
            </Link>
          </div>
        </div>
        <div
          className={`${WRAP} hero-copy hero-gone absolute inset-x-0 bottom-10 md:bottom-14 group-data-[phase=inside]/landing:hero-back still:hidden`}
        >
          <p className="max-w-[17ch] font-display text-3xl font-light leading-[1.1] md:text-5xl">
            Todo pasa dentro del Data Lake
          </p>
          <p className="mt-3 max-w-sm text-muted-foreground md:text-lg">
            Ahí trabaja el Analista Nocturno. Agro y Tambo giran a su alrededor y se alimentan de
            los mismos datos.
          </p>
        </div>
      </div>
    </section>
  );
}

function VisionSection() {
  return (
    <section
      data-station="vision"
      className={`${WRAP} grid gap-10 py-32 lg:grid-cols-2 lg:items-center lg:gap-16`}
    >
      <figure className="scroll-tilt">
        <video
          src={publicUrl("ganado_detectado.mp4")}
          autoPlay
          loop
          muted
          playsInline
          aria-label="Video con detección automática de ganado"
          className="aspect-video w-full rounded-md bg-ink object-cover"
        />
        <figcaption className="mt-3 text-sm text-muted-foreground">
          Detección y conteo de hacienda sobre video con un modelo YOLO. Se adapta a planta
          industrial o logística y puede correr en un equipo local.
        </figcaption>
      </figure>
      <div>
        <ScrollTitle className="text-4xl md:text-5xl">
          Partimos de los datos que ya tenés
        </ScrollTitle>
        <p className="scroll-rise mt-4 max-w-prose text-lg text-muted-foreground">
          No hace falta una infraestructura gigante para empezar. Trabajamos con tus planillas de
          Excel, tu ERP o CRM, bases SQL, sensores, video o documentos, para llegar a resultados
          útiles desde las primeras semanas.
        </p>
        <p className="scroll-rise mt-4 max-w-prose text-lg text-muted-foreground">
          Validamos el método en la agroindustria y lo aplicamos también a comercio, industria,
          logística, finanzas, salud y servicios.
        </p>
      </div>
    </section>
  );
}

function DemosSection({ active }: { active: number }) {
  const section = useRef<HTMLElement>(null);
  const goTo = (index: number) => {
    const element = section.current;
    if (!element) return;
    const top = element.getBoundingClientRect().top + window.scrollY;
    const travel = element.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (travel * index) / (DEMOS.length - 1), behavior: "smooth" });
  };

  return (
    <section
      ref={section}
      data-station="demos"
      className="relative h-[480vh] still:h-auto still:py-24"
    >
      <div className="sticky top-0 h-svh overflow-hidden still:hidden">
        <div className={`${WRAP} flex h-full flex-col justify-end pb-8 md:justify-center md:pb-0`}>
          <ScrollTitle className="absolute top-24 max-w-[9ch] text-4xl md:static md:text-6xl">
            Probá antes de contratar
          </ScrollTitle>
          <ul className="md:mt-10 md:max-w-[340px]">
            {DEMOS.map((demo, i) => (
              <li
                key={demo.to}
                data-active={i === active}
                style={{ "--glow": demo.glow } as CSSProperties}
                className="demo-item hidden data-[active=true]:block md:block"
              >
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-expanded={i === active}
                  className="demo-name flex min-h-11 items-center gap-3 text-left font-display font-medium"
                >
                  <span aria-hidden className="demo-dot" />
                  {demo.name}
                </button>
                <div className="demo-detail" inert={i !== active}>
                  <div className="overflow-hidden">
                    <p className="text-muted-foreground">{demo.description}</p>
                    <Link
                      to={demo.to}
                      {...ballTransition}
                      className="mb-3 mt-4 inline-flex min-h-11 items-center rounded-md bg-white px-5 font-semibold text-ink transition-colors hover:bg-white/85"
                    >
                      Abrir demo
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        {/* The card in front is part of the canvas; this makes it clickable */}
        <Link
          to={DEMOS[active].to}
          {...ballTransition}
          tabIndex={-1}
          aria-hidden
          className="absolute left-[8%] right-[8%] top-[24%] h-[30%] md:left-[42%] md:right-[7%] md:top-[22%] md:h-[56%]"
        />
      </div>

      <div className={`${WRAP} hidden still:block`}>
        <h2 className="font-display text-4xl font-medium md:text-6xl">Probá antes de contratar</h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-2">
          {DEMOS.map((demo) => (
            <li key={demo.to}>
              <Link to={demo.to} className="group block">
                <img
                  src={demo.still}
                  alt=""
                  width={1360}
                  height={850}
                  loading="lazy"
                  className="w-full rounded-2xl"
                />
                <h3 className="mt-4 font-display text-2xl font-medium group-hover:underline">
                  {demo.name}
                </h3>
                <p className="mt-1 text-muted-foreground">{demo.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServicesSection() {
  return (
    <section data-station="services" className="rail">
      <div className="rail-view">
        <div className={`${WRAP} flex w-full flex-wrap items-end justify-between gap-x-10 gap-y-5`}>
          <ScrollTitle className="rail-title max-w-[24ch]">
            Desde datos dispersos hasta modelos en producción
          </ScrollTitle>
          <Link
            to="/servicios"
            className="inline-flex min-h-12 items-center rounded-md bg-white px-6 font-semibold text-ink transition-colors hover:bg-white/85"
          >
            Ver detalle y plazos
          </Link>
        </div>
        <div className="rail-track">
          {SERVICES.map((srv, i) => (
            <Link
              key={srv.id}
              to="/servicios"
              hash={srv.id}
              style={{ "--i": i, "--glow": srv.glow } as CSSProperties}
              className="rail-card group"
            >
              <GlassFrame src={srv.still} className="rail-frame" />
              <h3 className="rail-name mt-5 font-display text-2xl font-medium leading-snug decoration-2 underline-offset-4 group-hover:underline">
                {srv.title}
              </h3>
              <p className="mt-2 text-muted-foreground">{srv.description}</p>
              <p className="rail-deliverable mt-2 font-semibold">{srv.deliverable}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function CaseStudySection() {
  return (
    <section id="caso-real" data-station="case" className="scroll-mt-17 py-32">
      <div className={WRAP}>
        <ScrollTitle className="max-w-[16ch] text-4xl md:text-6xl">
          Un caso real: el Analista Nocturno en un centro de salud
        </ScrollTitle>
        <p className="scroll-rise mt-5 max-w-prose text-lg text-muted-foreground">
          Lo validamos en un centro de salud y rehabilitación, con agenda de profesionales,
          asistencias y facturación a obras sociales. Es uno de los entornos más exigentes en
          privacidad, y la misma arquitectura sirve para cualquier empresa con base SQL o ERP. El
          caso está anonimizado.
        </p>

        <div className="cosmos-panel mt-20 px-6 py-8 md:px-8">
          <ol className="relative grid gap-y-0 md:grid-cols-5">
            <li
              aria-hidden
              className="pipeline-ball absolute -top-[4px] z-10 -ml-[4px] hidden h-7 w-7 rounded-full md:block"
            />
            {CASE_PIPELINE.map((st, i) => (
              <li key={st.title} className="relative flex gap-5 pb-8 md:block md:pb-0 md:pr-6">
                {i < CASE_PIPELINE.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute left-[9px] top-5 h-full w-0.5 bg-foreground md:left-5 md:top-[9px] md:h-0.5 md:w-full"
                  />
                )}
                <span
                  aria-hidden
                  className="relative mt-0.5 h-5 w-5 shrink-0 rounded-full border-4 border-background bg-foreground outline outline-2 outline-foreground md:mt-0 md:block"
                />
                <div className="md:mt-5">
                  <h3 className="font-display text-lg font-medium leading-snug">{st.title}</h3>
                  <p className="text-muted-foreground">{st.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {CASE_BLOCKS.map((b) => (
            <div key={b.label} className="cosmos-panel scroll-rise p-6 md:p-8">
              <h3 className="font-display text-xl font-medium">{b.label}</h3>
              <p className="mt-2 max-w-prose text-muted-foreground">{b.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link to="/analista-nocturno" className={PRIMARY_BUTTON}>
            Probar el Analista Nocturno
          </Link>
          <Link to="/contacto" hash="consulta" className={SECONDARY_BUTTON}>
            Consultar por mi caso
          </Link>
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  const { ref, view } = useInView<HTMLOListElement>();
  return (
    <section data-station="process" className={`${WRAP} py-32`}>
      <ScrollTitle className="max-w-[18ch] text-4xl md:text-6xl">
        Avanzamos por etapas, con resultados en cada una
      </ScrollTitle>
      <ol ref={ref} data-view={view} className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PROCESS_STEPS.map((item, i) => (
          <li key={item.title} className="cosmos-panel p-6">
            <span
              style={{ "--i": i } as CSSProperties}
              className="ball-drop grid h-12 w-12 place-items-center rounded-full bg-primary font-display text-xl font-medium text-primary-foreground"
            >
              {i + 1}
            </span>
            <h3 className="mt-5 font-display text-xl font-medium leading-snug">{item.title}</h3>
            <p className="mt-1 font-semibold">{item.time}</p>
            <p className="mt-3 text-muted-foreground">{item.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function LabSection() {
  return (
    <section data-station="lab" className="overflow-x-clip py-32">
      <div className={`${WRAP} grid items-center gap-12 lg:grid-cols-[0.8fr_1fr_1fr] lg:gap-14`}>
        <img
          src={publicUrl("3d/flask.webp")}
          alt=""
          width={1200}
          height={1400}
          loading="lazy"
          className="scroll-float mx-auto w-full max-w-[340px]"
        />
        <div>
          <ScrollTitle className="text-4xl md:text-5xl">
            Mirá cómo trabajamos por dentro
          </ScrollTitle>
          <p className="mt-4 max-w-prose text-lg text-muted-foreground">
            En el laboratorio publicamos notebooks de Python ya ejecutados, con sus fórmulas,
            modelos y gráficos. Lab AI, nuestro asistente, responde preguntas sobre cada análisis.
          </p>
          <p className="mt-4 max-w-prose text-muted-foreground">
            Los ejemplos son del agro, nuestra vertical más desarrollada. Los mismos métodos sirven
            para ventas, stock, logística, industria y finanzas.
          </p>
          <Link to="/laboratorio" className={`${PRIMARY_BUTTON} mt-7`}>
            Abrir el laboratorio
          </Link>
        </div>
        <dl className="border-t border-input">
          {LAB_DEMOS.map((demo) => (
            <div key={demo.title} className="scroll-rise border-b border-input py-5">
              <dt className="font-display text-xl font-medium">{demo.title}</dt>
              <dd className="text-muted-foreground">{demo.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section
      data-station="about"
      className={`${WRAP} grid gap-12 py-32 lg:grid-cols-[1fr_1.2fr] lg:gap-16`}
    >
      <div>
        <LogoCoin />
        <ScrollTitle className="mt-6 text-4xl md:text-5xl">
          Un laboratorio dentro de un instituto tecnológico
        </ScrollTitle>
      </div>
      <div>
        <p className="max-w-prose text-lg text-muted-foreground">
          iTec Labs nació en 2019, cuando estudiantes de Desarrollo de Software empezaron a crear
          soluciones para empresas y organizaciones. Hoy además investigamos: cada proyecto parte de
          una pregunta concreta y termina en un informe, un prototipo o un sistema funcionando. El
          investigador responsable es Lucas Javier Pérez.
        </p>
        <dl className="mt-10 grid gap-8 sm:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <div key={p.title}>
              <dt className="font-display text-lg font-medium leading-snug">{p.title}</dt>
              <dd className="mt-2 text-muted-foreground">{p.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section data-station="contact" className="flex min-h-svh items-end md:items-center">
      <div className={`${WRAP} w-full pb-16 md:py-32`}>
        <div>
          <ScrollTitle className="max-w-[9ch] text-5xl md:text-7xl">
            Contanos qué querés resolver
          </ScrollTitle>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            En una charla de 30 minutos, sin cargo, evaluamos tu caso y te proponemos un primer paso
            concreto.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/contacto"
            className="inline-flex min-h-12 items-center rounded-md bg-white px-6 font-semibold text-ink transition-colors hover:bg-white/90"
          >
            Pedir un diagnóstico
          </Link>
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center rounded-md border border-white px-6 font-semibold transition-colors hover:bg-white/10"
          >
            Escribir por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
