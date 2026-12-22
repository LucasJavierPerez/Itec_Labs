import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Mail,
  MapPin,
  ArrowUpRight,
  MessageSquare,
  Loader2,
  MessageCircle,
  CheckCircle2,
  FlaskConical,
  UserCheck,
} from "lucide-react";
import { Header } from "@/components/labs/Header";
import { Footer } from "@/components/labs/Footer";
import { whatsappUrl } from "@/lib/contact-info";
import { IS_STATIC_SITE } from "@/lib/site";
import { sendContactEmail } from "@/lib/contact.server";

export const Route = createFileRoute("/contacto")({
  head: () => ({
    meta: [
      { title: "Contacto, iTec Labs" },
      {
        name: "description",
        content:
          "Escribinos para evaluar tu proyecto de Ciencia de Datos, BI, automatización, Machine Learning o Asistentes AI.",
      },
      { property: "og:title", content: "Contacto, iTec Labs" },
      {
        property: "og:description",
        content: "Diagnóstico inicial sin cargo con el equipo de iTec Labs.",
      },
    ],
  }),
  component: Contacto,
});

const channels = [
  {
    icon: Mail,
    label: "Formulario directo",
    value: "Enviar consulta",
    note: "Respuesta en < 24 h hábiles",
    link: "#consulta",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Mensaje directo",
    note: "Ideal para coordinar llamada rápida",
    link: whatsappUrl(),
  },
  {
    icon: MapPin,
    label: "Ubicación",
    value: "Constitución 716, Río Cuarto",
    note: "También trabajamos en forma remota",
    link: null,
  },
];

const nextSteps = [
  {
    step: "01",
    title: "Leemos tu caso",
    desc: "Sin bots de ventas ni respuestas enlatadas. Revisamos tu contexto y el tipo de datos con los que contás.",
  },
  {
    step: "02",
    title: "Charla inicial sin cargo (30 min)",
    desc: "Alineamos objetivos, validamos viabilidad técnica y detectamos qué conviene atacar primero.",
  },
  {
    step: "03",
    title: "Propuesta concreta en 48 h",
    desc: "Recibís alcance claro, entregables, plazo y presupuesto — empezando por un piloto si hace falta.",
  },
];

