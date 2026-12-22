import { publicUrl } from "@/lib/site";

/** The four live demos. Each one owns a color of the iTec Labs logo across the site. */
export const DEMOS = [
  {
    to: "/analista-nocturno",
    name: "Analista Nocturno",
    still: publicUrl("/3d/analista.webp"),
    glow: "#ff6a62",
    dot: "bg-labs-red",
    title: "Analista Nocturno y chat privado con IA",
    description:
      "Elegí una industria y recorré el informe de las 7 de la mañana, el chat sobre la base de datos y la corrida nocturna que verifica cada cifra.",
  },
  {
    to: "/demo-agro",
    name: "Agro",
    still: publicUrl("/3d/agro.webp"),
    glow: "#74d68b",
    dot: "bg-labs-green",
    title: "Márgenes por lote, fertilización y NDVI",
    description:
      "Simulá el margen bruto de soja, maíz, trigo y maní, buscá la dosis óptima de nitrógeno por ambiente y revisá las alertas satelitales.",
  },
  {
    to: "/demo-tambo",
    name: "Tambo",
    still: publicUrl("/3d/tambo.webp"),
    glow: "#f8df4c",
    dot: "bg-labs-yellow",
    title: "Gestión lechera y alertas por vaca",
    description:
      "Calculá el margen libre de alimentación, compará lotes contra su curva de lactancia y detectá a tiempo las vacas fuera de curva.",
  },
  {
    to: "/datalake",
    name: "Data Lake",
    still: publicUrl("/3d/datalake.webp"),
    glow: "#7cc0ff",
    dot: "bg-labs-blue",
    title: "De un Excel desordenado a datos confiables",
    description:
      "Subí una planilla o usá una de ejemplo y mirá cómo se limpia, se ordena y queda lista para consultar.",
  },
] as const;
