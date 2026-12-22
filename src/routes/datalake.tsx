import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Play, UploadCloud } from "lucide-react";
import { BallPool } from "@/components/labs/BallPool";
import { Header } from "@/components/labs/Header";
import { Footer } from "@/components/labs/Footer";
import { EngineStatus } from "@/components/datalake/EngineStatus";
import { OfferSection } from "@/components/datalake/OfferSection";
import { Sandbox } from "@/components/datalake/Sandbox";
import { useEngine } from "@/components/datalake/useEngine";

export const Route = createFileRoute("/datalake")({
  head: () => ({
    meta: [
      { title: "Data Lake en vivo, iTec Labs" },
      {
        name: "description",
        content:
          "Subí un Excel sucio y mirá en segundos un Data Lakehouse real trabajando sobre tus datos: Bronze → Silver → Gold, anomalías con ML y consultas en español. Para Agro, Logística, Industria y PyMEs.",
      },
      { property: "og:title", content: "Data Lake en vivo, iTec Labs" },
      {
        property: "og:description",
        content:
          "Del Excel sucio a un Lakehouse con gráficos, anomalías y consultas en español. Probalo con tu archivo o con una muestra.",
      },
    ],
  }),
  component: DataLakePage,
});

function DataLakePage() {
  const engine = useEngine();
  const [featuredRequest, setFeaturedRequest] = useState(0);

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="band-blue relative overflow-hidden bg-background pt-14 pb-12 text-foreground md:pt-20 md:pb-16">
        <BallPool colors={["#3b76bb", "#ffffff", "#8db1d6", "#284f73"]} />
        <div className="relative mx-auto max-w-[1320px] px-6">
          <div className="grid grid-cols-12 gap-y-8 lg:gap-x-8 items-end">
            <div className="col-span-12 lg:col-span-8">
              <h1 className="font-display text-3xl sm:text-5xl md:text-6xl leading-[1.1] font-medium">
                Subí un Excel sucio y en segundos vas a ver un Data Lakehouse real trabajando sobre
                tus datos.
              </h1>
              <p className="mt-4 text-[15px] md:text-base text-muted-foreground max-w-3xl leading-relaxed">
                Esta demo toma una planilla desordenada, la limpia, arma gráficos, detecta anomalías
                con ML y te deja hacerle preguntas en español. A partir de ahí construimos{" "}
                <strong className="text-foreground">Data Lakes a medida</strong> para Agro,
                Logística, Industria y PyMEs, conectados a los sistemas de cada empresa.
              </p>
            </div>
            <div className="col-span-12 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setFeaturedRequest((n) => n + 1)}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition"
              >
                <Play className="h-4 w-4" />
                Ver ejemplo de Agro
              </button>
              <a
                href="#sandbox"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md border border-border glass text-sm font-medium hover:bg-accent/40 transition"
              >
                <UploadCloud className="h-4 w-4 text-data" />
                Probar con mi archivo
              </a>
              <Link
                to="/contacto"
                hash="consulta"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md border border-data/40 glass text-sm font-medium text-data hover:bg-accent/50 transition"
              >
                Quiero uno para mi empresa <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-8">
            <EngineStatus {...engine} />
          </div>
        </div>
      </section>

      <Sandbox engine={engine} featuredRequest={featuredRequest} />
      <OfferSection />

      <Footer />
    </div>
  );
}