function Contacto() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      company: formData.get("company") as string,
      sector: formData.get("sector") as string,
      kind: formData.get("kind") as string,
      message: formData.get("message") as string,
    };

    // Without a server the inquiry travels as a WhatsApp message the visitor sends
    if (IS_STATIC_SITE) {
      const text = [
        `Hola, soy ${data.name}, de ${data.company} (${data.sector}).`,
        `Servicio de interés: ${data.kind}`,
        data.message,
        `Mi correo: ${data.email}`,
      ].join("\n\n");
      window.open(whatsappUrl(text), "_blank", "noopener");
      setLoading(false);
      return;
    }

    try {
      await sendContactEmail({ data });
      setSent(true);
    } catch {
      setError(
        "No se pudo enviar el formulario en este momento. Podés escribirnos por WhatsApp y te respondemos a la brevedad.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <section className="band-silver bg-background text-foreground">
        <div className="mx-auto max-w-[1320px] px-6 pt-16 pb-14 md:pt-24 md:pb-20">
          <h1 className="max-w-4xl font-display text-4xl font-light leading-[1.1] sm:text-5xl md:text-6xl">
            Contanos tu desafío de datos
          </h1>
          <p className="mt-6 mb-10 max-w-2xl text-lg text-muted-foreground">
            Ordenar planillas, automatizar reportes, entrenar un modelo predictivo o montar un
            asistente de IA interno. La primera charla es sin cargo.
          </p>

          <div className="grid grid-cols-12 gap-3">
            {channels.map((c) => (
              <div key={c.label} className="col-span-12 md:col-span-4">
                {c.link ? (
                  <a
                    href={c.link}
                    target={c.link.startsWith("http") ? "_blank" : "_self"}
                    rel={c.link.startsWith("http") ? "noreferrer" : undefined}
                    className="block glass-strong rounded-xl p-5 hover:border-data/40 transition group h-full"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <c.icon className="h-4 w-4 text-data" />
                      <span className="data-tick">{c.label}</span>
                    </div>
                    <div className="font-display text-xl group-hover:text-data  transition flex items-center gap-2">
                      {c.value}
                      <ArrowUpRight className="h-4 w-4 opacity-50 group-hover:opacity-100 transition" />
                    </div>
                    <div className="font-mono-data text-xs text-muted-foreground mt-2">
                      {c.note}
                    </div>
                  </a>
                ) : (
                  <div className="glass-strong rounded-xl p-5 h-full">
                    <div className="flex items-center justify-between mb-4">
                      <c.icon className="h-4 w-4 text-data" />
                      <span className="data-tick">{c.label}</span>
                    </div>
                    <div className="font-display text-xl">{c.value}</div>
                    <div className="font-mono-data text-xs text-muted-foreground mt-2">
                      {c.note}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border/60 py-16">
        <div className="mx-auto max-w-[1320px] px-6 grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-7">
            <div id="consulta" className="scroll-mt-21 glass rounded-xl p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-display text-2xl">Enviar una consulta</h2>
                </div>
              </div>

              {sent ? (
                <div className="border border-data/40 rounded-lg p-6 text-center space-y-2">
                  <CheckCircle2 className="h-7 w-7 text-data mx-auto" />
                  <div className="font-display text-xl">Consulta enviada con éxito.</div>
                  <p className="text-sm text-muted-foreground">
                    Gracias por escribir. Te respondemos en menos de 24 horas hábiles.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Nombre" name="name" placeholder="Tu nombre" required />
                    <Field
                      label="Empresa / Organización"
                      name="company"
                      placeholder="Nombre de tu empresa"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Correo electrónico"
                      name="email"
                      type="email"
                      placeholder="nombre@empresa.com"
                      required
                    />
                    <SelectField
                      label="Sector"
                      name="sector"
                      options={[
                        "Agroindustria / Ganadería",
                        "Comercio / Retail",
                        "Industria / Manufactura",
                        "Logística / Transporte",
                        "Finanzas / Administración",
                        "Salud / Servicios",
                        "Tecnología",
                        "Otro",
                      ]}
                    />
                  </div>
                  <SelectField
                    label="Servicio de interés"
                    name="kind"
                    options={[
                      "Charla / Diagnóstico inicial (todavía no estoy seguro)",
                      "Auditoría de Datos & Preparación para IA (1-2 semanas)",
                      "Analista Nocturno & Chat Privado con IA",
                      "Analítica de Datos & BI (Dashboards)",
                      "Ingeniería de Datos & Automatización",
                      "Acompañamiento continuo (abono mensual)",
                      "Modelado Predictivo & Optimización",
                      "Computer Vision & Sensores",
                      "Capacitación / Mentoría",
                    ]}
                  />
                  <div>
                    <label htmlFor="message" className="label-tag block mb-1.5">
                      Contanos brevemente tu contexto
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      className="w-full rounded-md border border-input bg-card px-3 py-2 text-base focus:border-data transition resize-none"
                      placeholder="¿Qué problema querés resolver, qué datos tienen hoy (Excel, ERP, bases, sensores) y qué objetivo buscan?"
                    />
                  </div>

                  {error && (
                    <div className="text-xs text-destructive font-mono-data bg-red-500/10 p-3 rounded border border-red-500/20">
                      {error}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <span className="font-mono-data text-xs text-muted-foreground">
                      Confidencialidad garantizada · NDA disponible si lo requerís
                    </span>
                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          Enviando <Loader2 className="h-4 w-4 animate-spin" />
                        </>
                      ) : (
                        <>
                          {IS_STATIC_SITE ? "Enviar por WhatsApp" : "Enviar consulta"}{" "}
                          <ArrowUpRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5 space-y-4">
            <div className="glass-strong rounded-xl p-6">
              <div className="flex items-center gap-2 text-data mb-3">
                <MessageSquare className="h-4 w-4" />
                <span className="label-tag text-data">Qué pasa después</span>
              </div>
              <div className="space-y-4">
                {nextSteps.map((s) => (
                  <div key={s.step} className="flex items-start gap-3">
                    <span className="font-mono-data text-xs text-data font-semibold mt-0.5">
                      {s.step}
                    </span>
                    <div>
                      <div className="font-display text-base font-medium">{s.title}</div>
                      <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                        {s.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass rounded-xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-data">
                <UserCheck className="h-4 w-4" />
                <span className="label-tag text-data">Sobre iTec Labs</span>
              </div>
              <div className="font-display text-lg">
                Investigación, desarrollo e innovación de iTec Río Cuarto
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Docentes, estudiantes y egresados que trabajan sobre problemas reales de la región.
                Analizamos tu operación, definimos un alcance realista y construimos soluciones que
                queden funcionando en tu empresa.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/laboratorio"
                  className="inline-flex items-center gap-1.5 text-xs font-mono-data text-data hover:underline"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Ver demos en Laboratorio <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="label-tag block mb-1.5">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        className="w-full h-11 rounded-md border border-input bg-card px-3 text-base focus:border-data transition placeholder:text-muted-foreground"
      />
    </div>
  );
}

function SelectField({ label, name, options }: { label: string; name: string; options: string[] }) {
  return (
    <div>
      <label htmlFor={name} className="label-tag block mb-1.5">
        {label}
      </label>
      <select
        id={name}
        name={name}
        className="w-full h-11 rounded-md border border-input bg-card px-3 text-base focus:border-data transition"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
